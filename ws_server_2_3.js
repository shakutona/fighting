// ws_server_2_3.js — 2D対戦格闘ゲーム用 HTTP + WebSocket ロビー・観戦・戦績対応サーバー
// 外部ライブラリ不要（Node.js標準機能のみで動作）
// 意見ボードの永続化：環境変数 GIST_ID / GIST_TOKEN が設定されている場合は GitHub Gist に保存、未設定時はローカル feedback.json に保存

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

const PORT = Number(process.env.PORT) || 8080;
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const MAX_FRAME_BYTES = 256 * 1024;
const PING_INTERVAL_MS = 20000;
const DEAD_AFTER_MS = 70000;
const FEEDBACK_FILE = path.join(__dirname, 'feedback.json');
const GIST_FILENAME = 'feedback.json';
const GIST_ID = (process.env.GIST_ID || '').trim();
const GIST_TOKEN = (process.env.GIST_TOKEN || '').trim();
const USE_GIST = !!(GIST_ID && GIST_TOKEN);
const MAX_FEEDBACK_ITEMS = 200;
const VALID_FB_CATS = new Set(['要望', 'バランス', 'バグ報告', '感想']);
let feedbackItems = [];
let gistLoaded = !USE_GIST;
let gistWriteQueue = Promise.resolve();
const feedbackCooldown = new Map();

function gistHeaders() {
  return {
    Authorization: `Bearer ${GIST_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'ws-fighting-game-server',
    'Content-Type': 'application/json'
  };
}

async function loadFeedback() {
  if (USE_GIST) {
    try {
      const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(GIST_ID)}`, {
        headers: gistHeaders()
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const file = data && data.files && data.files[GIST_FILENAME];
      let raw = '[]';
      if (file) {
        if (file.truncated && file.raw_url) {
          const rawRes = await fetch(file.raw_url, { headers: gistHeaders() });
          if (!rawRes.ok) throw new Error(`Raw HTTP ${rawRes.status}`);
          raw = await rawRes.text();
        } else {
          raw = file.content || '[]';
        }
      }
      const parsed = JSON.parse(raw);
      feedbackItems = Array.isArray(parsed) ? parsed.slice(0, MAX_FEEDBACK_ITEMS) : [];
      gistLoaded = true;
      console.log(`[Feedback] GitHub Gistから ${feedbackItems.length} 件読み込みました`);
      return;
    } catch (e) {
      console.error('[Feedback] GitHub Gist読み込みエラー:', e);
      return;
    }
  }
  try {
    if (fs.existsSync(FEEDBACK_FILE)) {
      const raw = fs.readFileSync(FEEDBACK_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) feedbackItems = parsed.slice(0, MAX_FEEDBACK_ITEMS);
    }
  } catch (e) {
    feedbackItems = [];
  }
}

async function saveFeedbackList(list) {
  if (USE_GIST) {
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(GIST_ID)}`, {
      method: 'PATCH',
      headers: gistHeaders(),
      body: JSON.stringify({
        files: {
          [GIST_FILENAME]: {
            content: JSON.stringify(list, null, 2)
          }
        }
      })
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Gist保存失敗 (${res.status}): ${body}`);
    }
    return;
  }
  try {
    fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch (e) { }
}

function appendFeedbackItem(item) {
  const task = gistWriteQueue.then(async () => {
    await feedbackReady;
    if (USE_GIST && !gistLoaded) {
      await loadFeedback();
      if (!gistLoaded) throw new Error('Gistの初期読み込みに失敗しているため保存を中断しました');
    }
    const nextItems = [item, ...feedbackItems].slice(0, MAX_FEEDBACK_ITEMS);
    await saveFeedbackList(nextItems);
    feedbackItems = nextItems;
    return feedbackItems;
  });
  gistWriteQueue = task.catch(() => { });
  return task;
}

const feedbackReady = loadFeedback();

let quickWaiter = null;
const rooms = new Map();
const clients = new Set();
const matches = new Map();
let totalMatches = 0;
let nextClientId = 1;
let nextMatchId = 1;

function writeFrame(client, opcode, payload) {
  if (!client || client.closed || client.socket.destroyed) return;
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  try {
    client.socket.write(len ? Buffer.concat([header, payload]) : header);
  } catch (e) {
    cleanupClient(client);
  }
}

function sendText(client, text) {
  writeFrame(client, 0x1, Buffer.from(text, 'utf8'));
}

function sendJson(client, obj) {
  sendText(client, JSON.stringify(obj));
}

function sendPong(client, payload) {
  writeFrame(client, 0xA, payload.subarray(0, 125));
}

function sendPing(client) {
  writeFrame(client, 0x9, Buffer.alloc(0));
}

function getLobbyUsers() {
  const list = [];
  for (const c of clients) {
    if (c.closed || c.socket.destroyed) continue;
    if (c.inLobby || c.partner) {
      let status = 'waiting';
      if (c.partner) status = 'playing';
      else if (c.pendingTo || c.pendingFrom) status = 'pending';
      list.push({
        id: c.id,
        name: c.name || '名無し',
        cid: c.cid | 0,
        status,
        wins: c.wins | 0,
        streak: c.streak | 0,
        matchId: c.match ? c.match.id : 0
      });
    }
  }
  return list;
}

function broadcastLobby() {
  const users = getLobbyUsers();
  for (const c of clients) {
    if (!c.closed && c.inLobby && !c.partner && !c.spectating) {
      sendJson(c, { t: 'lobby_list', selfId: c.id, users });
    }
  }
}

function clearPending(client) {
  if (client.pendingTo) {
    const t = client.pendingTo;
    client.pendingTo = null;
    if (t.pendingFrom === client) {
      t.pendingFrom = null;
      sendJson(t, { t: 'challenge_canceled', name: client.name });
    }
  }
  if (client.pendingFrom) {
    const f = client.pendingFrom;
    client.pendingFrom = null;
    if (f.pendingTo === client) {
      f.pendingTo = null;
      sendJson(f, { t: 'challenge_declined', name: client.name });
    }
  }
}

function closeMatch(match, reason) {
  if (!match) return;
  matches.delete(match.id);
  if (match.p1 && match.p1.match === match) match.p1.match = null;
  if (match.p2 && match.p2.match === match) match.p2.match = null;
  for (const sp of match.spectators) {
    sp.spectating = null;
    sendJson(sp, { t: 'spectate_end', msg: reason || '対戦が終了しました' });
  }
  match.spectators.clear();
}

function leaveSpectate(client) {
  const m = client.spectating;
  if (!m) return;
  client.spectating = null;
  m.spectators.delete(client);
  if (m.p1 && !m.p1.closed) {
    sendJson(m.p1, { t: 'spec_count', count: m.spectators.size });
  }
}

function cleanupClient(client) {
  if (client.closed) return;
  client.closed = true;
  client.inLobby = false;
  clients.delete(client);

  if (quickWaiter === client) {
    quickWaiter = null;
  }

  clearPending(client);
  leaveSpectate(client);

  if (client.match) {
    closeMatch(client.match, '対戦相手が切断したため終了しました');
  }

  if (client.partner) {
    const p = client.partner;
    client.partner = null;
    p.partner = null;
    sendJson(p, { t: 'peer_left' });
  }

  if (client.room && rooms.has(client.room)) {
    const r = rooms.get(client.room);
    if (r.p1 === client) r.p1 = null;
    if (r.p2 === client) r.p2 = null;
    if (!r.p1 && !r.p2) rooms.delete(client.room);
  }

  try { client.socket.destroy(); } catch (e) { }
  broadcastLobby();
}

function pairClients(p1, p2) {
  clearPending(p1);
  clearPending(p2);
  leaveSpectate(p1);
  leaveSpectate(p2);

  p1.partner = p2;
  p2.partner = p1;
  p1.inLobby = false;
  p2.inLobby = false;
  totalMatches++;

  const match = { id: nextMatchId++, p1, p2, spectators: new Set() };
  p1.match = match;
  p2.match = match;
  matches.set(match.id, match);

  sendJson(p1, {
    t: 'joined', role: 1, matchId: match.id,
    p1Stats: { wins: p1.wins, streak: p1.streak },
    p2Stats: { wins: p2.wins, streak: p2.streak }
  });
  sendJson(p2, {
    t: 'joined', role: 2, matchId: match.id,
    p1Stats: { wins: p1.wins, streak: p1.streak },
    p2Stats: { wins: p2.wins, streak: p2.streak }
  });
  sendJson(p1, { t: 'peer_joined' });
  broadcastLobby();
}

function findClientById(id) {
  for (const c of clients) {
    if (c.id === id && !c.closed && !c.socket.destroyed) return c;
  }
  return null;
}

function handleMessage(client, rawText) {
  // 観戦用スナップショット配信（1Pから観戦者全員へ転送）
  if (rawText.startsWith('{"t":"spec_state"')) {
    if (client.match && client.match.spectators.size > 0) {
      for (const sp of client.match.spectators) {
        if (!sp.closed) sendText(sp, rawText);
      }
    }
    return;
  }

  // 対戦中の入力・制御データはパース不要。最優先で相手へ即転送
  if (client.partner && !client.partner.closed) {
    if (
      rawText.charCodeAt(0) === 123 &&
      !rawText.startsWith('{"t":"quick"') &&
      !rawText.startsWith('{"t":"join"') &&
      !rawText.startsWith('{"t":"lobby_') &&
      !rawText.startsWith('{"t":"match_result"')
    ) {
      sendText(client.partner, rawText);
      return;
    }
  }

  let msg;
  try {
    msg = JSON.parse(rawText);
  } catch (e) {
    return;
  }
  if (!msg || typeof msg !== 'object') return;

  // ロビー入室
  if (msg.t === 'lobby_join') {
    clearPending(client);
    leaveSpectate(client);
    if (client.match) {
      closeMatch(client.match, '対戦相手がロビーに戻りました');
    }
    if (client.partner) {
      const p = client.partner;
      client.partner = null;
      p.partner = null;
      sendJson(p, { t: 'peer_left' });
    }
    client.name = String(msg.name || '名無し').trim().slice(0, 12) || '名無し';
    client.cid = Number(msg.cid) || 0;
    client.inLobby = true;
    broadcastLobby();
    return;
  }

  // ロビー内の名前・キャラ更新
  if (msg.t === 'lobby_update') {
    if (msg.name !== undefined) {
      client.name = String(msg.name || '名無し').trim().slice(0, 12) || '名無し';
    }
    if (msg.cid !== undefined) {
      client.cid = Number(msg.cid) || 0;
    }
    broadcastLobby();
    return;
  }

  // ロビーで相手を選んで対戦申し込み（承諾待ちへ）
  if (msg.t === 'lobby_challenge') {
    if (client.partner || client.pendingTo || client.pendingFrom) return;
    const targetId = Number(msg.targetId);
    const target = findClientById(targetId);
    if (!target || target === client || !target.inLobby || target.partner || target.pendingTo || target.pendingFrom) {
      sendJson(client, { t: 'lobby_err', msg: '選択した相手は現在対戦中か申し込み対応中です' });
      broadcastLobby();
      return;
    }
    if (msg.name !== undefined) {
      client.name = String(msg.name || '名無し').trim().slice(0, 12) || '名無し';
    }
    if (msg.cid !== undefined) {
      client.cid = Number(msg.cid) || 0;
    }
    client.pendingTo = target;
    target.pendingFrom = client;
    sendJson(target, {
      t: 'challenge_recv',
      fromId: client.id,
      name: client.name,
      cid: client.cid,
      wins: client.wins,
      streak: client.streak
    });
    sendJson(client, { t: 'challenge_sent', targetId: target.id, name: target.name });
    broadcastLobby();
    return;
  }

  // 対戦申し込みへの返答（承諾 / 拒否）
  if (msg.t === 'lobby_challenge_res') {
    const challenger = client.pendingFrom;
    if (!challenger) return;
    client.pendingFrom = null;
    if (challenger.pendingTo === client) challenger.pendingTo = null;
    if (msg.accept && !challenger.closed && challenger.inLobby && !challenger.partner) {
      // 申し込まれた側(client)を1P、申し込んだ側(challenger)を2Pとして対戦開始
      pairClients(client, challenger);
    } else {
      if (!challenger.closed) {
        sendJson(challenger, { t: 'challenge_declined', name: client.name });
      }
      broadcastLobby();
    }
    return;
  }

  // 対戦申し込みのキャンセル
  if (msg.t === 'lobby_challenge_cancel') {
    clearPending(client);
    broadcastLobby();
    return;
  }

  // 観戦開始
  if (msg.t === 'lobby_spectate') {
    if (client.partner) return;
    clearPending(client);
    leaveSpectate(client);
    const mid = Number(msg.matchId);
    const match = matches.get(mid);
    if (!match || !match.p1 || match.p1.closed || !match.p2 || match.p2.closed) {
      sendJson(client, { t: 'lobby_err', msg: 'その対戦はすでに終了しています' });
      broadcastLobby();
      return;
    }
    client.inLobby = false;
    client.spectating = match;
    match.spectators.add(client);
    sendJson(client, {
      t: 'spectate_joined',
      matchId: match.id,
      p1: { name: match.p1.name, cid: match.p1.cid, wins: match.p1.wins, streak: match.p1.streak },
      p2: { name: match.p2.name, cid: match.p2.cid, wins: match.p2.wins, streak: match.p2.streak }
    });
    sendJson(match.p1, { t: 'spec_count', count: match.spectators.size });
    broadcastLobby();
    return;
  }

  // 観戦終了
  if (msg.t === 'lobby_spectate_leave') {
    leaveSpectate(client);
    client.inLobby = true;
    broadcastLobby();
    return;
  }

  // 試合決着時の戦績・連勝数更新（1Pから報告）
  if (msg.t === 'match_result' && client.match && client.match.p1 === client) {
    const m = client.match;
    const w = Number(msg.winnerSide);
    if (w === 0) {
      m.p1.wins++;
      m.p1.streak++;
      if (m.p2) m.p2.streak = 0;
    } else if (w === 1 && m.p2) {
      m.p2.wins++;
      m.p2.streak++;
      m.p1.streak = 0;
    }
    const statPayload = {
      t: 'stats_update',
      p1Stats: { wins: m.p1.wins, streak: m.p1.streak },
      p2Stats: m.p2 ? { wins: m.p2.wins, streak: m.p2.streak } : { wins: 0, streak: 0 }
    };
    sendJson(m.p1, statPayload);
    if (m.p2 && !m.p2.closed) sendJson(m.p2, statPayload);
    for (const sp of m.spectators) {
      if (!sp.closed) sendJson(sp, statPayload);
    }
    return;
  }

  // 番号なし自動マッチング（互換用）
  if (msg.t === 'quick') {
    client.name = String(msg.name || '名無し').trim().slice(0, 12) || '名無し';
    client.cid = Number(msg.cid) || 0;
    if (quickWaiter === client) return;
    if (quickWaiter && !quickWaiter.closed && !quickWaiter.socket.destroyed) {
      const host = quickWaiter;
      quickWaiter = null;
      pairClients(host, client);
    } else {
      quickWaiter = client;
      sendJson(client, { t: 'waiting' });
    }
    return;
  }

  // ルーム指定マッチング（互換用）
  if (msg.t === 'join') {
    const room = String(msg.room || '0000');
    client.room = room;
    let r = rooms.get(room);
    if (!r) {
      r = { p1: client, p2: null };
      rooms.set(room, r);
      sendJson(client, { t: 'joined', role: 1 });
    } else if (!r.p1) {
      r.p1 = client;
      sendJson(client, { t: 'joined', role: 1 });
      if (r.p2) pairClients(r.p1, r.p2);
    } else if (!r.p2 && r.p1 !== client) {
      r.p2 = client;
      pairClients(r.p1, r.p2);
    } else {
      sendJson(client, { t: 'err', msg: 'ルームが満員です' });
    }
    return;
  }

  // 相手がいる場合のその他のメッセージも転送
  if (client.partner && !client.partner.closed) {
    sendText(client.partner, rawText);
  }
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/api/feedback') {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'no-store'
    };
    if (req.method === 'OPTIONS') {
      res.writeHead(204, corsHeaders);
      res.end();
      return;
    }
    if (req.method === 'GET') {
      (async () => {
        await feedbackReady;
        if (USE_GIST && !gistLoaded) await loadFeedback();
        res.writeHead(200, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, corsHeaders));
        res.end(JSON.stringify({ ok: true, items: feedbackItems }));
      })();
      return;
    }
    if (req.method === 'POST') {
      const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
      const now = Date.now();
      const lastPost = feedbackCooldown.get(ip) || 0;
      if (now - lastPost < 5000) {
        res.writeHead(429, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, corsHeaders));
        res.end(JSON.stringify({ ok: false, msg: '連続投稿は5秒空けてください' }));
        return;
      }
      const chunks = [];
      let totalLen = 0;
      let tooBig = false;
      req.on('data', chunk => {
        totalLen += chunk.length;
        if (totalLen > 4096) { tooBig = true; req.destroy(); return; }
        chunks.push(chunk);
      });
      req.on('end', async () => {
        if (tooBig) return;
        let data;
        try { data = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (e) {
          res.writeHead(400, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, corsHeaders));
          res.end(JSON.stringify({ ok: false, msg: 'データ形式が不正です' }));
          return;
        }
        const text = String((data && data.text) || '').trim().slice(0, 500);
        if (!text) {
          res.writeHead(400, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, corsHeaders));
          res.end(JSON.stringify({ ok: false, msg: '意見内容を入力してください' }));
          return;
        }
        const name = String((data && data.name) || '名無し').trim().slice(0, 16) || '名無し';
        const rawCat = String((data && data.cat) || '要望').trim();
        const cat = VALID_FB_CATS.has(rawCat) ? rawCat : '要望';
        const ver = String((data && data.ver) || '').trim().slice(0, 16);
        const item = {
          id: now.toString(36) + '-' + Math.random().toString(36).slice(2, 6),
          name, cat, text, ver,
          createdAt: new Date(now).toISOString()
        };
        try {
          await appendFeedbackItem(item);
        } catch (e) {
          console.error('[Feedback] 保存エラー:', e);
          res.writeHead(500, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, corsHeaders));
          res.end(JSON.stringify({ ok: false, msg: 'Gistへの保存に失敗しました' }));
          return;
        }
        feedbackCooldown.set(ip, now);
        res.writeHead(200, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, corsHeaders));
        res.end(JSON.stringify({ ok: true, item, items: feedbackItems }));
      });
      return;
    }
    res.writeHead(405, corsHeaders);
    res.end();
    return;
  }
  if (urlPath === '/health') {
    const lobbyUsers = getLobbyUsers();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify({
      ok: true,
      clients: clients.size,
      waiting: lobbyUsers.filter(u => u.status === 'waiting').length + (quickWaiter ? 1 : 0),
      lobby: lobbyUsers,
      matches: totalMatches,
      uptimeSec: Math.round(process.uptime())
    }));
    return;
  }
  if (urlPath === '/' || urlPath === '/index.html') {
    const htmlPath = path.join(__dirname, 'index.html');
    fs.readFile(htmlPath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('index.html が見つかりません。ws_server_2_3.js と同じフォルダに index.html を置いてください。');
        return;
      }
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(data);
    });
    return;
  }
  // キャラクター画像などの静的ファイル配信（assets/ フォルダ内のみ許可）
  if (urlPath.startsWith('/assets/')) {
    const MIME = {
      '.webp': 'image/webp',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml'
    };
    let relPath;
    try {
      relPath = decodeURIComponent(urlPath.slice(1));
    } catch (e) {
      res.writeHead(400); res.end(); return;
    }
    const assetsDir = path.resolve(__dirname, 'assets');
    const filePath = path.resolve(__dirname, relPath);
    const ext = path.extname(filePath).toLowerCase();
    if (!filePath.startsWith(assetsDir + path.sep) || !MIME[ext]) {
      res.writeHead(403); res.end(); return;
    }
    fs.readFile(filePath, (err, data) => {
      if (err) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, {
        'Content-Type': MIME[ext],
        'Cache-Control': 'public, max-age=300'
      });
      res.end(data);
    });
    return;
  }
  res.writeHead(404);
  res.end();
});

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) {
    socket.destroy();
    return;
  }

  socket.setNoDelay(true);
  socket.setKeepAlive(true, 20000);
  const acceptKey = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');

  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    `Sec-WebSocket-Accept: ${acceptKey}\r\n\r\n`
  );

  const client = {
    id: nextClientId++,
    name: '名無し',
    cid: 0,
    wins: 0,
    streak: 0,
    inLobby: false,
    pendingTo: null,
    pendingFrom: null,
    match: null,
    spectating: null,
    socket,
    buf: Buffer.alloc(0),
    closed: false,
    partner: null,
    room: null,
    lastSeen: Date.now()
  };
  clients.add(client);

  socket.on('data', chunk => {
    client.lastSeen = Date.now();
    client.buf = client.buf.length ? Buffer.concat([client.buf, chunk]) : chunk;

    while (client.buf.length >= 2) {
      const b0 = client.buf[0];
      const b1 = client.buf[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (client.buf.length < 4) break;
        payloadLen = client.buf.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (client.buf.length < 10) break;
        payloadLen = Number(client.buf.readBigUInt64BE(2));
        offset = 10;
      }

      if (payloadLen > MAX_FRAME_BYTES) {
        cleanupClient(client);
        return;
      }

      const maskLen = masked ? 4 : 0;
      if (client.buf.length < offset + maskLen + payloadLen) break;

      let payload = client.buf.subarray(offset + maskLen, offset + maskLen + payloadLen);
      if (masked) {
        const mask = client.buf.subarray(offset, offset + 4);
        const unmasked = Buffer.allocUnsafe(payloadLen);
        for (let i = 0; i < payloadLen; i++) {
          unmasked[i] = payload[i] ^ mask[i & 3];
        }
        payload = unmasked;
      }

      client.buf = client.buf.subarray(offset + maskLen + payloadLen);

      if (opcode === 0x8) {
        cleanupClient(client);
        return;
      } else if (opcode === 0x9) {
        sendPong(client, payload);
      } else if (opcode === 0x1) {
        handleMessage(client, payload.toString('utf8'));
      }
    }
  });

  socket.on('close', () => cleanupClient(client));
  socket.on('error', () => cleanupClient(client));
});

setInterval(() => {
  const now = Date.now();
  for (const c of clients) {
    if (now - c.lastSeen > DEAD_AFTER_MS) { cleanupClient(c); continue; }
    sendPing(c);
  }
}, PING_INTERVAL_MS).unref();

server.keepAliveTimeout = 65000;

server.listen(PORT, '0.0.0.0', () => {
  const rawHost = os.hostname();
  const localHost = rawHost.endsWith('.local') ? rawHost : `${rawHost}.local`;
  console.log('======================================================');
  console.log(` 2D対戦格闘ゲーム ロビー・観戦サーバー起動完了 (ポート: ${PORT})`);
  console.log(` 意見保存先: ${USE_GIST ? 'GitHub Gist' : 'ローカル feedback.json'}`);
  console.log('------------------------------------------------------');
  console.log(` 【PC側(1P) URL】   http://localhost:${PORT}/?auto=local`);
  console.log(` 【スマホ側(2P) URL】 http://${localHost}:${PORT}/?auto=local`);

  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`   (IP直指定の場合:   http://${net.address}:${PORT}/?auto=local )`);
      }
    }
  }
  console.log('======================================================');
});
