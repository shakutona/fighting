// ws_server_2_3_9.js — 2D対戦格闘ゲーム用 HTTP + WebSocket ロビー・観戦・キャラ別レート・ランダムランク・オンライン一覧・チャット対応サーバー (v6.0.0対応)
// 外部ライブラリ不要（Node.js標準機能のみで動作）
// 永続化：環境変数 GIST_ID / GIST_TOKEN が設定されている場合は GitHub Gist（feedback.json / ratings.json）に保存、
//         未設定時はローカルの feedback.json / ratings.json に保存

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
const RATINGS_FILE = path.join(__dirname, 'ratings.json');
const GIST_FILENAME = 'feedback.json';
const GIST_RATINGS_FILENAME = 'ratings.json';
const GIST_ID = (process.env.GIST_ID || '').trim();
const GIST_TOKEN = (process.env.GIST_TOKEN || '').trim();
const USE_GIST = !!(GIST_ID && GIST_TOKEN);

const MAX_FEEDBACK_ITEMS = 200;
const VALID_FB_CATS = new Set(['要望', 'バランス', 'バグ報告', '感想']);

const NUM_CHARS = 7;      // 0:弾(ニコラス) / 1:肉弾(ロベル) / 2:特殊(ノクス) / 3:修羅(セツナ) / 4:疾風(アベリル) / 5:聖斧(メリル) / 6:進化(ミメシス)
const MAX_CHAT_HISTORY = 60;
const CHAT_COOLDOWN_MS = 600;
const INIT_RATE = 1500;
const MIN_RATE = 1000;
const K_PLACEMENT = 40;   // 各キャラ最初の10戦（仮レート期間）
const K_STANDARD = 28;    // 11戦目以降

let feedbackItems = [];
let ratingsStore = { ver: 1, players: {} };
let gistLoaded = !USE_GIST;
let gistWriteQueue = Promise.resolve();
const feedbackCooldown = new Map();

function clampCid(v) {
  const n = Number(v) | 0;
  return (n >= 0 && n < NUM_CHARS) ? n : 0;
}

function mkCharStat(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const rate = Math.max(MIN_RATE, Math.round(Number(r.rate) || INIT_RATE));
  const maxRate = Math.max(rate, Math.round(Number(r.maxRate) || rate));
  return {
    rate,
    maxRate,
    wins: Math.max(0, Number(r.wins) | 0),
    losses: Math.max(0, Number(r.losses) | 0),
    streak: Math.max(0, Number(r.streak) | 0)
  };
}

function normalizePlayerRecord(raw, fallbackName, fallbackSec) {
  const rec = raw && typeof raw === 'object' ? raw : {};
  const chars = {};
  const rawChars = rec.chars && typeof rec.chars === 'object' ? rec.chars : {};
  for (let c = 0; c < NUM_CHARS; c++) {
    chars[String(c)] = mkCharStat(rawChars[String(c)]);
  }
  return {
    sec: String(rec.sec || fallbackSec || '').slice(0, 64),
    name: String(rec.name || fallbackName || '名無し').trim().slice(0, 12) || '名無し',
    updatedAt: String(rec.updatedAt || new Date().toISOString()),
    chars
  };
}

function getRankInfo(rate) {
  const r = Number(rate) || INIT_RATE;
  if (r >= 2000) return { name: 'マスター', col: '#ff5d73' };
  if (r >= 1850) return { name: 'ダイヤ', col: '#c07aff' };
  if (r >= 1700) return { name: 'プラチナ', col: '#6fe3ff' };
  if (r >= 1550) return { name: 'ゴールド', col: '#ffd34d' };
  if (r >= 1400) return { name: 'シルバー', col: '#ced4da' };
  return { name: 'ブロンズ', col: '#cd7f32' };
}

function sanitizeId(v, maxLen) {
  return String(v || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen);
}

function gistHeaders() {
  return {
    Authorization: `Bearer ${GIST_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'ws-fighting-game-server',
    'Content-Type': 'application/json'
  };
}

async function readGistFileContent(fileObj) {
  if (!fileObj) return null;
  if (fileObj.truncated && fileObj.raw_url) {
    const rawRes = await fetch(fileObj.raw_url, { headers: gistHeaders() });
    if (!rawRes.ok) throw new Error(`Raw HTTP ${rawRes.status}`);
    return await rawRes.text();
  }
  return fileObj.content || '';
}

async function loadAllData() {
  if (USE_GIST) {
    try {
      const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(GIST_ID)}`, {
        headers: gistHeaders()
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const files = (data && data.files) || {};

      // feedback.json
      try {
        const fbRaw = await readGistFileContent(files[GIST_FILENAME]);
        if (fbRaw !== null) {
          const parsed = JSON.parse(fbRaw || '[]');
          feedbackItems = Array.isArray(parsed) ? parsed.slice(0, MAX_FEEDBACK_ITEMS) : [];
        }
      } catch (e) {
        console.error('[Feedback] Gist解析エラー:', e);
      }

      // ratings.json（未作成なら初期状態でOK）
      try {
        const rtRaw = await readGistFileContent(files[GIST_RATINGS_FILENAME]);
        if (rtRaw !== null && rtRaw.trim()) {
          const parsed = JSON.parse(rtRaw);
          const rawPlayers = (parsed && parsed.players && typeof parsed.players === 'object') ? parsed.players : {};
          const players = {};
          for (const pid of Object.keys(rawPlayers)) {
            const cleanPid = sanitizeId(pid, 32);
            if (!cleanPid) continue;
            players[cleanPid] = normalizePlayerRecord(rawPlayers[pid]);
          }
          ratingsStore = { ver: 1, players };
        } else {
          ratingsStore = { ver: 1, players: {} };
        }
      } catch (e) {
        console.error('[Ratings] Gist解析エラー:', e);
        ratingsStore = { ver: 1, players: {} };
      }

      gistLoaded = true;
      console.log(`[Gist] 読み込み完了: 意見 ${feedbackItems.length} 件 / レート登録 ${Object.keys(ratingsStore.players).length} 人`);
      return;
    } catch (e) {
      console.error('[Gist] 読み込みエラー:', e);
      return;
    }
  }

  // ローカルファイル読み込み
  try {
    if (fs.existsSync(FEEDBACK_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(FEEDBACK_FILE, 'utf8'));
      if (Array.isArray(parsed)) feedbackItems = parsed.slice(0, MAX_FEEDBACK_ITEMS);
    }
  } catch (e) {
    feedbackItems = [];
  }
  try {
    if (fs.existsSync(RATINGS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(RATINGS_FILE, 'utf8'));
      const rawPlayers = (parsed && parsed.players && typeof parsed.players === 'object') ? parsed.players : {};
      const players = {};
      for (const pid of Object.keys(rawPlayers)) {
        const cleanPid = sanitizeId(pid, 32);
        if (!cleanPid) continue;
        players[cleanPid] = normalizePlayerRecord(rawPlayers[pid]);
      }
      ratingsStore = { ver: 1, players };
    }
  } catch (e) {
    ratingsStore = { ver: 1, players: {} };
  }
}

async function saveGistFile(filename, localFile, contentObj) {
  const jsonText = JSON.stringify(contentObj, null, 2);
  if (USE_GIST) {
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(GIST_ID)}`, {
      method: 'PATCH',
      headers: gistHeaders(),
      body: JSON.stringify({
        files: {
          [filename]: { content: jsonText }
        }
      })
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Gist保存失敗 (${filename}: ${res.status}): ${body}`);
    }
    return;
  }
  try {
    fs.writeFileSync(localFile, jsonText, 'utf8');
  } catch (e) {
    console.error(`[LocalSave] ${filename} 保存エラー:`, e);
  }
}

function appendFeedbackItem(item) {
  const task = gistWriteQueue.then(async () => {
    await dataReady;
    if (USE_GIST && !gistLoaded) {
      await loadAllData();
      if (!gistLoaded) throw new Error('Gistの初期読み込みに失敗しているため保存を中断しました');
    }
    const nextItems = [item, ...feedbackItems].slice(0, MAX_FEEDBACK_ITEMS);
    await saveGistFile(GIST_FILENAME, FEEDBACK_FILE, nextItems);
    feedbackItems = nextItems;
    return feedbackItems;
  });
  gistWriteQueue = task.catch(() => { });
  return task;
}

function persistRatingsStore() {
  const task = gistWriteQueue.then(async () => {
    await dataReady;
    if (USE_GIST && !gistLoaded) {
      await loadAllData();
      if (!gistLoaded) throw new Error('Gistの初期読み込みに失敗しているためレート保存を中断しました');
    }
    await saveGistFile(GIST_RATINGS_FILENAME, RATINGS_FILE, ratingsStore);
  });
  gistWriteQueue = task.catch(err => {
    console.error('[Ratings] 保存エラー:', err);
  });
  return task;
}

const dataReady = loadAllData();

function ensureClientAuth(client, pidRaw, secRaw, name) {
  const pid = sanitizeId(pidRaw, 32);
  const sec = sanitizeId(secRaw, 64);
  const cleanName = String(name || client.name || '名無し').trim().slice(0, 12) || '名無し';
  client.name = cleanName;

  if (!pid || !sec) {
    // 旧クライアント・ID未指定時はゲスト扱い（レート変動は記録しない）
    client.pid = '';
    client.sec = '';
    client.authed = false;
    return null;
  }

  const existing = ratingsStore.players[pid];
  if (existing) {
    if (existing.sec && existing.sec !== sec) {
      // なりすまし防止：別シークレットでの既存ID使用は拒否
      client.pid = '';
      client.sec = '';
      client.authed = false;
      sendJson(client, { t: 'lobby_err', msg: 'プレイヤーIDの認証に失敗しました（引き継ぎコードを確認してください）' });
      return null;
    }
    if (!existing.sec) existing.sec = sec;
    existing.name = cleanName;
    existing.updatedAt = new Date().toISOString();
    client.pid = pid;
    client.sec = sec;
    client.authed = true;
    return existing;
  }

  // 新規プレイヤー（メモリ上に用意。初回ランク戦完了時にGistへ永続化）
  const rec = normalizePlayerRecord({ sec, name: cleanName }, cleanName, sec);
  ratingsStore.players[pid] = rec;
  client.pid = pid;
  client.sec = sec;
  client.authed = true;
  return rec;
}

function getPlayerCharStats(client, cidOverride) {
  const cid = clampCid(cidOverride !== undefined ? cidOverride : client.cid);
  const rec = (client && client.authed && client.pid) ? ratingsStore.players[client.pid] : null;
  const cs = rec && rec.chars && rec.chars[String(cid)] ? rec.chars[String(cid)] : mkCharStat(null);
  return {
    cid,
    rate: cs.rate,
    maxRate: cs.maxRate,
    wins: cs.wins,
    losses: cs.losses,
    streak: cs.streak
  };
}

function getAllCharStatsForClient(client) {
  const out = {};
  for (let c = 0; c < NUM_CHARS; c++) {
    out[String(c)] = getPlayerCharStats(client, c);
  }
  return out;
}

function sendProfileSync(client) {
  if (!client || client.closed || !client.authed || !client.pid) return;
  sendJson(client, {
    t: 'profile_sync',
    pid: client.pid,
    name: client.name,
    chars: getAllCharStatsForClient(client)
  });
}

function calcCharElo(statA, statB, winnerIsA) {
  const rA = statA.rate;
  const rB = statB.rate;
  const eA = 1 / (1 + Math.pow(10, (rB - rA) / 400));
  const eB = 1 - eA;
  const gamesA = statA.wins + statA.losses;
  const gamesB = statB.wins + statB.losses;
  const kA = gamesA < 10 ? K_PLACEMENT : K_STANDARD;
  const kB = gamesB < 10 ? K_PLACEMENT : K_STANDARD;

  let dA, dB;
  if (winnerIsA) {
    dA = Math.max(1, Math.round(kA * (1 - eA)));
    dB = -Math.max(1, Math.round(kB * eB));
  } else {
    dA = -Math.max(1, Math.round(kA * eA));
    dB = Math.max(1, Math.round(kB * (1 - eB)));
  }

  const nextA = Math.max(MIN_RATE, rA + dA);
  const nextB = Math.max(MIN_RATE, rB + dB);
  return {
    prevA: rA, nextA, deltaA: nextA - rA,
    prevB: rB, nextB, deltaB: nextB - rB
  };
}

function buildRankingList(cid, selfPid) {
  const cKey = String(clampCid(cid));
  const rows = [];
  for (const pid of Object.keys(ratingsStore.players)) {
    const rec = ratingsStore.players[pid];
    if (!rec || !rec.chars || !rec.chars[cKey]) continue;
    const cs = rec.chars[cKey];
    const total = (cs.wins | 0) + (cs.losses | 0);
    if (total <= 0) continue;
    rows.push({
      isSelf: !!(selfPid && pid === selfPid),
      name: rec.name || '名無し',
      cid: Number(cKey),
      rate: cs.rate,
      maxRate: cs.maxRate,
      wins: cs.wins,
      losses: cs.losses,
      streak: cs.streak,
      updatedAt: rec.updatedAt || ''
    });
  }
  rows.sort((a, b) => (b.rate - a.rate) || (b.wins - a.wins) || (a.losses - b.losses));
  return rows.slice(0, 50).map((r, i) => Object.assign({ rank: i + 1 }, r));
}

let quickWaiter = null;
const rooms = new Map();
const clients = new Set();
const matches = new Map();
const rankQueue = [];
const chatHistory = [];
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
      const cs = getPlayerCharStats(c, c.cid);
      list.push({
        id: c.id,
        name: c.name || '名無し',
        cid: c.cid | 0,
        status,
        rate: cs.rate,
        maxRate: cs.maxRate,
        wins: cs.wins,
        losses: cs.losses,
        streak: cs.streak,
        ranked: !!(c.match && c.match.ranked),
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

function getOnlineUsers() {
  const list = [];
  for (const c of clients) {
    if (c.closed || c.socket.destroyed) continue;
    if (!(c.present || c.inLobby || c.partner || c.inRankQueue || c.spectating)) continue;
    let status = 'training';
    if (c.partner) status = 'playing';
    else if (c.spectating) status = 'spectating';
    else if (c.inRankQueue) status = 'queue';
    else if (c.inLobby) status = 'waiting';
    const cs = getPlayerCharStats(c, c.cid);
    list.push({
      id: c.id,
      name: c.name || '名無し',
      cid: c.cid | 0,
      status,
      rate: cs.rate,
      maxRate: cs.maxRate,
      wins: cs.wins,
      losses: cs.losses,
      streak: cs.streak,
      ranked: !!(c.match && c.match.ranked),
      matchId: c.match ? c.match.id : 0
    });
  }
  return list;
}

function broadcastOnlineUsers() {
  const users = getOnlineUsers();
  const qCount = rankQueue.length;
  for (const c of clients) {
    if (c.closed || c.socket.destroyed) continue;
    // 対戦中はロールバック入力帯域を圧迫しないようスキップ（試合終了後の復帰時に最新を再配信）
    if (c.partner) continue;
    sendJson(c, { t: 'online_users', selfId: c.id, users, queueCount: qCount });
  }
}

function pruneRankQueue() {
  for (let i = rankQueue.length - 1; i >= 0; i--) {
    const c = rankQueue[i];
    if (!c || c.closed || c.socket.destroyed || c.partner || !c.inRankQueue) {
      if (c) c.inRankQueue = false;
      rankQueue.splice(i, 1);
    }
  }
}

function broadcastRankQueueStatus() {
  pruneRankQueue();
  const count = rankQueue.length;
  for (const c of rankQueue) {
    sendJson(c, { t: 'rank_queue_status', count });
  }
}

function removeFromRankQueue(client, silent) {
  if (!client) return;
  const wasQueued = !!client.inRankQueue;
  client.inRankQueue = false;
  const idx = rankQueue.indexOf(client);
  if (idx !== -1) rankQueue.splice(idx, 1);
  if (wasQueued && !silent) {
    broadcastRankQueueStatus();
    broadcastOnlineUsers();
  }
}

function tryMatchRankQueue() {
  pruneRankQueue();
  let matchedAny = false;
  while (rankQueue.length >= 2) {
    let pairA = null;
    let pairB = null;
    for (let i = 0; i < rankQueue.length; i++) {
      const a = rankQueue[i];
      const sameVerCands = [];
      for (let j = i + 1; j < rankQueue.length; j++) {
        const b = rankQueue[j];
        if (a.ver && b.ver && a.ver !== b.ver) continue;
        sameVerCands.push(b);
      }
      if (!sameVerCands.length) continue;
      // 別のプレイヤーIDがいれば優先（同一プレイヤーの2タブ確認も他に誰もいなければ許可）
      const diffPidCands = sameVerCands.filter(b => !a.pid || !b.pid || a.pid !== b.pid);
      const pool = diffPidCands.length ? diffPidCands : sameVerCands;
      pairA = a;
      pairB = pool[Math.floor(Math.random() * pool.length)];
      break;
    }
    if (!pairA || !pairB) break;

    removeFromRankQueue(pairA, true);
    removeFromRankQueue(pairB, true);

    const swap = Math.random() < 0.5;
    const p1 = swap ? pairB : pairA;
    const p2 = swap ? pairA : pairB;
    sendJson(p1, { t: 'rank_match_found' });
    sendJson(p2, { t: 'rank_match_found' });
    pairClients(p1, p2, true);
    matchedAny = true;
  }
  broadcastRankQueueStatus();
  if (!matchedAny) broadcastOnlineUsers();
}

function broadcastChatMsg(item) {
  const payload = JSON.stringify({ t: 'chat_msg', msg: item });
  for (const c of clients) {
    if (c.closed || c.socket.destroyed) continue;
    sendText(c, payload);
  }
}

function clearPending(client) {
  if (client.pendingTo) {
    const t = client.pendingTo;
    client.pendingTo = null;
    client.pendingRanked = false;
    if (t.pendingFrom === client) {
      t.pendingFrom = null;
      t.pendingRanked = false;
      sendJson(t, { t: 'challenge_canceled', name: client.name });
    }
  }
  if (client.pendingFrom) {
    const f = client.pendingFrom;
    client.pendingFrom = null;
    client.pendingRanked = false;
    if (f.pendingTo === client) {
      f.pendingTo = null;
      f.pendingRanked = false;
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

  removeFromRankQueue(client, true);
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
  broadcastRankQueueStatus();
  broadcastLobby();
  broadcastOnlineUsers();
}

function pairClients(p1, p2, ranked) {
  removeFromRankQueue(p1, true);
  removeFromRankQueue(p2, true);
  clearPending(p1);
  clearPending(p2);
  leaveSpectate(p1);
  leaveSpectate(p2);

  p1.partner = p2;
  p2.partner = p1;
  p1.inLobby = false;
  p2.inLobby = false;
  totalMatches++;

  const isRanked = !!ranked;
  const match = {
    id: nextMatchId++,
    p1,
    p2,
    ranked: isRanked,
    c1: clampCid(p1.cid),
    c2: clampCid(p2.cid),
    currentMid: 0,
    reports: new Map(),
    settledMids: new Set(),
    spectators: new Set()
  };
  p1.match = match;
  p2.match = match;
  matches.set(match.id, match);

  const p1Stats = getPlayerCharStats(p1, match.c1);
  const p2Stats = getPlayerCharStats(p2, match.c2);

  sendJson(p1, {
    t: 'joined', role: 1, matchId: match.id, ranked: isRanked,
    p1Stats, p2Stats
  });
  sendJson(p2, {
    t: 'joined', role: 2, matchId: match.id, ranked: isRanked,
    p1Stats, p2Stats
  });
  sendJson(p1, { t: 'peer_joined' });
  broadcastLobby();
  broadcastOnlineUsers();
}

function findClientById(id) {
  for (const c of clients) {
    if (c.id === id && !c.closed && !c.socket.destroyed) return c;
  }
  return null;
}

function broadcastMatchStats(match, payload) {
  if (!match) return;
  if (match.p1 && !match.p1.closed) sendJson(match.p1, payload);
  if (match.p2 && !match.p2.closed) sendJson(match.p2, payload);
  for (const sp of match.spectators) {
    if (!sp.closed) sendJson(sp, payload);
  }
}

function settleMatchResult(match, mid, winnerSide, c1, c2) {
  if (!match || match.settledMids.has(mid)) return;
  match.settledMids.add(mid);

  const p1 = match.p1;
  const p2 = match.p2;
  const char1 = clampCid(c1);
  const char2 = clampCid(c2);

  if (!match.ranked) {
    const p1Stats = Object.assign(getPlayerCharStats(p1, char1), { prevRate: getPlayerCharStats(p1, char1).rate, delta: 0 });
    const p2Stats = Object.assign(getPlayerCharStats(p2, char2), { prevRate: getPlayerCharStats(p2, char2).rate, delta: 0 });
    broadcastMatchStats(match, {
      t: 'stats_update',
      settled: true,
      ranked: false,
      mid,
      c1: char1,
      c2: char2,
      p1Stats,
      p2Stats,
      rateMsg: 'カジュアル戦（レート変動なし）'
    });
    return;
  }

  if (!p1 || !p2 || !p1.authed || !p2.authed || !p1.pid || !p2.pid) {
    const p1Stats = Object.assign(getPlayerCharStats(p1, char1), { delta: 0 });
    const p2Stats = Object.assign(getPlayerCharStats(p2, char2), { delta: 0 });
    broadcastMatchStats(match, {
      t: 'stats_update',
      settled: true,
      ranked: true,
      mid,
      c1: char1,
      c2: char2,
      p1Stats,
      p2Stats,
      rateMsg: 'ゲスト接続のためレート変動なし'
    });
    return;
  }

  if (p1.pid === p2.pid) {
    const p1Stats = Object.assign(getPlayerCharStats(p1, char1), { delta: 0 });
    const p2Stats = Object.assign(getPlayerCharStats(p2, char2), { delta: 0 });
    broadcastMatchStats(match, {
      t: 'stats_update',
      settled: true,
      ranked: true,
      mid,
      c1: char1,
      c2: char2,
      p1Stats,
      p2Stats,
      rateMsg: '同一プレイヤーID同士のためレート変動なし'
    });
    return;
  }

  const rec1 = ratingsStore.players[p1.pid];
  const rec2 = ratingsStore.players[p2.pid];
  if (!rec1 || !rec2) return;

  const s1 = rec1.chars[String(char1)] || (rec1.chars[String(char1)] = mkCharStat(null));
  const s2 = rec2.chars[String(char2)] || (rec2.chars[String(char2)] = mkCharStat(null));

  const winnerIsP1 = (winnerSide === 0);
  const elo = calcCharElo(s1, s2, winnerIsP1);

  s1.rate = elo.nextA;
  s1.maxRate = Math.max(s1.maxRate, s1.rate);
  s2.rate = elo.nextB;
  s2.maxRate = Math.max(s2.maxRate, s2.rate);

  if (winnerIsP1) {
    s1.wins++;
    s1.streak++;
    s2.losses++;
    s2.streak = 0;
  } else {
    s2.wins++;
    s2.streak++;
    s1.losses++;
    s1.streak = 0;
  }

  const nowIso = new Date().toISOString();
  rec1.name = p1.name;
  rec1.updatedAt = nowIso;
  rec2.name = p2.name;
  rec2.updatedAt = nowIso;

  const p1Stats = {
    cid: char1, rate: s1.rate, prevRate: elo.prevA, delta: elo.deltaA,
    maxRate: s1.maxRate, wins: s1.wins, losses: s1.losses, streak: s1.streak
  };
  const p2Stats = {
    cid: char2, rate: s2.rate, prevRate: elo.prevB, delta: elo.deltaB,
    maxRate: s2.maxRate, wins: s2.wins, losses: s2.losses, streak: s2.streak
  };

  broadcastMatchStats(match, {
    t: 'stats_update',
    settled: true,
    ranked: true,
    mid,
    c1: char1,
    c2: char2,
    p1Stats,
    p2Stats
  });

  sendProfileSync(p1);
  sendProfileSync(p2);
  persistRatingsStore();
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
      !rawText.startsWith('{"t":"presence_') &&
      !rawText.startsWith('{"t":"rank_queue_') &&
      !rawText.startsWith('{"t":"chat_') &&
      !rawText.startsWith('{"t":"match_result"') &&
      !rawText.startsWith('{"t":"start"') &&
      !rawText.startsWith('{"t":"rematch_go"')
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

  // 試合開始・再戦開始（使用キャラc1/c2・試合ID midをサーバー側で同期し、キャラ別レートを即時配信）
  if ((msg.t === 'start' || msg.t === 'rematch_go') && client.partner && !client.partner.closed) {
    if (client.match && client.match.p1 === client) {
      const c1 = clampCid(msg.c1);
      const c2 = clampCid(msg.c2);
      client.cid = c1;
      if (client.match.p2) client.match.p2.cid = c2;
      client.match.c1 = c1;
      client.match.c2 = c2;
      client.match.currentMid = Number(msg.mid) || 0;
      sendText(client.partner, rawText);
      broadcastMatchStats(client.match, {
        t: 'stats_update',
        settled: false,
        ranked: !!client.match.ranked,
        mid: client.match.currentMid,
        c1,
        c2,
        p1Stats: getPlayerCharStats(client.match.p1, c1),
        p2Stats: getPlayerCharStats(client.match.p2, c2)
      });
      broadcastLobby();
      return;
    }
    sendText(client.partner, rawText);
    return;
  }

  // オンラインプレゼンス登録（起動時・バックグラウンド接続でログイン中ユーザー一覧＆チャットに参加）
  if (msg.t === 'presence_join') {
    client.cid = clampCid(msg.cid);
    client.ver = String(msg.ver || client.ver || '').slice(0, 16);
    ensureClientAuth(client, msg.pid, msg.sec, msg.name);
    client.present = true;
    sendProfileSync(client);
    sendJson(client, { t: 'chat_history', list: chatHistory });
    broadcastOnlineUsers();
    return;
  }

  // プレゼンス状態（名前・キャラ・トレモ/待機など）の更新
  if (msg.t === 'presence_update') {
    client.present = true;
    if (msg.name !== undefined) {
      client.name = String(msg.name || '名無し').trim().slice(0, 12) || '名無し';
      if (client.authed && client.pid && ratingsStore.players[client.pid]) {
        ratingsStore.players[client.pid].name = client.name;
      }
    }
    if (msg.cid !== undefined) {
      client.cid = clampCid(msg.cid);
    }
    if (client.inLobby) broadcastLobby();
    broadcastOnlineUsers();
    return;
  }

  // ランダムランクマッチ待機キューへ参加（待ち時間中はクライアント側でトレモ可）
  if (msg.t === 'rank_queue_join') {
    clearPending(client);
    leaveSpectate(client);
    if (client.match) {
      closeMatch(client.match, '対戦相手がランダムランク待機へ移動しました');
    }
    if (client.partner) {
      const p = client.partner;
      client.partner = null;
      p.partner = null;
      sendJson(p, { t: 'peer_left' });
    }
    client.inLobby = false;
    client.present = true;
    client.cid = clampCid(msg.cid);
    client.ver = String(msg.ver || client.ver || '').slice(0, 16);
    ensureClientAuth(client, msg.pid, msg.sec, msg.name);
    sendProfileSync(client);
    if (!client.inRankQueue) {
      client.inRankQueue = true;
      client.queueJoinedAt = Date.now();
      if (!rankQueue.includes(client)) rankQueue.push(client);
    }
    broadcastLobby();
    tryMatchRankQueue();
    return;
  }

  // ランダムランク待機中のキャラ・名前変更
  if (msg.t === 'rank_queue_update') {
    if (msg.name !== undefined) {
      client.name = String(msg.name || '名無し').trim().slice(0, 12) || '名無し';
      if (client.authed && client.pid && ratingsStore.players[client.pid]) {
        ratingsStore.players[client.pid].name = client.name;
      }
    }
    if (msg.cid !== undefined) {
      client.cid = clampCid(msg.cid);
    }
    broadcastOnlineUsers();
    return;
  }

  // ランダムランク待機キャンセル
  if (msg.t === 'rank_queue_leave') {
    removeFromRankQueue(client, false);
    return;
  }

  // オンラインチャット送信
  if (msg.t === 'chat_send') {
    const now = Date.now();
    if (now - (client.lastChatAt || 0) < CHAT_COOLDOWN_MS) return;
    const text = String(msg.text || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 140);
    if (!text) return;
    client.lastChatAt = now;
    client.present = true;
    if (msg.name !== undefined) {
      client.name = String(msg.name || '名無し').trim().slice(0, 12) || '名無し';
    }
    if (msg.cid !== undefined) {
      client.cid = clampCid(msg.cid);
    }
    const cs = getPlayerCharStats(client, client.cid);
    const chatItem = {
      id: now.toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      selfId: client.id,
      pid: client.pid || sanitizeId(msg.pid, 32),
      name: client.name || '名無し',
      cid: client.cid | 0,
      rate: cs.rate,
      text,
      ts: now
    };
    chatHistory.push(chatItem);
    if (chatHistory.length > MAX_CHAT_HISTORY) chatHistory.shift();
    broadcastChatMsg(chatItem);
    return;
  }

  // ロビー入室
  if (msg.t === 'lobby_join') {
    removeFromRankQueue(client, true);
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
    client.cid = clampCid(msg.cid);
    ensureClientAuth(client, msg.pid, msg.sec, msg.name);
    client.present = true;
    client.inLobby = true;
    sendProfileSync(client);
    sendJson(client, { t: 'chat_history', list: chatHistory });
    broadcastRankQueueStatus();
    broadcastLobby();
    broadcastOnlineUsers();
    return;
  }

  // ロビー内の名前・キャラ更新
  if (msg.t === 'lobby_update') {
    if (msg.name !== undefined) {
      client.name = String(msg.name || '名無し').trim().slice(0, 12) || '名無し';
      if (client.authed && client.pid && ratingsStore.players[client.pid]) {
        ratingsStore.players[client.pid].name = client.name;
      }
    }
    if (msg.cid !== undefined) {
      client.cid = clampCid(msg.cid);
    }
    broadcastLobby();
    broadcastOnlineUsers();
    return;
  }

  // ロビーで相手を選んで対戦申し込み（ランク戦 / カジュアル戦を選択可能）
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
      client.cid = clampCid(msg.cid);
    }
    const ranked = msg.ranked !== false;
    const cs = getPlayerCharStats(client, client.cid);
    client.pendingTo = target;
    client.pendingRanked = ranked;
    target.pendingFrom = client;
    target.pendingRanked = ranked;
    sendJson(target, {
      t: 'challenge_recv',
      fromId: client.id,
      name: client.name,
      cid: client.cid,
      rate: cs.rate,
      wins: cs.wins,
      losses: cs.losses,
      streak: cs.streak,
      ranked
    });
    sendJson(client, { t: 'challenge_sent', targetId: target.id, name: target.name, ranked });
    broadcastLobby();
    return;
  }

  // 対戦申し込みへの返答（承諾 / 拒否）
  if (msg.t === 'lobby_challenge_res') {
    const challenger = client.pendingFrom;
    if (!challenger) return;
    const ranked = !!client.pendingRanked;
    client.pendingFrom = null;
    client.pendingRanked = false;
    if (challenger.pendingTo === client) {
      challenger.pendingTo = null;
      challenger.pendingRanked = false;
    }
    if (msg.accept && !challenger.closed && challenger.inLobby && !challenger.partner) {
      // 申し込まれた側(client)を1P、申し込んだ側(challenger)を2Pとして対戦開始
      pairClients(client, challenger, ranked);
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
    removeFromRankQueue(client, true);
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
    const p1s = getPlayerCharStats(match.p1, match.c1);
    const p2s = getPlayerCharStats(match.p2, match.c2);
    sendJson(client, {
      t: 'spectate_joined',
      matchId: match.id,
      ranked: !!match.ranked,
      p1: Object.assign({ name: match.p1.name }, p1s),
      p2: Object.assign({ name: match.p2.name }, p2s)
    });
    sendJson(match.p1, { t: 'spec_count', count: match.spectators.size });
    broadcastRankQueueStatus();
    broadcastLobby();
    broadcastOnlineUsers();
    return;
  }

  // 観戦終了
  if (msg.t === 'lobby_spectate_leave') {
    leaveSpectate(client);
    client.inLobby = true;
    broadcastLobby();
    broadcastOnlineUsers();
    return;
  }

  // 試合決着時の戦績・キャラ別レート更新（1P・2P両者の報告一致で確定）
  if (msg.t === 'match_result' && client.match && (client.match.p1 === client || client.match.p2 === client)) {
    const m = client.match;
    const mid = Number(msg.mid) || m.currentMid || 0;
    const w = Number(msg.winnerSide);
    if ((w !== 0 && w !== 1) || m.settledMids.has(mid)) return;

    const c1 = msg.c1 !== undefined ? clampCid(msg.c1) : m.c1;
    const c2 = msg.c2 !== undefined ? clampCid(msg.c2) : m.c2;

    let rep = m.reports.get(mid);
    if (!rep) {
      rep = { p1: undefined, p2: undefined, c1, c2 };
      m.reports.set(mid, rep);
    }
    if (client === m.p1) {
      rep.p1 = w;
      rep.c1 = c1;
      rep.c2 = c2;
    } else {
      rep.p2 = w;
    }

    if (rep.p1 !== undefined && rep.p2 !== undefined) {
      m.reports.delete(mid);
      if (rep.p1 === rep.p2) {
        settleMatchResult(m, mid, rep.p1, rep.c1, rep.c2);
      } else {
        m.settledMids.add(mid);
        const p1Stats = Object.assign(getPlayerCharStats(m.p1, rep.c1), { delta: 0 });
        const p2Stats = Object.assign(getPlayerCharStats(m.p2, rep.c2), { delta: 0 });
        broadcastMatchStats(m, {
          t: 'stats_update',
          settled: true,
          ranked: !!m.ranked,
          mid,
          c1: rep.c1,
          c2: rep.c2,
          p1Stats,
          p2Stats,
          rateMsg: '通信結果が一致しなかったためレート変動なし'
        });
      }
    }
    return;
  }

  // 番号なし自動マッチング（オフラインType-C直結用：カジュアル扱い）
  if (msg.t === 'quick') {
    client.cid = clampCid(msg.cid);
    ensureClientAuth(client, msg.pid, msg.sec, msg.name);
    if (quickWaiter === client) return;
    if (quickWaiter && !quickWaiter.closed && !quickWaiter.socket.destroyed) {
      const host = quickWaiter;
      quickWaiter = null;
      pairClients(host, client, false);
    } else {
      quickWaiter = client;
      sendJson(client, { t: 'waiting' });
    }
    return;
  }

  // ルーム指定マッチング（互換用：カジュアル扱い）
  if (msg.t === 'join') {
    const room = String(msg.room || '0000');
    client.room = room;
    let r = rooms.get(room);
    if (!r) {
      r = { p1: client, p2: null };
      rooms.set(room, r);
      sendJson(client, { t: 'joined', role: 1, ranked: false });
    } else if (!r.p1) {
      r.p1 = client;
      sendJson(client, { t: 'joined', role: 1, ranked: false });
      if (r.p2) pairClients(r.p1, r.p2, false);
    } else if (!r.p2 && r.p1 !== client) {
      r.p2 = client;
      pairClients(r.p1, r.p2, false);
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
  const reqUrl = new URL(req.url || '/', 'http://localhost');
  const urlPath = reqUrl.pathname;
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store'
  };

  if (urlPath === '/api/ranking') {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, corsHeaders); res.end(); return;
    }
    if (req.method === 'GET') {
      (async () => {
        await dataReady;
        if (USE_GIST && !gistLoaded) await loadAllData();
        const cid = clampCid(reqUrl.searchParams.get('cid'));
        const pid = sanitizeId(reqUrl.searchParams.get('pid'), 32);
        const list = buildRankingList(cid, pid);
        let myProfile = null;
        if (pid && ratingsStore.players[pid]) {
          const rec = ratingsStore.players[pid];
          myProfile = { name: rec.name, chars: rec.chars };
        }
        res.writeHead(200, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, corsHeaders));
        res.end(JSON.stringify({ ok: true, cid, list, myProfile, storage: USE_GIST ? 'gist' : 'local' }));
      })();
      return;
    }
    res.writeHead(405, corsHeaders); res.end(); return;
  }

  if (urlPath === '/api/profile') {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, corsHeaders); res.end(); return;
    }
    if (req.method === 'GET') {
      (async () => {
        await dataReady;
        if (USE_GIST && !gistLoaded) await loadAllData();
        const pid = sanitizeId(reqUrl.searchParams.get('pid'), 32);
        const sec = sanitizeId(reqUrl.searchParams.get('sec'), 64);
        if (!pid || !sec) {
          res.writeHead(400, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, corsHeaders));
          res.end(JSON.stringify({ ok: false, msg: '引き継ぎコードの形式が正しくありません' }));
          return;
        }
        const rec = ratingsStore.players[pid];
        if (!rec) {
          res.writeHead(200, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, corsHeaders));
          res.end(JSON.stringify({ ok: true, found: false, chars: normalizePlayerRecord(null).chars }));
          return;
        }
        if (rec.sec && rec.sec !== sec) {
          res.writeHead(403, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, corsHeaders));
          res.end(JSON.stringify({ ok: false, msg: '引き継ぎコードが一致しません' }));
          return;
        }
        res.writeHead(200, Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, corsHeaders));
        res.end(JSON.stringify({ ok: true, found: true, name: rec.name, chars: rec.chars }));
      })();
      return;
    }
    res.writeHead(405, corsHeaders); res.end(); return;
  }

  if (urlPath === '/api/feedback') {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, corsHeaders);
      res.end();
      return;
    }
    if (req.method === 'GET') {
      (async () => {
        await dataReady;
        if (USE_GIST && !gistLoaded) await loadAllData();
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
      online: getOnlineUsers().length,
      rankQueue: rankQueue.length,
      chatMessages: chatHistory.length,
      numChars: NUM_CHARS,
      waiting: lobbyUsers.filter(u => u.status === 'waiting').length + (quickWaiter ? 1 : 0),
      lobby: lobbyUsers,
      matches: totalMatches,
      ratedPlayers: Object.keys(ratingsStore.players).length,
      uptimeSec: Math.round(process.uptime())
    }));
    return;
  }
  if (urlPath === '/' || urlPath === '/index.html') {
    const htmlPath = path.join(__dirname, 'index.html');
    fs.readFile(htmlPath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('index.html が見つかりません。サーバーファイルと同じフォルダに index.html を置いてください。');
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
  // JS・CSSファイル配信（js/ css/ フォルダ内のみ許可）
  if (urlPath.startsWith('/js/') || urlPath.startsWith('/css/')) {
    const CODE_MIME = { '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
    let relPath;
    try { relPath = decodeURIComponent(urlPath.slice(1)); } catch (e) { res.writeHead(400); res.end(); return; }
    const baseDir = path.resolve(__dirname, urlPath.startsWith('/js/') ? 'js' : 'css');
    const filePath = path.resolve(__dirname, relPath);
    const ext = path.extname(filePath).toLowerCase();
    if (!filePath.startsWith(baseDir + path.sep) || !CODE_MIME[ext]) { res.writeHead(403); res.end(); return; }
    fs.readFile(filePath, (err, data) => {
      if (err) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': CODE_MIME[ext], 'Cache-Control': 'no-cache' });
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
  // キャラボイスなどの音声ファイル配信（voice/ フォルダ内のみ許可・Range対応）
  if (urlPath.startsWith('/voice/')) {
    const AUDIO_MIME = {
      '.mp3': 'audio/mpeg',
      '.wav': 'audio/wav',
      '.ogg': 'audio/ogg',
      '.m4a': 'audio/mp4',
      '.webm': 'audio/webm'
    };
    let relPath;
    try {
      relPath = decodeURIComponent(urlPath.slice(1));
    } catch (e) {
      res.writeHead(400); res.end(); return;
    }
    const voiceDir = path.resolve(__dirname, 'voice');
    const filePath = path.resolve(__dirname, relPath);
    const ext = path.extname(filePath).toLowerCase();
    if (!filePath.startsWith(voiceDir + path.sep) || !AUDIO_MIME[ext]) {
      res.writeHead(403); res.end(); return;
    }
    fs.stat(filePath, (err, stat) => {
      if (err || !stat.isFile()) { res.writeHead(404); res.end(); return; }
      const total = stat.size;
      const range = req.headers.range;
      if (range) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (!m) { res.writeHead(416, { 'Content-Range': `bytes */${total}` }); res.end(); return; }
        const start = m[1] ? parseInt(m[1], 10) : 0;
        const end = m[2] ? Math.min(parseInt(m[2], 10), total - 1) : total - 1;
        if (start > end || start >= total) { res.writeHead(416, { 'Content-Range': `bytes */${total}` }); res.end(); return; }
        res.writeHead(206, {
          'Content-Type': AUDIO_MIME[ext],
          'Content-Range': `bytes ${start}-${end}/${total}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': (end - start) + 1,
          'Cache-Control': 'public, max-age=300'
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
      } else {
        res.writeHead(200, {
          'Content-Type': AUDIO_MIME[ext],
          'Accept-Ranges': 'bytes',
          'Content-Length': total,
          'Cache-Control': 'public, max-age=300'
        });
        fs.createReadStream(filePath).pipe(res);
      }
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
    pid: '',
    sec: '',
    authed: false,
    name: '名無し',
    cid: 0,
    ver: '',
    present: false,
    inLobby: false,
    inRankQueue: false,
    queueJoinedAt: 0,
    lastChatAt: 0,
    pendingTo: null,
    pendingFrom: null,
    pendingRanked: false,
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
  console.log(` 2D対戦格闘ゲーム ロビー・観戦・レートサーバー起動完了 (ポート: ${PORT})`);
  console.log(` 保存先: ${USE_GIST ? 'GitHub Gist (feedback.json / ratings.json)' : 'ローカル feedback.json / ratings.json'}`);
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