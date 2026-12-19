    /* =========================================================================
       ロールバックネットコード（GGPOスタイル）管理＆スナップショット
       ========================================================================= */
    const NET = {
      peer: null, conn: null, active: 0, mode: '', side: 0, myCid: 0, delay: 2,
      simFr: 0, syncFr: 0, locSentUpTo: -1,
      in1: new Map(), in2: new Map(),
      predMap: new Map(), snaps: new Map(),
      lastRemoteBits: 0, lastRemoteFr: -1, firstMismatchFr: -1,
      rbCount: 0, lastRbFrames: 0,
      prev1: 0, prev2: 0,
      rematchSelf: 0, rematchPeer: 0,
      waitFrames: 0,
      connIn: null, hist: new Map(), peerAck: -1, mid: 0, stalled: 0,
      rtt: 0, route: '', pingTimer: 0,
      ws: null,
      sentUpTo: -1,                       // 信頼性のある回線(WS)で送信済みの最終フレーム
      epoch: 0, myChk: new Map(), peerChk: new Map(), chkSnaps: new Map(),
      desyncCount: 0, resyncCount: 0,     // ズレ検出回数 / 修復回数
      lead: 0, slow: 0,                   // 相手に対する先行フレーム数 / 速度補正
      noResync: 0,                        // テスト用：1で自動修復を無効化
      myName: '名無し', p1Name: '1P', p2Name: '2P',
      p1Stats: { cid: 0, rate: 1500, maxRate: 1500, wins: 0, losses: 0, streak: 0 },
      p2Stats: { cid: 1, rate: 1500, maxRate: 1500, wins: 0, losses: 0, streak: 0 },
      ranked: 0, pendingRanked: 1, lastRateResult: null,
      inLobby: 0, selfId: 0, lobbyUsers: [], peerRematchCid: -1,
      pendingTargetName: '', spectate: 0, specCount: 0, specTick: 0, specLastAt: 0, specSyncTimer: null, wakeTimer: null, resultReported: 0,
      onlineUsers: [], inRankQueue: 0, rankQueueSince: 0, rankQueueCount: 0, rankQueueTimer: null, presenceConnected: 0
    };

    function genRandHex(len) {
      try {
        const arr = new Uint8Array(Math.ceil(len / 2));
        crypto.getRandomValues(arr);
        return [...arr].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, len);
      } catch (e) {
        let s = '';
        while (s.length < len) s += Math.floor(Math.random() * 16).toString(16);
        return s.slice(0, len);
      }
    }
    const PLAYER_AUTH = { pid: '', sec: '' };
    (function initPlayerAuth() {
      try {
        let pid = localStorage.getItem('fgt2d_pid') || '';
        let sec = localStorage.getItem('fgt2d_psec') || '';
        if (!/^[a-zA-Z0-9_-]{8,32}$/.test(pid) || !/^[a-zA-Z0-9_-]{12,64}$/.test(sec)) {
          pid = genRandHex(16);
          sec = genRandHex(24);
          localStorage.setItem('fgt2d_pid', pid);
          localStorage.setItem('fgt2d_psec', sec);
        }
        PLAYER_AUTH.pid = pid;
        PLAYER_AUTH.sec = sec;
      } catch (e) {
        PLAYER_AUTH.pid = genRandHex(16);
        PLAYER_AUTH.sec = genRandHex(24);
      }
    })();

    const MY_CHAR_RATES = {
      0: { rate: 1500, maxRate: 1500, wins: 0, losses: 0, streak: 0 },
      1: { rate: 1500, maxRate: 1500, wins: 0, losses: 0, streak: 0 },
      2: { rate: 1500, maxRate: 1500, wins: 0, losses: 0, streak: 0 },
      3: { rate: 1500, maxRate: 1500, wins: 0, losses: 0, streak: 0 },
      4: { rate: 1500, maxRate: 1500, wins: 0, losses: 0, streak: 0 },
      5: { rate: 1500, maxRate: 1500, wins: 0, losses: 0, streak: 0 },
      6: { rate: 1500, maxRate: 1500, wins: 0, losses: 0, streak: 0 }
    };
    const RANK_META = { localMatches: 0, localWins: 0 };
    try {
      const rm = JSON.parse(localStorage.getItem('fgt2d_rank_meta') || 'null');
      if (rm && typeof rm === 'object') {
        RANK_META.localMatches = Number(rm.localMatches) | 0;
        RANK_META.localWins = Number(rm.localWins) | 0;
      }
    } catch (e) { }
    function saveRankMeta() {
      try { localStorage.setItem('fgt2d_rank_meta', JSON.stringify(RANK_META)); } catch (e) { }
    }
    function getRankedSummary() {
      let sW = 0, sL = 0, maxR = 1500;
      for (let c = 0; c < CHARS.length; c++) {
        const st = MY_CHAR_RATES[c];
        if (!st) continue;
        sW += (st.wins | 0);
        sL += (st.losses | 0);
        if ((st.maxRate || 1500) > maxR) maxR = st.maxRate;
      }
      return {
        matches: Math.max(sW + sL, RANK_META.localMatches),
        wins: Math.max(sW, RANK_META.localWins),
        maxRate: maxR
      };
    }
    function getTitleForStats(st) {
      const w = (st && (st.wins | 0)) || 0;
      const l = (st && (st.losses | 0)) || 0;
      const m = w + l;
      const r = (st && Number(st.rate)) || 1500;
      const sk = (st && (st.streak | 0)) || 0;
      if (r >= 2000 && w >= 30) return { name: '頂点のレジェンド', col: '#ff5d73' };
      if (r >= 1850 || w >= 50) return { name: '不敗の覇者', col: '#c07aff' };
      if (w >= 30 || m >= 50) return { name: '百戦錬磨の猛者', col: '#ffd34d' };
      if (sk >= 5) return { name: '疾風の連勝王', col: '#ff922b' };
      if (w >= 15 || m >= 25) return { name: '歴戦のファイター', col: '#6fe3ff' };
      if (w >= 5 || m >= 10) return { name: '新進の挑戦者', col: '#38d9a9' };
      if (m >= 1) return { name: '初陣の格闘家', col: '#ced4da' };
      return { name: '新米ファイター', col: '#9ba3be' };
    }
    function getRankRewardUnlockCount(prevM, nextM) {
      const milestones = [
        [1, '限定カラー「🏆 チャンピオンゴールド」'],
        [5, '限定頭装備「🏆 勝利の月桂冠」'],
        [15, '限定背中装備「🏆 覇王マント」'],
        [30, '限定オーラ「🏆 覇者の極光」'],
        [50, '限定スタイル「🏆 プリズム神話」＆「🏆 プラチナカラー」']
      ];
      return milestones.filter(([req]) => prevM < req && nextM >= req).map(([, name]) => name);
    }
    function applyMyCharRates(charsObj) {
      if (!charsObj || typeof charsObj !== 'object') return;
      for (let c = 0; c < CHARS.length; c++) {
        const s = charsObj[String(c)] || charsObj[c];
        if (!s) continue;
        MY_CHAR_RATES[c] = {
          rate: Math.round(Number(s.rate) || 1500),
          maxRate: Math.round(Number(s.maxRate) || Number(s.rate) || 1500),
          wins: Number(s.wins) | 0,
          losses: Number(s.losses) | 0,
          streak: Number(s.streak) | 0
        };
      }
      const sum = getRankedSummary();
      if (sum.matches > RANK_META.localMatches || sum.wins > RANK_META.localWins) {
        RANK_META.localMatches = Math.max(RANK_META.localMatches, sum.matches);
        RANK_META.localWins = Math.max(RANK_META.localWins, sum.wins);
        saveRankMeta();
      }
      if (typeof renderMyCharRateUI === 'function') renderMyCharRateUI();
    }
    function getRankInfo(rate) {
      const r = Number(rate) || 1500;
      if (r >= 2000) return { name: 'マスター', col: '#ff5d73', tier: 5 };
      if (r >= 1850) return { name: 'ダイヤ', col: '#c07aff', tier: 4 };
      if (r >= 1700) return { name: 'プラチナ', col: '#6fe3ff', tier: 3 };
      if (r >= 1550) return { name: 'ゴールド', col: '#ffd34d', tier: 2 };
      if (r >= 1400) return { name: 'シルバー', col: '#ced4da', tier: 1 };
      return { name: 'ブロンズ', col: '#cd7f32', tier: 0 };
    }

    function serializeFighter(p) {
      return {
        x: p.x, y: p.y, vy: p.vy, vx: p.vx, jx: p.jx, f: p.f, hp: p.hp, rhp: p.rhp, maxHp: p.maxHp || 10000, g: p.g,
        s: p.s, t: p.t, dnMax: p.dnMax, supCd: p.supCd,
        mKey: p.m ? p.m.k : null, fr: p.fr, cmb: p.cmb,
        cid: p.cid, c: p.c, fb: p.fb, n: p.n, cr: p.cr, gd: p.gd,
        inL: p.inL, inR: p.inR, hit: p.hit, gw: p.gw, airUsed: p.airUsed, airFbUsed: p.airFbUsed || 0,
        stock: p.stock, boomLv: p.boomLv || 0, bkTap: p.bkTap, prevBk: p.prevBk,
        thWin: p.thWin,
        thById: p.thBy === P ? 1 : p.thBy === E ? 2 : 0,
        thMKey: p.thM ? p.thM.k : null,
        thDir: p.thDir, thType: p.thType, thDur: p.thDur,
        thTargetId: p.thTarget === P ? 1 : p.thTarget === E ? 2 : 0,
        thBaseX: p.thBaseX, thStartX: p.thStartX || 0, thStartY: p.thStartY || 0, thEndX: p.thEndX || 0, fbFired: p.fbFired || 0,
        chaosQ: p.chaosQ, chaosT: p.chaosT, chaosIdx: p.chaosIdx,
        pop: p.pop, popT: p.popT, w: p.w, cf: p.cf,
        cd: p.cd, dn: p.dn, cs: p.cs, pun: p.pun, lsid: p.lsid, cmbSids: (p.cmbSids || []).slice(), mid: p.mid,
        twT: p.twT, twK: p.twK, twSid: p.twSid || 0, chaosSid: p.chaosSid || 0, spinHits: p.spinHits, spinKd: p.spinKd, spinStun: p.spinStun, fromSpin: p.fromSpin || 0, exGlow: p.exGlow,
        armLeft: p.armLeft, armFlash: p.armFlash, cmdBonus: p.cmdBonus, justWoke: p.justWoke,
        dirHist: p.dirHist.slice(), shunSeq: p.shunSeq.map(e => ({ k: e.k, t: e.t })),
        pend: p.pend.map(e => ({ b: e.b, t: e.t })),
        wakeupBuf: p.wakeupBuf ? { ...p.wakeupBuf, pr: { ...p.wakeupBuf.pr } } : null,
        pullAnimT: p.pullAnimT || 0, pullAnimMax: p.pullAnimMax || 12,
        pulledT: p.pulledT || 0, pulledMax: p.pulledMax || 10,
        pulledFromX: p.pulledFromX || 0, pulledToX: p.pulledToX || 0,
        crossDive: p.crossDive || 0, crossDir: p.crossDir || 1,
        evoT: p.evoT || 0,
        neoCfg: p.neoCfg ? { ...p.neoCfg } : null
      };
    }

    function restoreFighter(p, st) {
      if (st.cid === NEO_CID) {
        p.neoProf = buildNeoProfile(st.neoCfg || p.neoCfg || NEO_CFG.p1);
        p.neoCfg = p.neoProf.cfg;
      } else {
        p.neoProf = null;
        p.neoCfg = null;
      }
      const M = (st.cid === NEO_CID && p.neoProf) ? p.neoProf.M : CHARS[st.cid].M;
      p.x = st.x; p.y = st.y; p.vy = st.vy; p.vx = st.vx; p.jx = st.jx;
      p.f = st.f; p.hp = st.hp; p.rhp = st.rhp !== undefined ? st.rhp : st.hp; p.maxHp = st.maxHp || (st.cid === NEO_CID && p.neoProf ? p.neoProf.maxHp : CHARS[st.cid].maxHp) || 10000; p.g = st.g; p.s = st.s; p.t = st.t;
      p.dnMax = st.dnMax; p.supCd = st.supCd;
      p.m = st.mKey ? M[st.mKey] : null;
      p.fr = st.fr; p.cmb = st.cmb; p.cid = st.cid; p.c = st.c;
      p.fb = st.fb; p.n = st.n; p.cr = st.cr; p.gd = st.gd;
      p.inL = st.inL; p.inR = st.inR; p.hit = st.hit; p.gw = st.gw; p.airUsed = st.airUsed; p.airFbUsed = st.airFbUsed || 0;
      p.stock = st.stock; p.boomLv = st.boomLv || 0; p.bkTap = st.bkTap; p.prevBk = st.prevBk;
      p.thWin = st.thWin;
      p.thBy = st.thById === 1 ? P : st.thById === 2 ? E : null;
      const thSrcFighter = (st.s === 'thAtk' || !p.thBy) ? p : p.thBy;
      const thMTable = getMoveTable(thSrcFighter);
      p.thM = st.thMKey ? thMTable[st.thMKey] : null;
      p.thDir = st.thDir; p.thType = st.thType; p.thDur = st.thDur;
      p.thTarget = st.thTargetId === 1 ? P : st.thTargetId === 2 ? E : null;
      p.thBaseX = st.thBaseX; p.thStartX = st.thStartX || 0; p.thStartY = st.thStartY || 0; p.thEndX = st.thEndX || 0; p.fbFired = st.fbFired || 0;
      p.chaosQ = st.chaosQ; p.chaosT = st.chaosT; p.chaosIdx = st.chaosIdx;
      p.pop = st.pop; p.popT = st.popT; p.w = st.w; p.cf = st.cf;
      p.cd = st.cd; p.dn = st.dn; p.cs = st.cs; p.pun = st.pun; p.lsid = st.lsid; p.cmbSids = (st.cmbSids || []).slice(); p.mid = st.mid;
      p.twT = st.twT; p.twK = st.twK; p.twSid = st.twSid || 0; p.chaosSid = st.chaosSid || 0; p.spinHits = st.spinHits || 0; p.spinKd = st.spinKd || 0; p.spinStun = st.spinStun || 0; p.fromSpin = st.fromSpin || 0; p.exGlow = st.exGlow || 0;
      p.armLeft = st.armLeft || 0; p.armFlash = st.armFlash || 0; p.cmdBonus = st.cmdBonus || 0; p.justWoke = st.justWoke || 0;
      p.dirHist = (st.dirHist || []).slice(); p.shunSeq = (st.shunSeq || []).map(e => ({ k: e.k, t: e.t }));
      p.pend = (st.pend || []).map(e => ({ b: e.b, t: e.t }));
      p.wakeupBuf = st.wakeupBuf ? { ...st.wakeupBuf, pr: { ...st.wakeupBuf.pr } } : null;
      p.pullAnimT = st.pullAnimT || 0; p.pullAnimMax = st.pullAnimMax || 12;
      p.pulledT = st.pulledT || 0; p.pulledMax = st.pulledMax || 10;
      p.pulledFromX = st.pulledFromX || 0; p.pulledToX = st.pulledToX || 0;
      p.crossDive = st.crossDive || 0; p.crossDir = st.crossDir || 1;
      p.evoT = st.evoT || 0;
    }

    function cloneInpObj(inp) {
      return {
        l: inp.l, r: inp.r, u: inp.u, d: inp.d,
        pr: Object.assign({}, inp.pr),
        h: Object.assign({}, inp.h),
        buf: inp.buf.map(v => ({ b: v.b, t: v.t }))
      };
    }

    function restoreInpObj(dst, st) {
      dst.l = st.l; dst.r = st.r; dst.u = st.u; dst.d = st.d;
      dst.pr = Object.assign({}, st.pr);
      dst.h = Object.assign({}, st.h);
      dst.buf = st.buf.map(v => ({ b: v.b, t: v.t }));
    }

    function saveGameSnapshot() {
      return {
        P: serializeFighter(P),
        E: serializeFighter(E),
        fbs: fbs.map(b => ({
          oId: b.o === P ? 1 : 2,
          targetId: b.target === P ? 1 : b.target === E ? 2 : 0,
          kind: b.kind, x: b.x, y: b.y, px: b.px, py: b.py,
          vx: b.vx, vy: b.vy, dir: b.dir, life: b.life, ret: b.ret,
          hits: b.hits, wait: b.wait, spd: b.spd || 0,
          hitLock: b.hitLock || 0, sid: b.sid || 0, dead: b.dead || 0, dist: b.dist || 0, cmdBonus: b.cmdBonus || 0, pwr: b.pwr
        })),
        sparks: sparks.map(s => ({ x: s.x, y: s.y, col: s.col, t: s.t })),
        I: cloneInpObj(I),
        CI: cloneInpObj(CI),
        prev1: NET.prev1,
        prev2: NET.prev2,
        ph, pt, msg, rw: [rw[0], rw[1]],
        FR, pnT, cutT, cutTxt, cutCol, cutSide, cutCid, goT, koSlowT, endType, winSide, T, HS, SHK, SID,
        FM: NET.active ? null : {
          max: FM.max,
          p: FM.p.map(x => ({ t: x.t, inv: x.inv, lbl: x.lbl })),
          e: FM.e.map(x => ({ t: x.t, inv: x.inv, lbl: x.lbl })),
          idle: FM.idle, active: FM.active, adv: FM.adv,
          lastMove: FM.lastMove,
          lastData: FM.lastData ? { s: FM.lastData.s, a: FM.lastData.a, t: FM.lastData.t } : null,
          atkSide: FM.atkSide, tick: FM.tick, pLast: FM.pLast, eLast: FM.eLast,
          pHadBusy: FM.pHadBusy, eHadBusy: FM.eHadBusy, lastMidP: FM.lastMidP, lastMidE: FM.lastMidE
        }
      };
    }

    function loadGameSnapshot(snap) {
      restoreFighter(P, snap.P);
      restoreFighter(E, snap.E);
      fbs = snap.fbs.map(b => ({
        o: b.oId === 1 ? P : E,
        target: b.targetId === 1 ? P : b.targetId === 2 ? E : null,
        kind: b.kind, x: b.x, y: b.y, px: b.px, py: b.py,
        vx: b.vx, vy: b.vy, dir: b.dir, life: b.life, ret: b.ret,
        hits: b.hits, wait: b.wait, spd: b.spd,
        hitLock: b.hitLock, sid: b.sid, dead: b.dead, dist: b.dist || 0, cmdBonus: b.cmdBonus || 0, pwr: b.pwr
      }));
      sparks = snap.sparks.map(s => ({ x: s.x, y: s.y, col: s.col, t: s.t }));
      restoreInpObj(I, snap.I);
      restoreInpObj(CI, snap.CI);
      NET.prev1 = snap.prev1;
      NET.prev2 = snap.prev2;
      ph = snap.ph; pt = snap.pt; msg = snap.msg; rw = [snap.rw[0], snap.rw[1]];
      FR = snap.FR; pnT = snap.pnT; cutT = snap.cutT; cutTxt = snap.cutTxt; cutCol = snap.cutCol; cutSide = snap.cutSide || 0; cutCid = snap.cutCid || 0; koSlowT = snap.koSlowT || 0;
      goT = snap.goT || 0; endType = snap.endType || ''; winSide = snap.winSide !== undefined ? snap.winSide : -1;
      T = snap.T; HS = snap.HS; SHK = snap.SHK; SID = snap.SID;
      if (snap.FM) {
        FM.max = snap.FM.max;
        FM.p = snap.FM.p.map(x => ({ t: x.t, inv: x.inv, lbl: x.lbl }));
        FM.e = snap.FM.e.map(x => ({ t: x.t, inv: x.inv, lbl: x.lbl }));
        FM.idle = snap.FM.idle; FM.active = snap.FM.active; FM.adv = snap.FM.adv;
        FM.lastMove = snap.FM.lastMove;
        FM.lastData = snap.FM.lastData ? { s: snap.FM.lastData.s, a: snap.FM.lastData.a, t: snap.FM.lastData.t } : null;
        FM.atkSide = snap.FM.atkSide; FM.tick = snap.FM.tick || 0;
        FM.pLast = snap.FM.pLast ?? -1; FM.eLast = snap.FM.eLast ?? -1;
        FM.pHadBusy = snap.FM.pHadBusy || 0; FM.eHadBusy = snap.FM.eHadBusy || 0;
        FM.lastMidP = snap.FM.lastMidP || 0; FM.lastMidE = snap.FM.lastMidE || 0;
      }
    }

    function packLocalBits(inp) {
      let b = 0;
      if (inp.l) b |= 1;
      if (inp.r) b |= 2;
      if (inp.u) b |= 4;
      if (inp.d) b |= 8;
      if (inp.h.P) b |= 16;
      if (inp.h.K) b |= 32;
      if (inp.h.S) b |= 64;
      if (inp.h.T) b |= 128;
      if (inp.h.X) b |= 256;
      if (inp.h.SYS) b |= 512;
      if (inp.pr.SUP) b |= 1024;
      return b;
    }

    function applyBitsToInp(bits, prevBits, dst) {
      dst.l = (bits & 1) ? 1 : 0;
      dst.r = (bits & 2) ? 1 : 0;
      dst.u = (bits & 4) ? 1 : 0;
      dst.d = (bits & 8) ? 1 : 0;
      // ※pr(押した瞬間のフラグ)はここで消さない。ヒットストップ/演出で処理が飛ばされたフレームの入力が
      //   消えてキャンセルが出なくなっていたため。消費は advanceGameFrame 側(step後)で行う。
      for (let idx = 0; idx < BTN_KEYS.length; idx++) {
        const k = BTN_KEYS[idx];
        const mask = 1 << (4 + idx);
        const cur = (bits & mask) ? 1 : 0;
        const prv = (prevBits & mask) ? 1 : 0;
        dst.h[k] = cur;
        if (cur && !prv) {
          dst.pr[k] = 1;
          dst.buf.push({ b: k, t: BUF_LIFE });
        }
      }
      if (bits & 1024) dst.pr.SUP = 1;
    }

    function sendNet(obj) {
      if (NET.conn && NET.conn.open) {
        try { NET.conn.send(obj) } catch (e) { }
      }
    }

    function sendIn(obj) {
      const c = (NET.connIn && NET.connIn.open) ? NET.connIn : NET.conn;
      if (c && c.open) {
        try { c.send(obj) } catch (e) { }
      }
    }

    function newMid() { return 1 + Math.floor(Math.random() * 30000) }

    function onInMsg(msg) {
      if (msg.t === 'ping') { sendIn({ t: 'pong', ts: msg.ts }); return }
      if (msg.t === 'pong') {
        const r = performance.now() - msg.ts;
        if (r >= 0 && r < 5000) NET.rtt = NET.rtt ? NET.rtt * .7 + r * .3 : r;
        return;
      }
      if (msg.t === 'in' && NET.active && (msg.m | 0) === (NET.mid | 0) && Array.isArray(msg.b)) {
        const peerMap = NET.side === 1 ? NET.in2 : NET.in1;
        const s0 = msg.s | 0;
        for (let i = 0; i < msg.b.length; i++) {
          const f = s0 + i;
          const actualBits = msg.b[i] | 0;
          if (f > NET.lastRemoteFr) {
            NET.lastRemoteFr = f;
            NET.lastRemoteBits = actualBits;
          }
          if (f >= NET.syncFr && !peerMap.has(f)) {
            peerMap.set(f, actualBits);
            if (f < NET.simFr && NET.predMap.has(f)) {
              const predicted = NET.predMap.get(f);
              if (predicted !== actualBits) {
                if (NET.firstMismatchFr === -1 || f < NET.firstMismatchFr) {
                  NET.firstMismatchFr = f;
                }
              }
            }
          }
        }
        if (typeof msg.a === 'number' && msg.a > NET.peerAck) NET.peerAck = msg.a;
      }
    }

    function bindInConn(c) {
      NET.connIn = c;
      c.on('data', msg => { if (msg && typeof msg === 'object') onInMsg(msg) });
      c.on('close', () => { if (NET.connIn === c) NET.connIn = null });
      c.on('error', () => { });
    }

    function startNetPing() {
      clearInterval(NET.pingTimer);
      NET.pingTimer = setInterval(() => sendIn({ t: 'ping', ts: performance.now() }), 500);
    }

    function detectRoute() {
      if (NET.mode === 'cable') { NET.route = 'Type-C直結'; return }
      if (NET.mode === 'ws') { NET.route = 'サーバー'; return }
      try {
        const pc = NET.conn && NET.conn.peerConnection;
        if (!pc || !pc.getStats) return;
        pc.getStats().then(stats => {
          let pair = null;
          stats.forEach(r => {
            if (r.type === 'transport' && r.selectedCandidatePairId && stats.get(r.selectedCandidatePairId)) pair = stats.get(r.selectedCandidatePairId);
          });
          if (!pair) {
            stats.forEach(r => { if (r.type === 'candidate-pair' && r.nominated && r.state === 'succeeded') pair = r });
          }
          if (!pair) return;
          const l = stats.get(pair.localCandidateId), r = stats.get(pair.remoteCandidateId);
          const relay = (l && l.candidateType === 'relay') || (r && r.candidateType === 'relay');
          NET.route = relay ? 'TURN中継' : 'P2P直結';
        }).catch(() => { });
      } catch (e) { }
    }

    function pumpLocalNetInputs() {
      if (!NET.active) return;
      const target = NET.simFr + NET.delay;
      const myMap = NET.side === 1 ? NET.in1 : NET.in2;
      const peerMap = NET.side === 1 ? NET.in2 : NET.in1;
      // 1フレーム未満のタップも取りこぼさない（押して離す間に次フレームが来ない場合）
      const bits = packLocalBits(LOC) | (LOC.tapBits | 0);
      LOC.tapBits = 0;
      LOC.buf.length = 0;
      while (NET.locSentUpTo < target) {
        NET.locSentUpTo++;
        myMap.set(NET.locSentUpTo, bits);
        NET.hist.set(NET.locSentUpTo, bits);
      }
      LOC.pr.SUP = 0;

      let a = NET.syncFr;
      while (peerMap.has(a)) a++;
      a--;

      for (const k of NET.hist.keys()) {
        if (k <= NET.peerAck) NET.hist.delete(k); else break;
      }
      // WebSocket/Type-C は TCP＝順序保証・再送ありなので「新しいフレームだけ」送る（通信量が大幅減）。
      // WebRTC(UDP的)のときだけ、相手が受け取っていない分を重ねて送る。
      const reliable = NET.mode === 'ws' || NET.mode === 'cable';
      const from = reliable
        ? Math.max(NET.delay, NET.sentUpTo + 1)
        : Math.max(NET.delay, NET.peerAck + 1, NET.locSentUpTo - 63);
      const b = [];
      for (let f = from; f <= NET.locSentUpTo; f++) {
        const v = NET.hist.get(f);
        if (v === undefined) break;
        b.push(v);
      }
      if (b.length) { sendIn({ t: 'in', m: NET.mid, s: from, b, a }); NET.sentUpTo = NET.locSentUpTo }
    }

    function startNetMatch(side, cid1, cid2, delay, mid) {
      if (TUT.active) stopTutorial(1);
      if (LOCAL_VS.active) stopLocal2P(1);
      NET.active = 1;
      NET.mid = mid | 0;
      NET.hist.clear();
      NET.peerAck = -1;
      NET.stalled = 0;
      NET.side = side;
      NET.delay = delay;
      NET.simFr = 0;
      NET.syncFr = 0;
      NET.locSentUpTo = delay - 1;
      NET.in1.clear();
      NET.in2.clear();
      NET.predMap.clear();
      NET.snaps.clear();
      NET.lastRemoteBits = 0;
      NET.lastRemoteFr = delay - 1;
      NET.firstMismatchFr = -1;
      NET.rbCount = 0;
      NET.lastRbFrames = 0;
      NET.prev1 = 0;
      NET.prev2 = 0;
      NET.rematchSelf = 0;
      NET.rematchPeer = 0;
      NET.peerRematchCid = -1;
      NET.inLobby = 0;
      if (NET.specSyncTimer) { clearInterval(NET.specSyncTimer); NET.specSyncTimer = null; }
      NET.spectate = 0;
      NET.specCount = 0;
      NET.resultReported = 0;
      NET.lastRateResult = null;
      document.body.classList.remove('spectating');
      const sb = document.getElementById('specBar'); if (sb) sb.classList.remove('open');
      const ro = document.getElementById('resOverlay'); if (ro) ro.classList.remove('open');
      NET.waitFrames = 0;
      NET.sentUpTo = delay - 1;
      NET.epoch = 0; NET.myChk.clear(); NET.peerChk.clear(); NET.chkSnaps.clear();
      NET.desyncCount = 0; NET.resyncCount = 0; NET.lead = 0; NET.slow = 0;
      // ★重要：FR(描画/ポーズ計算に使うフレームカウンタ)やSID等は両端末で必ず同じ値から始める。
      //   以前は端末ごとにトレーニング中の値を引きずっており、ポーズ→当たり判定がズレる原因になっていた。
      FR = 0; SID = 0; pnT = 0; cutT = 0; cutTxt = ''; cutCol = '#fff'; cutSide = 0; goT = 0; koSlowT = 0; endType = ''; winSide = -1; HS = 0; SHK = 0; msg = ''; ph = 0; pt = 0;
      LOC.tapBits = 0;
      TRN.recState = 0;
      TRN.ctrl2P = 0;
      for (let f = 0; f < delay; f++) {
        NET.in1.set(f, 0);
        NET.in2.set(f, 0);
      }
      Object.assign(LOC, mkInp());
      Object.assign(I, mkInp());
      Object.assign(CI, mkInp());
      cSel = [cid1, cid2];
      rw = [0, 0];
      setChars();
      P.g = 0; E.g = 0;
      round();
      updateModeUI();
      document.getElementById('onl').classList.remove('open');
      document.getElementById('trn').classList.remove('open');
      document.getElementById('tb').classList.remove('open');
      pop(side === 1 ? P : E, 'あなたは ' + (side === 1 ? '1P (左)' : '2P (右)'));
    }

    function stopNetMatch(reason) {
      if (NET.wakeTimer) { clearTimeout(NET.wakeTimer); NET.wakeTimer = null; }
      if (NET.specSyncTimer) { clearInterval(NET.specSyncTimer); NET.specSyncTimer = null; }
      clearInterval(NET.pingTimer); NET.pingTimer = 0; NET.rtt = 0; NET.route = '';
      if (NET.connIn) { try { NET.connIn.close() } catch (e) { } NET.connIn = null }
      if (NET.conn) { try { NET.conn.close() } catch (e) { } NET.conn = null }
      if (NET.ws) { try { NET.ws.close() } catch (e) { } NET.ws = null }
      if (NET.peer) { try { NET.peer.destroy() } catch (e) { } NET.peer = null }
      NET.active = 0;
      NET.mode = '';
      NET.side = 0;
      NET.inLobby = 0;
      NET.presenceConnected = 0;
      NET._hasOnlineUsersEvent = 0;
      NET.onlineUsers = [];
      if (typeof stopRankQueueUI === 'function') stopRankQueueUI(1);
      NET.spectate = 0;
      NET.specCount = 0;
      NET.ranked = 0;
      NET.lastRateResult = null;
      NET.pendingTargetName = '';
      NET.lobbyUsers = [];
      NET.rematchSelf = 0;
      NET.rematchPeer = 0;
      NET.peerRematchCid = -1;
      document.body.classList.remove('spectating');
      const sb = document.getElementById('specBar'); if (sb) sb.classList.remove('open');
      const ro = document.getElementById('resOverlay'); if (ro) ro.classList.remove('open');
      const cm = document.getElementById('chalModal'); if (cm) cm.classList.remove('open');
      const la = document.getElementById('oLobbyArea'); if (la) la.style.display = 'none';
      NET.snaps.clear();
      NET.predMap.clear();
      document.getElementById('oQuickCards').style.display = 'block';
      resetTrainingPos(1);
      updateModeUI(reason || '切断しました（トレーニングモード）');
    }

    function resolveEffectiveVsCpu() {
      if (LOCAL_VS.modeAuto) {
        return getConnectedPads().length >= 2 ? 0 : 1;
      }
      return LOCAL_VS.vsCpu ? 1 : 0;
    }

    function startLocalVs(opts) {
      if (typeof STORY !== 'undefined' && STORY.active && !(opts && opts.keepStory)) stopStoryMode(1);
      if (TUT.active) stopTutorial(1);
      if (NET.active || NET.peer || NET.ws) stopNetMatch();
      if (opts && opts.forcePvp) {
        LOCAL_VS.modeAuto = 0;
        LOCAL_VS.vsCpu = 0;
      } else if (opts && opts.forceCpu) {
        LOCAL_VS.modeAuto = 0;
        LOCAL_VS.vsCpu = 1;
      } else {
        LOCAL_VS.vsCpu = resolveEffectiveVsCpu();
      }
      LOCAL_VS.active = 1;
      LOCAL_VS.resLockT = 0;
      TRN.recState = 0;
      TRN.ctrl2P = 0;
      ai = mkAiState();
      Object.assign(LOC, mkInp());
      Object.assign(LOC2, mkInp());
      Object.assign(I, mkInp());
      Object.assign(CI, mkInp());
      const cid2 = LOCAL_VS.c2Rand ? Math.floor(Math.random() * CHARS.length) : LOCAL_VS.c2;
      cSel = [NET.myCid, cid2];
      rw = [0, 0];
      setChars();
      P.g = 0; E.g = 0; P.boomLv = 0; E.boomLv = 0;
      round();
      updateModeUI();
      document.getElementById('vs1').classList.remove('open');
      document.getElementById('onl').classList.remove('open');
      document.getElementById('trn').classList.remove('open');
      document.getElementById('tb').classList.remove('open');
      document.getElementById('resOverlay').classList.remove('open');
      if (LOCAL_VS.vsCpu) {
        pop(P, '1VS1 CPU戦(' + (CPU_LV_LABELS[LOCAL_VS.cpuLv] || '普通') + ') 開始！');
      } else {
        pop(P, '1VS1 2P対戦 開始！');
      }
    }

    function startLocal2P() {
      startLocalVs({ forcePvp: true });
    }

    function startLocal2PRematch() {
      if (!LOCAL_VS.active) return;
      $('resOverlay').classList.remove('open');
      LOCAL_VS.resLockT = 0;
      ai = mkAiState();
      const cid2 = LOCAL_VS.c2Rand ? Math.floor(Math.random() * CHARS.length) : LOCAL_VS.c2;
      cSel = [NET.myCid, cid2];
      rw = [0, 0];
      setChars();
      P.g = 0; E.g = 0; P.boomLv = 0; E.boomLv = 0;
      round();
      updateModeUI();
    }

    function stopLocal2P(silent) {
      if (typeof STORY !== 'undefined' && STORY.active) {
        STORY.active = 0;
        STORY.dlgOpen = 0;
        const sd = document.getElementById('storyDlgOverlay'); if (sd) sd.classList.remove('open');
      }
      LOCAL_VS.active = 0;
      LOCAL_VS.resLockT = 0;
      ai = mkAiState();
      Object.assign(LOC, mkInp());
      Object.assign(LOC2, mkInp());
      Object.assign(I, mkInp());
      Object.assign(CI, mkInp());
      const ro = document.getElementById('resOverlay'); if (ro) ro.classList.remove('open');
      const tb = document.getElementById('tb'); if (tb) tb.classList.remove('open');
      const vs1 = document.getElementById('vs1'); if (vs1) vs1.classList.remove('open');
      if (!silent) {
        resetTrainingPos(1);
        updateModeUI('1VS1対戦を終了しました（トレーニングモード）');
      }
    }

    function updateModeUI(customMsg) {
      const bStory = document.getElementById('bStoryBtn');
      const bStoryMenu = document.getElementById('bStoryMenu');
      const bVs1 = document.getElementById('bVs1Btn');
      const bVs1Menu = document.getElementById('bVs1Menu');
      const bBackTrnMenu = document.getElementById('bBackTrnMenu');
      const bMenu = document.getElementById('bonlBtn');
      const bReset = document.getElementById('bResetBtn');
      const bRec = document.getElementById('bRecBtn');
      const bTut = document.getElementById('bTutBtn');
      const bVis = document.getElementById('bVisBtn');
      const bRank = document.getElementById('bRankBtn');
      const bFb = document.getElementById('bFbBtn');
      const bOnlU = document.getElementById('bOnlineUsersBtn');
      const bChat = document.getElementById('bChatBtn');
      const stat = document.getElementById('oStat');
      const remBtn = document.getElementById('oRematchBtn');
      const backLobbyBtn = document.getElementById('oBackLobbyBtn');
      const discBtn = document.getElementById('oDiscBtn');
      const l2pStart = document.getElementById('l2pStartBtn');
      const l2pStop = document.getElementById('l2pStopBtn');
      const vsBackTrn = document.getElementById('vsBackTrnBtn');
      const topBarEl = document.getElementById('topBar');
      if (topBarEl) topBarEl.classList.toggle('match', !!(NET.active || LOCAL_VS.active));

      const bhbBtn = document.getElementById('bhb');
      const bfmBtn = document.getElementById('bfm');
      if (bhbBtn) bhbBtn.style.display = (NET.spectate || NET.active || LOCAL_VS.active) ? 'none' : '';
      if (bfmBtn) bfmBtn.style.display = (NET.spectate || NET.active || LOCAL_VS.active) ? 'none' : '';
      if (bBackTrnMenu) bBackTrnMenu.style.display = LOCAL_VS.active ? '' : 'none';
      if (bStoryMenu) bStoryMenu.style.display = (NET.active || NET.spectate) ? 'none' : '';
      if (bVs1Menu) bVs1Menu.style.display = (NET.active || NET.spectate) ? 'none' : '';
      if (vsBackTrn) vsBackTrn.style.display = LOCAL_VS.active ? 'inline-block' : 'none';
      if (NET.spectate) {
        if (bStory) { bStory.style.display = 'none'; bStory.classList.remove('live'); }
        if (bVs1) { bVs1.style.display = 'none'; bVs1.classList.remove('live'); }
        bMenu.style.display = 'inline-block';
        bMenu.textContent = '👁 観戦中';
        bMenu.classList.add('live');
        bReset.style.display = 'none';
        bRec.style.display = 'none';
        if (bTut) bTut.style.display = 'none';
        if (bVis) bVis.style.display = 'none';
        if (bRank) bRank.style.display = 'none';
        if (bFb) bFb.style.display = 'none';
        if (bOnlU) bOnlU.style.display = 'none';
        if (bChat) bChat.style.display = 'none';
        stat.style.color = '#6fe3ff';
        stat.textContent = customMsg || `観戦中(${NET.ranked ? 'ランク戦' : 'カジュアル'})：${NET.p1Name} vs ${NET.p2Name}`;
        remBtn.style.display = 'none';
        if (backLobbyBtn) backLobbyBtn.style.display = 'inline-block';
        discBtn.style.display = 'inline-block';
        document.getElementById('oQuickCards').style.display = 'none';
      } else if (NET.active) {
        if (bStory) { bStory.style.display = 'none'; bStory.classList.remove('live'); }
        if (bVs1) { bVs1.style.display = 'none'; bVs1.classList.remove('live'); }
        bMenu.style.display = 'inline-block';
        const tag = NET.mode === 'cable' ? '🔌 直結' : (NET.ranked ? '🏆 ランク' : '☕ カジュアル');
        const modeTitle = NET.mode === 'cable' ? 'Type-C直結対戦中！' : (NET.ranked ? 'ランク戦（キャラ別レート変動）中！' : 'カジュアル戦（レート変動なし）中！');
        bMenu.textContent = tag + '(' + (NET.side === 1 ? '1P' : '2P') + ')';
        bMenu.classList.add('live');
        bReset.style.display = 'none';
        bRec.style.display = 'none';
        if (bTut) bTut.style.display = 'none';
        if (bVis) bVis.style.display = 'none';
        if (bRank) bRank.style.display = 'none';
        if (bFb) bFb.style.display = 'none';
        if (bOnlU) bOnlU.style.display = 'none';
        if (bChat) bChat.style.display = 'none';
        stat.style.color = '#38d9a9';
        stat.textContent = customMsg || (modeTitle + ' あなたは ' + (NET.side === 1 ? '1P（左側）' : '2P（右側）') + ' / 遅延:' + NET.delay + 'F');
        remBtn.style.display = 'inline-block';
        if (backLobbyBtn) backLobbyBtn.style.display = (NET.mode === 'ws') ? 'inline-block' : 'none';
        discBtn.style.display = 'inline-block';
        document.getElementById('oQuickCards').style.display = 'none';
      } else if (LOCAL_VS.active) {
        const isStory = typeof STORY !== 'undefined' && STORY.active;
        if (bStory) {
          bStory.style.display = isStory ? 'inline-block' : 'none';
          if (isStory) {
            bStory.textContent = `📖 第${STORY.stageIdx + 1}/${STORY_ROUTES[STORY.cid].stages.length}章`;
            bStory.classList.add('live');
          } else {
            bStory.classList.remove('live');
          }
        }
        if (bVs1) {
          bVs1.style.display = isStory ? 'none' : 'inline-block';
          bVs1.textContent = LOCAL_VS.vsCpu
            ? ('🤖 1VS1(CPU ' + (CPU_LV_SHORT[LOCAL_VS.cpuLv] || 'Lv.4') + ')')
            : '👥 1VS1(2P対戦)';
          bVs1.classList.add('live');
        }
        bMenu.style.display = 'none';
        bMenu.classList.remove('live');
        bReset.style.display = 'none';
        bRec.style.display = 'none';
        if (bTut) bTut.style.display = 'none';
        if (bVis) bVis.style.display = 'none';
        if (bRank) bRank.style.display = 'none';
        if (bFb) bFb.style.display = 'none';
        if (bOnlU) bOnlU.style.display = 'none';
        if (bChat) bChat.style.display = 'none';
        stat.style.color = '#38d9a9';
        stat.textContent = customMsg || (LOCAL_VS.vsCpu
          ? ('1VS1 CPU対戦中（CPU:' + (CPU_LV_LABELS[LOCAL_VS.cpuLv] || '普通') + '・2本先取）')
          : '1VS1 ローカル2P対戦中（通信ゼロ・2本先取）');
        remBtn.style.display = 'none';
        if (backLobbyBtn) backLobbyBtn.style.display = 'none';
        discBtn.style.display = 'inline-block';
        if (l2pStart) l2pStart.style.display = 'none';
        if (l2pStop) l2pStop.style.display = 'inline-block';
      } else {
        if (bStory) {
          bStory.style.display = TUT.active ? 'none' : 'inline-block';
          bStory.textContent = '📖 ストーリー';
          bStory.classList.remove('live');
        }
        if (bVs1) {
          bVs1.style.display = TUT.active ? 'none' : 'inline-block';
          bVs1.textContent = '⚔ 1VS1対戦';
          bVs1.classList.remove('live');
        }
        bMenu.style.display = 'inline-block';
        bMenu.textContent = '⚡ 対戦スタート';
        bMenu.classList.remove('live');
        bReset.style.display = TUT.active ? 'none' : 'inline-block';
        bRec.style.display = TUT.active ? 'none' : 'inline-block';
        if (bTut) bTut.style.display = 'inline-block';
        if (bVis) bVis.style.display = TUT.active ? 'none' : 'inline-block';
        if (bRank) bRank.style.display = TUT.active ? 'none' : 'inline-block';
        if (bFb) bFb.style.display = TUT.active ? 'none' : 'inline-block';
        if (bOnlU) bOnlU.style.display = TUT.active ? 'none' : 'inline-block';
        if (bChat) bChat.style.display = TUT.active ? 'none' : 'inline-block';
        syncRecButtons();
        stat.style.color = '#ffd34d';
        if (customMsg) stat.textContent = customMsg;
        remBtn.style.display = 'none';
        if (backLobbyBtn) backLobbyBtn.style.display = 'none';
        discBtn.style.display = (NET.peer || NET.ws) ? 'inline-block' : 'none';
        document.getElementById('oQuickCards').style.display = 'block';
        if (l2pStart) l2pStart.style.display = 'inline-block';
        if (l2pStop) l2pStop.style.display = 'none';
      }
    }

    const FM = {
      max: 60, p: [], e: [], idle: 0, active: 0, adv: null, lastMove: '', lastData: null,
      atkSide: 0, tick: 0, pLast: -1, eLast: -1, pHadBusy: 0, eHadBusy: 0, lastMidP: 0, lastMidE: 0
    };
    function resetFM() {
      FM.p = []; FM.e = []; FM.idle = 0; FM.active = 0; FM.adv = null;
      FM.atkSide = 0; FM.tick = 0; FM.pLast = -1; FM.eLast = -1; FM.pHadBusy = 0; FM.eHadBusy = 0;
    }
    function isBusy(q) {
      return q.s === 'atk' || q.s === 'ch' || q.s === 'hs' || q.s === 'bs' || q.s === 'gb' || q.s === 'dn' || q.s === 'spin' || q.s === 'thAtk' || q.s === 'thDef' || q.thWin > 0;
    }
    function classifyFrame(q) {
      const inv = (isInv(q, 0) && isInv(q, 1)) ? 3 : (q.s === 'atk' && q.m && ((q.m.projInv && q.fr <= q.m.projInv) || (q.m.legProjInv && q.fr <= q.m.legProjInv))) ? 2 : (q.s === 'atk' && q.m && ((q.m.aaInv && q.fr <= q.m.aaInv) || (q.m.aaPartInv && q.fr <= q.m.aaPartInv))) ? 1 : 0;
      const armorEnd = q.m ? (q.m.armorEnd || q.m.s) : 0;
      const arm = (q.s === 'atk' && q.m && q.armLeft > 0 && q.fr >= (q.m.armorStart || TUNE.gbArmorStart) && q.fr < armorEnd) ? 1 : 0;
      if (q.thWin > 0) return { t: 'grab', inv: 3, arm: 0, lbl: '掴み' };
      if (q.s === 'thAtk') return { t: 'act', inv: 3, arm: 0, lbl: '投げ動作' };
      if (q.s === 'thDef') return { t: 'stun', inv: 3, arm: 0, lbl: '被投げ' };
      if (q.s === 'ch') return { t: 'start', inv, arm, lbl: 'タメ' };
      if (q.s === 'atk' && q.m) {
        const m = q.m;
        if (m.parry) {
          if (q.fr < m.parryStart) return { t: 'start', inv, arm, lbl: '発生' };
          if (q.fr <= m.parryEnd) return { t: 'grab', inv: 2, arm, lbl: '当て身' };
          return { t: 'rec', inv, arm, lbl: '硬直' };
        }
        if (m.toggleDash) return { t: 'mov', inv, arm, lbl: 'ダッシュ' };
        if (q.fr < m.s) return { t: 'start', inv, arm, lbl: '発生' };
        const actEnd = m.a > 0 ? m.s + m.a : m.s + 1;
        if (q.fr < actEnd) return { t: 'act', inv, arm, lbl: '持続' };
        if (m.hit2) {
          if (q.fr < m.hit2.s) return { t: 'start', inv, arm, lbl: '2段発生' };
          if (q.fr < m.hit2.s + m.hit2.a) return { t: 'act', inv, arm, lbl: '2段持続' };
        }
        return { t: 'rec', inv, arm, lbl: '硬直' };
      }
      if (q.s === 'hs' || q.s === 'bs' || q.s === 'gb' || q.s === 'dn' || q.s === 'spin') return { t: 'stun', inv, arm: 0, lbl: '被硬直' };
      if (q.s === 'bstep') return { t: 'mov', inv, arm: 0, lbl: 'バクステ' };
      if (q.s === 'js' || q.s === 'air') return { t: 'mov', inv, arm: 0, lbl: '空中' };
      if (q.w !== 0) return { t: 'mov', inv, arm: 0, lbl: '移動' };
      return { t: 'idle', inv: 0, arm: 0, lbl: '' };
    }
    function recordFM() {
      if (NET.active || NET.spectate || LOCAL_VS.active) return;
      const pBusy = isBusy(P), eBusy = isBusy(E);
      const hasFb = fbs.length > 0;
      if (pBusy || eBusy) {
        if (!FM.active) { resetFM(); FM.active = 1 }
        FM.idle = 0;
        if (P.s === 'atk' && P.m && P.mid !== FM.lastMidP) {
          FM.lastMidP = P.mid;
          FM.atkSide = 1;
          FM.lastMove = P.m.n;
          FM.lastData = { s: P.m.s, a: P.m.a || 1, t: P.m.t };
        }
        if (E.s === 'atk' && E.m && E.mid !== FM.lastMidE) {
          FM.lastMidE = E.mid;
          if (!pBusy) {
            FM.atkSide = 2;
            FM.lastMove = E.m.n;
            FM.lastData = { s: E.m.s, a: E.m.a || 1, t: E.m.t };
          }
        }
        if (pBusy) { FM.pLast = FM.tick; FM.pHadBusy = 1; }
        if (eBusy) { FM.eLast = FM.tick; FM.eHadBusy = 1; }
        // 遠距離飛び道具が1P硬直終了後にヒット/ガードしたケース（1Pは既に動ける状態）
        if (!FM.pHadBusy && eBusy && (E.s === 'hs' || E.s === 'bs' || E.s === 'dn' || E.s === 'gb' || E.s === 'spin')) {
          FM.pLast = FM.tick - 1;
          FM.pHadBusy = 1;
        }
        if (!FM.eHadBusy && pBusy && (P.s === 'hs' || P.s === 'bs' || P.s === 'dn' || P.s === 'gb' || P.s === 'spin')) {
          FM.eLast = FM.tick - 1;
          FM.eHadBusy = 1;
        }
        // SF6準拠（1P視点）：片方が先に動けるようになった瞬間からリアルタイムで硬直差を更新
        if (FM.pHadBusy && FM.eHadBusy) {
          if (!pBusy && eBusy) FM.adv = FM.tick - FM.pLast;
          else if (pBusy && !eBusy) FM.adv = -(FM.tick - FM.eLast);
          else FM.adv = null;
        }
        FM.tick++;
      } else if (FM.active) {
        if (FM.pHadBusy && FM.eHadBusy) FM.adv = FM.eLast - FM.pLast;
        FM.tick++;
        FM.idle++;
        // 飛び道具が画面上に残っている間は記録を継続、そうでなければ6F余白後に静止保持
        if (!hasFb && FM.idle > 6) { FM.active = 0; return }
      } else {
        return;
      }
      FM.p.push(classifyFrame(P));
      FM.e.push(classifyFrame(E));
      if (FM.p.length > FM.max) { FM.p.shift(); FM.e.shift() }
    }

    function pop(p, txt) { p.pop = txt; p.popT = 48 }
    function addSpark(x, y, col) { sparks.push({ x, y, col, t: 12 }) }
    function setChars() {
      const gP = P.g, gE = E.g;
      const neo1 = (NET.active || NET.spectate) ? (NET_NEO.p1 || getNeoSlotCfg(1)) : getNeoSlotCfg(1);
      const neo2 = (NET.active || NET.spectate)
        ? (NET_NEO.p2 || getNeoSlotCfg(2))
        : (typeof STORY !== 'undefined' && STORY.active && STORY.foeNeoCfg)
          ? STORY.foeNeoCfg
          : getNeoSlotCfg(2);
      P = mk(210, cSel[0], neo1); E = mk(430, cSel[1], neo2);
      P.g = gP; E.g = gE;
      resetFM();
      syncTrainingMenuBtns();
      renderMoveList();
    }
    function round() {
      for (const q of [P, E]) {
        const cid = q.cid;
        const mh = (cid === NEO_CID && q.neoProf) ? q.neoProf.maxHp : (CHARS[cid].maxHp || 10000);
        const initStk = cid === 2 ? 1 : (cid === NEO_CID && q.neoProf ? q.neoProf.initStock : 0);
        Object.assign(q, { hp: mh, rhp: mh, maxHp: mh, s: 'i', t: 0, dnMax: 50, supCd: 0, evoT: 0, y: 0, vy: 0, vx: 0, cmb: 0, fb: 0, cr: 0, airUsed: 0, airFbUsed: 0, n: '', stock: initStk, thWin: 0, thTarget: null, chaosQ: 0, chaosT: 0, chaosIdx: 0, chaosSid: 0, popT: 0, cd: 0, dn: 0, cs: 0, cmbSids: [], twT: 0, twSid: 0, wakeupBuf: null, spinHits: 0, spinKd: 0, spinStun: 0, exGlow: 0, armLeft: 0, armFlash: 0, cmdBonus: 0, justWoke: 0, dirHist: [], shunSeq: [], pend: [], pullAnimT: 0, pullAnimMax: 12, pulledT: 0, pulledMax: 10, pulledFromX: 0, pulledToX: 0, crossDive: 0, crossDir: 1 });
      }
      P.x = 160; E.x = 480; P.f = 1; E.f = -1; fbs = []; sparks = []; msg = ''; ph = 0; cutT = 0; cutSide = 0; endType = ''; winSide = -1; koSlowT = 0; pnT = 0; SHK = 0; goT = (NET.active || LOCAL_VS.active) ? 156 : 0; ai = mkAiState(); resetFM(); T = TUNE.roundFrames; HS = 0;
      if (!IS_ROLLBACK) stopAllVoices();
      const ro = document.getElementById('resOverlay'); if (ro) ro.classList.remove('open');
      if ((NET.active || LOCAL_VS.active) && goT === 156) se('cd');
      I.pr = {}; CI.pr = {}; I.buf = []; CI.buf = [];   // ラウンド間に押した入力を持ち越さない
    }

    function resetTrainingPos(silent) {
      if (NET.active || LOCAL_VS.active) return;
      for (const q of [P, E]) {
        const cid = q.cid;
        if (cid === NEO_CID) {
          q.neoProf = buildNeoProfile(getNeoSlotCfg(q === P ? 1 : 2));
          q.neoCfg = q.neoProf.cfg;
        }
        const mh = (cid === NEO_CID && q.neoProf) ? q.neoProf.maxHp : (CHARS[cid].maxHp || 10000);
        const initStk = cid === 2 ? (TRN.infStock ? 4 : 1) : (cid === NEO_CID && q.neoProf ? (TRN.infStock && q.neoProf.usesBoom ? 4 : q.neoProf.initStock) : 0);
        Object.assign(q, {
          hp: mh, rhp: mh, maxHp: mh, s: 'i', t: 0, dnMax: 50, supCd: 0, evoT: 0, y: 0, vy: 0, vx: 0, cmb: 0, fb: 0, cr: 0, airUsed: 0, airFbUsed: 0, n: '',
          stock: initStk, boomLv: 0,
          thWin: 0, thTarget: null, chaosQ: 0, chaosT: 0, chaosIdx: 0, chaosSid: 0, popT: 0, cd: 0, dn: 0, cs: 0, cmbSids: [], twT: 0, twSid: 0, spinHits: 0, spinKd: 0, spinStun: 0, exGlow: 0,
          armLeft: 0, armFlash: 0, cmdBonus: 0, justWoke: 0, dirHist: [], shunSeq: [], pend: [],
          pullAnimT: 0, pullAnimMax: 12, pulledT: 0, pulledMax: 10, pulledFromX: 0, pulledToX: 0,
          crossDive: 0, crossDir: 1
        });
        if (TRN.gaugeMode >= 1) q.g = 4;
        else q.g = 0;
      }
      if (TRN.pos === 0) { P.x = 210; E.x = 430 }
      else if (TRN.pos === 1) { P.x = 520; E.x = 605 }
      else if (TRN.pos === 2) { P.x = 120; E.x = 35 }
      else { P.x = 295; E.x = 345 }
      P.f = E.x >= P.x ? 1 : -1;
      E.f = P.x >= E.x ? 1 : -1;
      fbs = []; sparks = []; msg = ''; ph = 0; cutT = 0; endType = ''; winSide = -1; goT = 0; HS = 0; pnT = 0;
      stopAllVoices();
      TRN.guardHitCnt = 0;
      TRN.prevES = 'i';
      resetFM();
      if (!silent) pop(P, 'RESET');
    }

    function handleTrainingAutoRecover() {
      if (NET.active || LOCAL_VS.active) return;
      if (TRN.gaugeMode === 2) { P.g = 4; E.g = 4 }
      if (TRN.infStock) {
        if (fighterUsesBoomStock(P)) P.stock = 4;
        if (fighterUsesBoomStock(E)) E.stock = 4;
      }
      const bothNeutral = (P.s === 'i' && E.s === 'i' && P.y === 0 && E.y === 0 && fbs.length === 0 && P.thWin === 0 && E.thWin === 0);
      if (bothNeutral) {
        if (TRN.autoHp) {
          if (P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + 400);
          if (E.hp < E.maxHp) E.hp = Math.min(E.maxHp, E.hp + 400);
        }
        if (TRN.gaugeMode === 1) {
          if (P.g < 4) P.g = Math.min(4, P.g + .15);
          if (E.g < 4) E.g = Math.min(4, E.g + .15);
        }
      }
    }

    function go(p, m, isCmd) {
      const prevS = p.s;
      p.s = 'atk'; p.m = m; p.fr = 1; p.hit = 0; p.fbFired = 0; p.n = isCmd ? (m.n + '★') : m.n; p.mid = ++SID;
      p.pend = [];   // 技を出したら、溜めていた先行入力は消費済み
      if (prevS !== 'i') {
        const inp = (p === P) ? I : CI;
        inp.buf = [];   // 連打/キャンセル起動のP・Kが直後のSPと組んでEXに化けるのを防止
      }
      p.gbFromCancel = 0;
      p.justWoke = 0;
      p.armLeft = m.armor || (m.gb ? TUNE.gbArmorHits : 0);
      p.cmdBonus = isCmd ? 1 : 0;
      if (m.divePress) {
        // ★ダッシュP派生：近距離で発動した場合は相手の頭上を飛び越えて裏側へ回る（めくり）
        const o = (p === P) ? E : P;
        const dX = (o.x - p.x) * p.f;
        p.crossDir = p.f;
        p.crossDive = (dX >= -10 && dX <= 140) ? 1 : 0;
      }
      if (isCmd) {
        p.dirHist = [];
        p.shunSeq = [];
        pop(p, 'COMMAND! (+20%)');
        if (!m.k || !m.k.startsWith('X')) se('ex');
        onTutEvent('cmd_special', { p, m });
      }
      if (m.k && m.k.startsWith('X')) { p.exGlow = Math.max(20, m.s + (m.a || 6)); addSpark(p.x, G + p.y - 45, '#6fe3ff'); se('ex'); }
      if (m.hop) { p.y = TUNE.hopStartY; p.vy = TUNE.hopVy }
      // 効果音（空振り・ステップ）＆キャラボイス（voice/ フォルダ再生）
      if (!IS_ROLLBACK && m.k && m.k !== 'SUP') {
        const vf = VOICE_FILES[p.cid];
        const hasMoveVoice = !!(vf && vf.moves && vf.moves[m.k]);
        const isSpecialKey = /^(NS|NSM|FS|FSM|DS|DSP|BS|AS|XN|XF|XD|XDP|XB|XAS|NPM|NSP|NSK|XNP|XNK|XBSP|XBSK|JDK)$/.test(m.k);
        if (m.k === 'REV') {
          se('whiffHeavy');
          speakVoice(p, 'rev', { force: true });
        } else if (m.gb) {
          se('whiffHeavy');
          speakVoice(p, 'gb', { force: true });
        } else if (m.toggleDash || m.ghost || (p.cid === 1 && m.k === 'BS')) {
          se('dash');
          speakVoice(p, 'move', { moveKey: m.k, moveName: m.n });
        } else if (isSpecialKey || hasMoveVoice) {
          if (!m.fb && !m.stockAdd && !m.stockMax) se('whiffHeavy');
          speakVoice(p, 'move', { moveKey: m.k, moveName: m.n, force: !!(m.k.startsWith('X') || isCmd || m.k.endsWith('M')) });
        } else if (m.th) {
          se('whiff');
        } else {
          const isHeavyNormal = (m.d || 0) >= 850 || !!m.kd;
          se(isHeavyNormal ? 'whiffHeavy' : 'whiff');
          speakVoice(p, isHeavyNormal ? 'heavy' : 'light');
        }
      }
    }

    // a を da、b を db だけ互いに遠ざける。画面端で押し切れない分は反対側に回して距離を確保する
    function pushApart(a, b, da, db) {
      const dir = b.x >= a.x ? 1 : -1, lo = 20, hi = W - 20;
      let ax = a.x - dir * da, bx = b.x + dir * db;
      if (ax < lo) { bx += lo - ax; ax = lo } else if (ax > hi) { bx -= ax - hi; ax = hi }
      if (bx < lo) { ax += lo - bx; bx = lo } else if (bx > hi) { ax -= bx - hi; bx = hi }
      a.x = Math.max(lo, Math.min(hi, ax));
      b.x = Math.max(lo, Math.min(hi, bx));
    }

    // 起き上がりモーションのフレーム数（ダウン時間に比例。TUNE.getupMin〜getupMax に収める）
    function getupFramesOf(p) { return Math.min(TUNE.getupMax, Math.max(TUNE.getupMin, Math.floor((p.dnMax || 35) * TUNE.getupRatio))) }

    function startDown(o, kdDur, pushVx, launchVy, exactDur) {
      const dur = exactDur !== undefined ? exactDur : Math.max(TUNE.kdMinFrames, Math.round((kdDur || TUNE.kdDefaultFrames) * TUNE.kdScale));
      o.s = 'dn';
      o.t = dur;
      o.dnMax = dur;
      o._noDec = 1;
      o.fr = 0;
      o.wakeupBuf = null;
      o.pend = [];
      o.justWoke = 0;
      o.pulledT = 0;
      o.pullAnimT = 0;
      o.vx = pushVx || 0;
      o.vy = launchVy !== undefined ? launchVy : TUNE.kdLaunchDefault;
      if (o.vy < 0 && o.y >= 0) o.y = -1;
    }

    function executeThrowAnim(atk, def, m, dir) {
      const thType = m.thType || 'slam';
      const dur = thType === 'wallAa' ? TUNE.throwAnimWallAa : thType === 'guillotine' ? TUNE.throwAnimGuillotine : thType === 'breaker' ? TUNE.throwAnimBreaker : thType === 'diveGrab' ? TUNE.throwAnimDiveGrab : thType === 'tempest' ? TUNE.throwAnimTempest : thType === 'shun' ? TUNE.throwAnimShun : thType === 'suplex' ? TUNE.throwAnimSuplex : thType === 'drain' ? TUNE.throwAnimDrain : TUNE.throwAnimSlam;
      const oppCorner = dir > 0 ? W - 26 : 26;
      const selfCorner = dir > 0 ? 34 : W - 34;
      const isSpecialLock = (thType === 'wallAa' || thType === 'guillotine' || thType === 'breaker');
      atk.s = 'thAtk'; atk.fr = 0; atk.thDur = dur; atk.thType = thType; atk.thM = m; atk.thDir = dir; atk.thTarget = def; atk.thWin = 0; atk.thBy = null;
      atk.thStartX = atk.x; atk.thStartY = atk.y;
      atk.thEndX = thType === 'wallAa' ? selfCorner : thType === 'guillotine' ? Math.max(70, Math.min(W - 70, atk.x)) : thType === 'breaker' ? Math.max(60, Math.min(W - 60, atk.x + dir * 20)) : thType === 'diveGrab' ? Math.max(40, Math.min(W - 40, atk.x + dir * 36)) : atk.x;
      atk.n = m.n; atk.vy = 0; atk.vx = 0; atk.pulledT = 0; atk.pullAnimT = 0;
      if (thType !== 'wallAa' && thType !== 'diveGrab') atk.y = 0;
      def.s = 'thDef'; def.fr = 0; def.thDur = dur; def.thType = thType; def.thM = m; def.thDir = dir; def.thBy = atk; def.thWin = 0; def.thTarget = null;
      def.thStartX = def.x; def.thStartY = def.y;
      def.thEndX = thType === 'wallAa' ? oppCorner : thType === 'guillotine' ? Math.max(50, Math.min(W - 50, atk.x + dir * 56)) : thType === 'breaker' ? Math.max(44, Math.min(W - 44, atk.x + dir * 52)) : thType === 'diveGrab' ? Math.max(24, Math.min(W - 24, atk.x + dir * 72)) : (atk.x + dir * 30);
      def.vy = 0; def.vx = 0; def.airUsed = 0; def.airFbUsed = 0; def.pulledT = 0; def.pullAnimT = 0;
      if (thType !== 'wallAa' && thType !== 'diveGrab') { def.y = 0; def.x = thType === 'guillotine' ? def.thEndX : (atk.x + dir * 30); }
      se(thType === 'guillotine' ? 'axeSlash' : isSpecialLock ? 'heavy' : 'grab');
      if (!IS_ROLLBACK) {
        if (!isSpecialLock && !m.cmd) speakVoice(atk, 'throw');
        if (thType === 'shun' || thType === 'tempest' || thType === 'wallAa' || thType === 'guillotine' || thType === 'breaker' || m.cmd) speakVoice(def, 'hurtHeavy');
      }
      if (!isSpecialLock) onTutEvent('throw', { p: atk, o: def, m });
    }

    const R = a => a * Math.PI / 180;
    function limbPts(ox, oy, a1, l1, a2, l2) {
      const jx = ox + dsin(R(a1)) * l1, jy = oy + dcos(R(a1)) * l1;
      return { j: { x: jx, y: jy }, e: { x: jx + dsin(R(a2)) * l2, y: jy + dcos(R(a2)) * l2 } };
    }
    function toWorld(p, lx, ly) {
      return { x: p.x + p.f * lx, y: G + p.y + ly };
    }
    function lerpVal(a, b, t) { return a + (b - a) * t }
    function lerpArr(a, b, t) { return [lerpVal(a[0], b[0], t), lerpVal(a[1], b[1], t)] }

    function getPose(p, frOverride) {
      const m = p.m, s = p.s, w = dsin(FR * .35) * p.w;
      const pfr = frOverride !== undefined ? frOverride : p.fr;
      let hh = 38, ln = 0, eo = 0, aF = [40, 120], aB = [20, 110], lF = [22, 8], lB = [-22, -8], extF = 0, extK = 0, extB = 0;
      let isWindup = false, wup = 0, tilt = 0, pivY = 42;

      if (p.cr) { hh = 25; lF = [70, 0]; lB = [-25, -60] }
      if (s === 'i' && !p.cr) {
        ln = dsin(FR * .1) * 1.5;
        if (p.cid === 5) {
          // 聖斧シスター立ち構え：左手に聖書を抱え、右手に巨大聖斧を悠然と構える
          aB = [64, 134];
          aF = [-24 + dsin(FR * .08) * 3, 62];
        }
      }
      if (p.w) {
        lF = [w * 38, w * 38 - 10]; lB = [-w * 38, -w * 38 - 10];
        if (p.cid === 5) {
          aB = [64, 134]; aF = [-22 - w * 14, 64];
        } else {
          aF = [40 - w * 20, 120]; aB = [20 + w * 20, 110];
        }
      }
      if (s === 'js') { hh = 26; lF = [50, 0]; lB = [-30, -50] }
      if (s === 'air') { hh = 40; lF = [45, -5]; lB = [-25, 20]; aF = [150, 160]; aB = [120, 150] }
      if (s === 'bstep') { ln = -14; lF = [40, 10]; lB = [-35, -20]; aF = [10, 80]; aB = [-10, 70] }
      if (s === 'hs') { ln = -10; aF = [10, 30]; aB = [0, 20] }
      if (p.pulledT > 0) {
        const pu = p.pulledT / Math.max(1, p.pulledMax);
        ln = 14 * pu; tilt = 0.24 * pu;
        aF = [75, 110]; aB = [50, 95];
        lF = [36, 4]; lB = [-38, -28];
      }
      if (s === 'spin') {   // 空中できりもみ回転：体を丸めて、体の中心を軸に回る（回転速度は TUNE.spinRotSpeed）
        hh = 30; ln = -4; pivY = HB.spinCenterY; tilt = -(p.fr || 0) * TUNE.spinRotSpeed;
        aF = [60, 110]; aB = [40, 100]; lF = [60, 20]; lB = [-40, 30];
      }
      if (s === 'bs') { aF = [30, 170]; aB = [10, 160] }
      if (s === 'gb') { ln = 16; aF = [-20, 10]; aB = [-30, 0] }
        if (s === 'ch') {
        const chWob = dsin(FR * 0.55) * 2.2;
        const chSrc = getMoveSrcCid(p, m);
        if (chSrc === 2) {
          // 特殊キャラ：ブーメランを高く振りかぶってタメる
          hh = 33; ln = -14; tilt = -0.18;
          aF = [-142 + chWob, -162 + chWob]; aB = [68, 96];
          lF = [46, 10]; lB = [-38, -20];
        } else if (chSrc === 5) {
          // 聖斧シスター（メリル）：左手(aB)の聖書を胸前に掲げて祈りつつ、右手(aF)の巨大聖斧を後方頭上へ大きく振りかぶる
          hh = 34; ln = -14; tilt = -0.16;
          aF = [-136 + chWob, -158 + chWob]; aB = [66, 128];
          lF = [46, 8]; lB = [-38, -18];
        } else if (chSrc === 0 || chSrc === 3) {
          // 弾・修羅キャラ：かめはめ波タメ（腰を深く落とし、腰の横で上下の手のひらを向かい合わせて気を凝縮）
          hh = 26; ln = -13; tilt = -0.15;
          aF = [-90 + chWob, 56]; aB = [-52 - chWob, 64];
          lF = [62, -6]; lB = [-50, -32];
        } else {
          ln = -10; hh = 35; aF = [-45, 115]; aB = [-55, 105]; lF = [32, 12]; lB = [-32, -12];
        }
      }

      if (s === 'dn') {
        const rem = p.t;
        const getupFrames = getupFramesOf(p);
        if (rem > getupFrames) {
          const fallK = Math.min(1, p.fr / 9);
          const bounceLift = p.y < 0 ? Math.min(1, -p.y / 18) : 0;
          pivY = 10;
          tilt = lerpVal(-0.2, -1.52, fallK);
          hh = 36;
          ln = lerpVal(-6, -2, fallK);
          aF = lerpArr([130, 155], [22, 12], fallK * (1 - bounceLift * 0.45));
          aB = lerpArr([110, 140], [-18, -8], fallK * (1 - bounceLift * 0.45));
          lF = lerpArr([48, 20], [14, 4], fallK * (1 - bounceLift * 0.35));
          lB = lerpArr([-24, 18], [-8, -4], fallK * (1 - bounceLift * 0.35));
        } else {
          const u = Math.max(0, Math.min(1, 1 - (rem / getupFrames)));
          if (u < 0.55) {
            const k = u / 0.55;
            pivY = lerpVal(10, 25, k);
            tilt = lerpVal(-1.52, -0.55, k);
            hh = lerpVal(36, 24, k);
            ln = lerpVal(-2, 10, k);
            aF = lerpArr([22, 12], [42, 10], k);
            aB = lerpArr([-18, -8], [-28, 15], k);
            lF = lerpArr([14, 4], [84, -10], k);
            lB = lerpArr([-8, -4], [-42, -72], k);
          } else {
            const k = (u - 0.55) / 0.45;
            pivY = lerpVal(25, 42, k);
            tilt = lerpVal(-0.55, 0, k);
            hh = lerpVal(24, 38, k);
            ln = lerpVal(10, 0, k);
            aF = lerpArr([42, 10], [40, 120], k);
            aB = lerpArr([-28, 15], [20, 110], k);
            lF = lerpArr([84, -10], [22, 8], k);
            lB = lerpArr([-42, -72], [-22, -8], k);
          }
        }
      }

      if (p.thWin > 0 || (s === 'atk' && m && m.th && p.hit)) {
        hh = 35; ln = 6;
        aF = [75, 95]; aB = [65, 90];
        lF = [36, 10]; lB = [-28, -12];
      }

      if (s === 'thAtk') {
        const u = Math.min(1, p.fr / Math.max(1, p.thDur));
        if (p.thType === 'wallAa') {
          const fr = p.fr || 0;
          if (fr <= 12) {
            // フェーズ1：アッパー頂点で相手を空中に打ち上げロック
            const k = Math.min(1, fr / 8);
            hh = 38; ln = lerpVal(4, -5, k); eo = -14 * k;
            aF = lerpArr([95, 130], [176, 182], k);
            aB = [-30, 20];
            lF = [64, -22]; lB = [-22, 10]; extF = 18 * k;
          } else if (fr <= 18) {
            // フェーズ2前半：空中で大きく体を捻って腕を引く溜めモーション
            const k = (fr - 12) / 6;
            hh = 36; ln = lerpVal(-5, -20, k); eo = -6;
            aF = lerpArr([176, 182], [-88, 148], k);
            aB = lerpArr([-30, 20], [55, 132], k);
            lF = [56, -15]; lB = [-38, -28]; extF = 4;
          } else if (fr <= 25) {
            // フェーズ2後半：渾身の砲撃ブロー／エネルギー掌底で相手を一直線に吹き飛ばす！
            const k = Math.min(1, (fr - 18) / 2);
            hh = 36; ln = lerpVal(-20, 16, k); eo = -4;
            aF = lerpArr([-88, 148], [92, 90], k);
            aB = lerpArr([55, 132], [-58, -110], k);
            lF = [48, -10]; lB = [-44, -26]; extF = 30 * k;
          } else {
            // フェーズ3：吹き飛ばした反動で後方へ華麗にバク転跳躍し、反対側の画面端に着地
            const k = Math.min(1, (fr - 25) / Math.max(1, p.thDur - 25));
            if (k < 0.72) {
              const rk = k / 0.72;
              pivY = 44;
              tilt = -rk * Math.PI * 2;
              hh = 32; ln = -6;
              aF = [50, 135]; aB = [35, 125];
              lF = [75, -15]; lB = [-20, -60];
            } else {
              const lk = (k - 0.72) / 0.28;
              hh = lerpVal(32, 38, lk); ln = lerpVal(-8, 0, lk);
              aF = lerpArr([50, 135], [40, 120], lk);
              aB = lerpArr([35, 125], [20, 110], lk);
              lF = lerpArr([58, -8], [22, 8], lk);
              lB = lerpArr([-26, -18], [-22, -8], lk);
            }
          }
        } else if (p.thType === 'diveGrab') {
          const fr = p.fr || 0;
          if (fr <= 14) {
            const k = fr / 14;
            hh = 36; ln = lerpVal(6, 12, k);
            aF = lerpArr([80, 105], [140, 155], k);
            aB = lerpArr([70, 95], [130, 145], k);
            lF = [56, -20]; lB = [-34, -40];
          } else if (fr <= 25) {
            const k = (fr - 14) / 11;
            pivY = 44; tilt = lerpVal(0.2, 2.35, k);
            hh = 34; ln = 10;
            aF = [95, 110]; aB = [85, 100];
            lF = [48, -10]; lB = [-38, -22];
          } else {
            const k = Math.min(1, (fr - 25) / Math.max(1, p.thDur - 25));
            pivY = 42; tilt = lerpVal(0.45, 0, k);
            hh = lerpVal(28, 38, k); ln = lerpVal(14, 0, k);
            aF = lerpArr([60, 120], [40, 120], k);
            aB = lerpArr([30, 110], [20, 110], k);
            lF = lerpArr([54, -12], [22, 8], k);
            lB = lerpArr([-38, -22], [-22, -8], k);
          }
        } else if (p.thType === 'guillotine') {
          const fr = p.fr || 0;
          if (fr <= 66) {
            // フェーズ1：左手(aB)の分厚い聖書で容赦なくタコ殴り！！
            const sw = dsin(fr * 0.92);
            hh = 34; ln = 11 + sw * 5; tilt = 0.12 + sw * 0.09;
            aF = [-46, 54]; // 大斧は後方へ保持
            aB = [92 + sw * 62, 88 + sw * 48];
            lF = [44, 6]; lB = [-36, -14];
          } else if (fr <= 143) {
            // フェーズ2：ギロチンの傍らで静かに聖書を開き祈りを捧げる
            const wob = dsin(fr * 0.25) * 2;
            hh = 37; ln = -2; tilt = -0.04;
            aB = [74, 142 + wob];
            aF = [-28, 52];
            lF = [22, 8]; lB = [-22, -8];
          } else {
            // フェーズ3：断罪の振り下ろし＆余韻
            const k = Math.min(1, (fr - 144) / 8);
            const rec = fr > 164 ? (fr - 164) / Math.max(1, p.thDur - 164) : 0;
            hh = lerpVal(30, 38, rec); ln = lerpVal(lerpVal(-14, 16, k), 0, rec);
            tilt = lerpVal(lerpVal(-0.18, 0.22, k), 0, rec);
            aF = lerpArr(lerpArr([-152, -162], [52, 26], k), [-24, 62], rec);
            aB = [66, 136];
            lF = lerpArr([54, -4], [22, 8], rec);
            lB = lerpArr([-42, -20], [-22, -8], rec);
            extF = 18 * k * (1 - rec);
          }
        } else if (p.thType === 'breaker') {
          const fr = p.fr || 0;
          if (fr <= 12) {
            // ロック＆渾身の吹き飛ばし溜め
            const k = fr / 12;
            hh = lerpVal(35, 28, k); ln = lerpVal(6, -16, k); tilt = -0.18 * k;
            aF = lerpArr([70, 95], [-95, 145], k); aB = [55, 125];
            lF = [54, 4]; lB = [-46, -22];
          } else if (fr <= 28) {
            // 画面外へ殴り飛ばす豪快なストレート！
            const k = Math.min(1, (fr - 12) / 3);
            hh = 33; ln = lerpVal(-16, 18, k); tilt = 0.14 * k;
            aF = lerpArr([-95, 145], [92, 90], k); aB = [-48, -95];
            lF = [60, -8]; lB = [-46, -22]; extF = 28 * k;
          } else if (fr <= 79) {
            // キョロキョロする相手の背後へ忍び寄り、顔面への一撃を振りかぶる
            const k = Math.max(0, (fr - 62) / 17);
            hh = lerpVal(36, 29, k); ln = lerpVal(4, -16, k); tilt = -0.16 * k;
            aF = lerpArr([40, 120], [-98, 142], k); aB = [56, 128];
            lF = [46, 6]; lB = [-42, -18];
          } else if (fr <= 98) {
            // 背後から顔面を一撃殴り！！
            const k = Math.min(1, (fr - 79) / 3);
            hh = 34; ln = lerpVal(-16, 18, k); tilt = 0.16 * k;
            aF = lerpArr([-98, 142], [94, 92], k); aB = [-50, -96];
            lF = [58, -6]; lB = [-44, -20]; extF = 26 * k;
          } else if (fr <= 124) {
            // 壁から崩れ落ちる相手へダッシュで踏み込む
            const rw = dsin(fr * 0.75);
            hh = 32; ln = 16; tilt = 0.18;
            lF = [rw * 52 + 12, rw * 46 - 18]; lB = [-rw * 52 - 12, -rw * 46 - 18];
            aF = [30 - rw * 35, 115]; aB = [15 + rw * 35, 110];
          } else if (fr <= 134) {
            // 背後からガッチリ胴クラッチ！
            hh = 29; ln = 8; tilt = 0.10;
            aF = [78, 98]; aB = [68, 92];
            lF = [48, -8]; lB = [-38, -24];
          } else if (fr <= 162) {
            // 豪快なハイアーチ・スープレックス！！
            const k = (fr - 134) / 28;
            pivY = 42; tilt = -k * 2.55;
            hh = 30; ln = -18 * k; eo = 10 * k;
            aF = [56 - 24 * k, 72 - 24 * k]; aB = [48 - 22 * k, 64 - 22 * k];
            lF = [54 * k, -10]; lB = [-44 * k, -24];
          } else {
            // 大爆発からの着地決めポーズ
            const k = Math.min(1, (fr - 162) / Math.max(1, p.thDur - 162));
            hh = lerpVal(28, 38, k); ln = lerpVal(-8, 0, k); tilt = 0;
            aF = lerpArr([60, 130], [40, 120], k); aB = lerpArr([30, 120], [20, 110], k);
            lF = lerpArr([50, -8], [22, 8], k); lB = lerpArr([-38, -18], [-22, -8], k);
          }
        } else if (p.thType === 'shun') {
          const fr = p.fr || 0;
          if (fr <= 18) {
            // 阿修羅閃空風の片足上げ滑走ロック構え
            hh = 35; ln = 4;
            lF = [68, 0]; lB = [-12, -4];
            aF = [46, 132]; aB = [-34, 110];
          } else if (fr <= 140) {
            // 暗闇の中の瞬獄連撃シルエット
            const st = Math.floor(fr / 4) % 4;
            hh = 33; ln = st % 2 === 0 ? 14 : -8;
            aF = st === 0 ? [92, 90] : st === 1 ? [135, 155] : [-48, 128];
            aB = st === 2 ? [90, 92] : [-42, 118];
            lF = st === 3 ? [95, 10] : [48, 6]; lB = [-40, -16];
            extF = st === 0 ? 22 : 6;
          } else {
            // 瞬獄殺フィニッシュ：仁王立ち（背中を見せ天の文字を背負うポーズ）
            hh = 38; ln = 0; tilt = 0;
            lF = [28, 6]; lB = [-28, -6];
            aF = [-16, 46]; aB = [16, -46];
          }
        } else if (p.thType === 'tempest') {
          const fr = p.fr || 0;
          if (fr <= 36) {
            // フェーズ1：フリッカーを相手の首に巻き付けてグイッと締め上げる
            const k = Math.min(1, fr / 10);
            hh = 35; ln = lerpVal(10, -14, k); tilt = -0.16 * k;
            aF = [88, 92]; aB = [-46, 126];
            lF = [46, 6]; lB = [-42, -18]; extF = 8 * (1 - k * 0.5);
          } else if (fr <= 134) {
            // フェーズ2：首にフリッカーを繋いだまま音速ダッシュでステージ中を引きずり回す！
            const rw = dsin(fr * 0.85);
            hh = 31; ln = 18; tilt = 0.22;
            lF = [rw * 62 + 14, rw * 54 - 22];
            lB = [-rw * 62 - 14, -rw * 54 - 22];
            aF = [-76, -92]; // 後方の相手へ伸びるフリッカー保持腕
            aB = [52 - rw * 32, 118];
          } else if (fr <= 156) {
            // フェーズ3：豪快に振り抜いて空へ投げ飛ばしフィニッシュ！
            const k = Math.min(1, (fr - 134) / 11);
            hh = 34; ln = lerpVal(-16, 18, k); tilt = lerpVal(-0.22, 0.24, k);
            aF = lerpArr([-125, -140], [116, 108], k);
            aB = lerpArr([-60, 110], [-48, -92], k);
            lF = [56, -6]; lB = [-46, -20]; extF = 18 * k;
          } else {
            const k = Math.min(1, (fr - 156) / Math.max(1, p.thDur - 156));
            hh = lerpVal(34, 38, k); ln = lerpVal(18, 0, k); tilt = lerpVal(0.24, 0, k);
            aF = lerpArr([116, 108], [40, 120], k);
            aB = lerpArr([-48, -92], [20, 110], k);
            lF = lerpArr([52, -6], [22, 8], k);
            lB = lerpArr([-42, -16], [-22, -8], k);
          }
        } else if (p.thType === 'suplex') {
          if (u < 0.35) {
            const k = u / 0.35;
            hh = 36 - 4 * k; ln = 8 * (1 - k) - 6 * k;
            aF = [75 - 25 * k, 95 - 35 * k]; aB = [65 - 25 * k, 90 - 35 * k];
            lF = [42, 10]; lB = [-34, -15];
          } else {
            const k = Math.min(1, (u - 0.35) / 0.45);
            hh = 30; ln = -22 * k; eo = 12 * k;
            tilt = -1.25 * k;
            aF = [50 - 30 * k, 60 - 30 * k]; aB = [40 - 30 * k, 50 - 30 * k];
            lF = [55 * k, -10]; lB = [-45 * k, -25];
          }
        } else if (p.thType === 'drain') {
          const k = dsin(Math.min(1, u * 1.3) * Math.PI * .5);
          hh = 38; ln = -6 * k;
          aF = [85 + 35 * k, 95 + 30 * k]; aB = [-40 * k, 120];
          lF = [34, 8]; lB = [-30, -10]; extF = 12 * k;
        } else {
          if (u < 0.45) {
            const k = u / 0.45;
            hh = 36 - 8 * k; ln = -6 + 12 * k;
            aF = [80 + 65 * k, 95 + 55 * k]; aB = [70 + 65 * k, 90 + 55 * k];
            lF = [46, -12]; lB = [-36, -25];
          } else {
            const k = Math.min(1, (u - 0.45) / 0.35);
            hh = 28; ln = 6 + 16 * k; eo = 8 * k;
            aF = [145 - 95 * k, 150 - 80 * k]; aB = [135 - 95 * k, 145 - 80 * k];
            lF = [58, -22]; lB = [-44, -35]; extF = 14 * k;
          }
        }
      }

      if (s === 'thDef') {
        const u = Math.min(1, p.fr / Math.max(1, p.thDur));
        if (p.thType === 'wallAa') {
          const fr = p.fr || 0;
          if (fr < 19) {
            // アッパー直後〜吹き飛ばし前：空中で大きく仰け反ってロックされる
            pivY = 44;
            tilt = -0.58 - dsin(fr * 0.7) * 0.08;
            hh = 34; ln = -14;
            aF = [142, 165]; aB = [122, 152]; lF = [42, 8]; lB = [-34, 18];
          } else if (fr <= 32) {
            // 砲撃ブローで吹き飛び中：高速きりもみ回転
            pivY = HB.spinCenterY;
            tilt = -(fr - 18) * 0.62;
            hh = 28; ln = -6;
            aF = [135, 160]; aB = [120, 150]; lF = [58, 18]; lB = [-38, 28];
          } else {
            // 壁激突後：壁に張り付いてから落下するポーズ
            const bk = Math.min(1, (fr - 32) / 14);
            pivY = 40;
            tilt = lerpVal(-1.35, -1.52, bk);
            hh = 32; ln = -4;
            aF = [115, 145]; aB = [100, 130]; lF = [35, 10]; lB = [-20, 12];
          }
        } else if (p.thType === 'diveGrab') {
          const fr = p.fr || 0;
          if (fr <= 14) {
            pivY = 42; tilt = -0.6 - (fr / 14) * 0.7;
            hh = 34; ln = -8; aF = [140, 165]; aB = [125, 150]; lF = [50, 15]; lB = [-35, 20];
          } else if (fr <= 25) {
            pivY = 42; tilt = -1.3 - ((fr - 14) / 11) * 1.45;
            hh = 32; ln = -6; aF = [145, 165]; aB = [130, 155]; lF = [55, 22]; lB = [-40, 26];
          } else {
            pivY = 14; tilt = -1.52;
            hh = 32; ln = -4; aF = [25, 15]; aB = [-20, -10]; lF = [18, 6]; lB = [-12, -6];
          }
        } else if (p.thType === 'guillotine') {
          const fr = p.fr || 0;
          if (fr <= 66) {
            // 聖書タコ殴りを食らって激しくのけぞる
            const wob = dsin(fr * 1.45);
            hh = 32; ln = -10 + wob * 6; tilt = -0.22 + wob * 0.22;
            aF = [24, 48]; aB = [-16, 32];
            lF = [30, 8]; lB = [-26, -10];
          } else if (fr < 152) {
            // ギロチン首枷に拘束され、足をバタバタさせて必死にもがく！
            const kw = dsin(fr * 1.38) * 34;
            pivY = 22; tilt = 0.98 + dsin(fr * 1.65) * 0.07;
            hh = 21 + dsin(fr * 1.85) * 2.2; ln = 16;
            aF = [-40, -70]; aB = [-50, -80];
            lF = [76 + kw, -64 - kw * 0.5]; lB = [70 - kw, -74 + kw * 0.5];
          } else {
            // 断罪・首チョンパ直後の脱力崩れ落ち
            pivY = 16; tilt = 1.44;
            hh = 19; ln = 12;
            aF = [8, 4]; aB = [-8, -4];
            lF = [68, -76]; lB = [60, -82];
          }
        } else if (p.thType === 'breaker') {
          const fr = p.fr || 0;
          if (fr <= 12) {
            tilt = -0.24; hh = 34; ln = -10;
            aF = [120, 145]; aB = [105, 132]; lF = [30, 10]; lB = [-26, -10];
          } else if (fr <= 28) {
            // 画面外へ吹き飛ぶ
            pivY = HB.spinCenterY; tilt = -(fr - 12) * 0.48;
            hh = 30; ln = -6; aF = [140, 165]; aB = [120, 150]; lF = [54, 16]; lB = [-34, 22];
          } else if (fr <= 79) {
            // 別画面で「あれ？どこ行った？」と左右にキョロキョロ見回す
            const sway = dsin(fr * 0.36);
            hh = 36; ln = sway * 4; tilt = sway * 0.07;
            aF = [36, 128]; aB = [-18, 114];
            lF = [24, 8]; lB = [-24, -8];
          } else if (fr <= 98) {
            // 後ろから顔面を殴られ、壁へ真っ直ぐ激突！
            pivY = 40; tilt = 0.78;
            hh = 32; ln = 14;
            aF = [-58, -22]; aB = [-68, -32]; lF = [-24, -40]; lB = [-44, -56];
          } else if (fr <= 124) {
            // 壁に張り付いてからズルズルと膝から崩れ落ちる
            const ck = (fr - 98) / 26;
            pivY = 24; tilt = lerpVal(0.42, 0.96, ck);
            hh = lerpVal(33, 19, ck); ln = lerpVal(8, 15, ck);
            aF = [14, 6]; aB = [6, 2];
            lF = [lerpVal(30, 78, ck), lerpVal(8, -68, ck)];
            lB = [lerpVal(-20, 62, ck), lerpVal(-10, -78, ck)];
          } else if (fr <= 134) {
            // 背後から抱え上げられる
            hh = 32; ln = -6; tilt = -0.25;
            aF = [125, 148]; aB = [112, 138]; lF = [36, 12]; lB = [-28, -8];
          } else if (fr <= 162) {
            // スープレックスで真っ逆さまに脳天から落下！
            const k = (fr - 134) / 28;
            pivY = 40; tilt = -0.25 - k * 2.55;
            hh = 32; ln = -8;
            aF = [142, 162]; aB = [130, 152]; lF = [52, 20]; lB = [-38, -10];
          } else {
            pivY = 14; tilt = -1.52;
            hh = 30; ln = -4; aF = [24, 12]; aB = [-18, -8]; lF = [18, 6]; lB = [-12, -6];
          }
        } else if (p.thType === 'shun') {
          const fr = p.fr || 0;
          if (fr <= 140) {
            tilt = -0.18 + dsin(fr * 1.85) * 0.26;
            hh = 34; ln = -10;
            aF = [120, 148]; aB = [100, 134]; lF = [32, 10]; lB = [-28, -10];
          } else {
            // 瞬獄殺決着：足元にうつ伏せで大の字に沈む
            pivY = 10; tilt = -1.55;
            hh = 34; ln = -2;
            aF = [18, 8]; aB = [-16, -8]; lF = [12, 4]; lB = [-8, -4];
          }
        } else if (p.thType === 'tempest') {
          const fr = p.fr || 0;
          if (fr <= 36) {
            // フリッカーで首を締め上げられ、喉元を掴んで苦しむ
            tilt = -0.15 + dsin(fr * 1.6) * 0.08;
            hh = 37; ln = -6;
            aF = [48, 164]; aB = [36, 158];
            lF = [24, 18]; lB = [-18, 14];
          } else if (fr <= 134) {
            // 地面を高速で引きずり回される！
            const fl = dsin(fr * 1.55) * 14;
            pivY = 14; tilt = -1.42 + dsin(fr * 1.8) * 0.07;
            hh = 34; ln = -4;
            aF = [146, 166]; aB = [132, 154];
            lF = [20 + fl, 6]; lB = [-14 - fl, -4];
          } else if (fr <= 160) {
            // 豪快に空へ投げ飛ばされきりもみ落下
            pivY = HB.spinCenterY; tilt = -(fr - 134) * 0.58;
            hh = 30; ln = -6; aF = [138, 162]; aB = [122, 150]; lF = [56, 16]; lB = [-36, 24];
          } else {
            pivY = 12; tilt = -1.52;
            hh = 31; ln = -4; aF = [22, 12]; aB = [-18, -8]; lF = [16, 6]; lB = [-10, -4];
          }
        } else if (p.thType === 'suplex') {
          tilt = Math.min(1, u / 0.75) * 2.5;
          hh = 34; ln = -8;
          aF = [140, 160]; aB = [130, 150]; lF = [50, 20]; lB = [-40, -10];
        } else if (p.thType === 'drain') {
          tilt = -0.35; hh = 35; ln = -12;
          aF = [-35, 45]; aB = [-45, 35]; lF = [35, -25]; lB = [-35, -35];
        } else {
          tilt = -Math.min(1, u / 0.78) * 2.35;
          hh = 34; ln = 6;
          aF = [135, 155]; aB = [125, 145]; lF = [45, 15]; lB = [-35, -15];
        }
      }

      if (s === 'atk' && !(m && m.th && p.hit)) {
        const k = pfr, t0 = m.s, t1 = m.s + (m.a || 0);   // ※持続aが無い技(ダッシュステップ等)でもNaNにならないように
        isWindup = k < t0;
        wup = isWindup ? dsin((k / Math.max(1, t0)) * Math.PI * .5) : 0;
        const e = isWindup ? 0 : k < t1 ? 1 : Math.max(0, 1 - (k - t1) / Math.max(1, (m.t || 90) - t1));
        const q = Math.max(0, e);
        const reachPx = Math.max(0, (m.r || 1) * CW * 0.48) * q;

        const mSrc = getMoveSrcCid(p, m);
        if (m.neoEvo) {
          // ★ミメシス・クローヴ（ネオ・サピエンス）SA3「完全進化」：両腕を天と左右へ解き放ち全遺伝情報を覚醒！
          const ek = Math.min(1, k / Math.max(1, m.t * 0.45));
          hh = 36 + 4 * ek; ln = -8 * ek; tilt = -0.12 * ek;
          aF = lerpArr([40, 120], [142, 162], ek);
          aB = lerpArr([20, 110], [-128, -148], ek);
          lF = [34, 8]; lB = [-34, -12];
        } else if (p.cid === 0 && m.k === 'SUP') {
          // ★ニコラスSA3：天へキャノン腕を高く掲げてエネルギーを凝縮（スローモーション中）→ 砲撃発射！
          if (isWindup) {
            const chargeK = Math.min(1, k / Math.max(1, t0 * 0.72));
            hh = 36; ln = -9 * chargeK; tilt = -0.14 * chargeK;
            aF = lerpArr([40, 120], [175, 180], chargeK);
            aB = lerpArr([20, 110], [-42, 106], chargeK);
            lF = [36, 8]; lB = [-38, -16];
          } else {
            hh = 34; ln = 12 * q; tilt = 0.08 * q;
            aF = [90 * q + 40 * (1 - q), 90 * q + 120 * (1 - q)];
            aB = [-46 * q + 20 * (1 - q), 112];
            lF = [48, 4]; lB = [-44, -18];
            extF = 10 * q;
          }
        } else if (p.cid === 2 && m.k === 'SUP') {
          // ★ノクスSA3：胸〜顔前で両手を合わせて禁断の印を結ぶ！
          const wob = dsin(FR * 0.55) * 2;
          hh = 37; ln = -2;
          aF = [58, 156 + wob];
          aB = [54, 152 - wob];
          lF = [26, 8]; lB = [-26, -8];
        } else if (m.k === 'JP') {
          hh = 38;
          if (isWindup) {
            lF = [55, -10]; lB = [-30, 30];
            aF = [-65 * wup, 135]; aB = [140, 160]; ln = -10 * wup;
          } else {
            lF = [50, 0]; lB = [-20, 25];
            aF = [42 + 24 * q, 62 + 22 * q]; aB = [140, 160]; ln = 8 * q; extF = reachPx * 0.7;
          }
        } else if (m.k === 'JDK') {
          hh = 36;
          if (isWindup) {
            lF = [85 * wup, -10]; lB = [-40, -70]; aF = [135, 160]; aB = [-40, 20]; ln = -8 * wup;
          } else {
            lF = [52 * q, 48 * q]; lB = [-65 * q, -95 * q];
            aF = [-35 * q, -10 * q]; aB = [130 * q, 155 * q]; ln = -12 * q; extK = 22 * q;
          }
        } else if (m.spinKick) {
          hh = 38 - 8 * q;
          const spAng = dsin(pfr * 1.15) * (isWindup ? 0.25 * wup : q);
          ln = spAng * 5;
          lF = [76 * spAng + 22 * (1 - q), 70 * spAng + 8 * (1 - q)];
          lB = [-76 * spAng - 22 * (1 - q), -70 * spAng - 8 * (1 - q)];
          aF = [40, 130]; aB = [-40 * q + 20 * (1 - q), -130 * q + 110 * (1 - q)];
          extK = reachPx * 0.85 * Math.abs(spAng);
          extB = reachPx * 0.75 * Math.abs(spAng);
        } else if (m.toggleDash) {
          const dw = dsin(FR * 0.65) * (p.w || 1);
          hh = 33; ln = (p.w < 0) ? -14 : 16;
          lF = [dw * 56 + 14, dw * 56 - 24];
          lB = [-dw * 56 - 14, -dw * 56 - 24];
          aF = [(p.w < 0 ? 20 : -35) - dw * 35, 115];
          aB = [(p.w < 0 ? 45 : -15) + dw * 35, 110];
        } else if (m.highDive) {
          const hold = m.diveHold || 12;
          if (k <= hold) {
            // ★プレス・コマ投げ完全共通モーション（高く丸まって跳躍＋頂点タメで相手を惑わせる）
            const u = Math.min(1, k / Math.max(1, m.diveRise || 10));
            pivY = 44; tilt = -0.35 + 0.85 * u;
            hh = 30; ln = 6;
            aF = [55, 138]; aB = [35, 128];
            lF = [84, -36]; lB = [-28, -78];
          } else if (m.th) {
            // 急降下分岐：コマ投げ（両腕を大きく広げて相手を掴みにかかる）
            const u = Math.min(1, (k - hold) / Math.max(1, m.s - hold));
            const rec = k > t1 ? Math.min(1, (k - t1) / Math.max(1, m.t - t1)) : 0;
            pivY = 44; tilt = lerpVal(0.55 * u, 0, rec);
            hh = lerpVal(32, 38, rec); ln = lerpVal(14, 0, rec);
            aF = lerpArr([88, 108], [40, 120], rec);
            aB = lerpArr([74, 102], [20, 110], rec);
            lF = lerpArr([54, -22], [22, 8], rec);
            lB = lerpArr([-42, -62], [-22, -8], rec);
            extF = 10 * (1 - rec);
          } else {
            // 急降下分岐：ダイビングプレス（体を浴びせる鋭い打撃急降下）
            const landFr = Math.max(m.s, hold + 4);
            const u = Math.min(1, (k - hold) / Math.max(1, landFr - hold));
            const rec = k > t1 ? Math.min(1, (k - t1) / Math.max(1, m.t - t1)) : 0;
            pivY = 44; tilt = lerpVal(0.95 * Math.max(u, q), 0, rec);
            hh = lerpVal(34, 38, rec); ln = lerpVal(16, 0, rec);
            aF = lerpArr([95, 120], [40, 120], rec);
            aB = lerpArr([-52, -92], [20, 110], rec);
            lF = lerpArr([62, -26], [22, 8], rec);
            lB = lerpArr([-58, -86], [-22, -8], rec);
            extF = 8 * (1 - rec);
          }
        } else if (m.parry) {
          const actP = k >= m.parryStart && k <= m.parryEnd;
          if (k < m.parryStart) {
            hh = 35; ln = -4;
            aF = [55, 140]; aB = [15, 130];
            lF = [32, 6]; lB = [-30, -12];
          } else if (actP) {
            // 当て身受付中（重心を落とした受け構え）
            hh = 32; ln = -8;
            aF = [68, 152]; aB = [12, 142];
            lF = [40, 4]; lB = [-38, -16];
          } else {
            // ★当て身空振り後の分かりやすい後隙モーション（大きく前へつんのめり無防備によろめく）
            const recFr = k - m.parryEnd;
            const recTot = Math.max(1, (m.t || 72) - m.parryEnd);
            const recU = Math.min(1, recFr / recTot);
            if (recU < 0.16) {
              const u1 = recU / 0.16;
              pivY = 38; tilt = lerpVal(0, 0.36, u1);
              hh = lerpVal(32, 25, u1); ln = lerpVal(-8, 18, u1);
              aF = lerpArr([68, 152], [-60, -22], u1);
              aB = lerpArr([12, 142], [-76, -38], u1);
              lF = lerpArr([40, 4], [64, -16], u1);
              lB = lerpArr([-38, -16], [-52, -48], u1);
            } else if (recU < 0.84) {
              const wob = dsin(recFr * 0.34);
              pivY = 38; tilt = 0.34 + wob * 0.07;
              hh = 24 + wob * 1.6; ln = 18 + wob * 2.5;
              aF = [-58 + wob * 9, -20 + wob * 11];
              aB = [-74 - wob * 9, -36 - wob * 11];
              lF = [64, -18]; lB = [-50, -52];
            } else {
              const u3 = (recU - 0.84) / 0.16;
              pivY = 40; tilt = lerpVal(0.34, 0, u3);
              hh = lerpVal(24, 38, u3); ln = lerpVal(18, 0, u3);
              aF = lerpArr([-58, -20], [40, 120], u3);
              aB = lerpArr([-74, -36], [20, 110], u3);
              lF = lerpArr([64, -18], [22, 8], u3);
              lB = lerpArr([-50, -52], [-22, -8], u3);
            }
          }
        } else if (m.pray) {
          // ★聖斧シスター（メリル）：聖書を胸前に開いて祈りを捧げるヒーリングモーション
          const wob = dsin(pfr * 0.35) * 2.5;
          const pq = k < t0 ? wup : Math.max(0, 1 - (k - t0) / Math.max(1, (m.t || 56) - t0));
          hh = 38 - 3 * pq; ln = -3 * pq; tilt = -0.06 * pq;
          aB = [lerpVal(20, 74, pq), lerpVal(110, 142 + wob, pq)];
          aF = m.revWave
            ? [lerpVal(40, 135, q), lerpVal(120, 160, q)]
            : [lerpVal(40, -28, pq), lerpVal(120, 48, pq)];
          lF = [24, 8]; lB = [-24, -8];
        } else if (mSrc === 5 && m.bibleAtk && !m.air) {
          // ★聖斧シスター（メリル）：左手(aB)の分厚い金属装丁『聖書』の角で素早く殴りつける！右手(aF)の大斧は後方に保持
          if (m.h === 'm') {
            if (isWindup) {
              hh = 37; ln = -10 * wup;
              aB = [lerpVal(58, -135, wup), lerpVal(128, -90, wup)];
              aF = [-32, 65];
              lF = [32, 10]; lB = [-30, -10];
            } else {
              hh = 34; ln = 11 * q;
              aB = [lerpVal(58, 96, q), lerpVal(128, 78, q)];
              aF = [-42, 55];
              lF = [44, 6]; lB = [-34, -12];
              extF = reachPx * 0.72;
            }
          } else {
            if (isWindup) {
              hh = p.cr ? 25 : 37; ln = -7 * wup;
              aB = [lerpVal(58, -35, wup), 135];
              aF = [-28, 72];
            } else {
              hh = p.cr ? 25 : 36; ln = 9 * q;
              aB = [lerpVal(58, 90, q), lerpVal(128, 90, q)];
              aF = [-38 * q - 15 * (1 - q), 68];
              extF = reachPx * 0.75;
            }
          }
        } else if (mSrc === 5 && m.axeAtk && !m.air && !m.up && !m.antiAir) {
          // ★聖斧シスター（メリル）：左手に聖書を抱えたまま、右手(aF)の片手だけで巨大聖斧を豪快に振るう！
          aB = [64, 134];
          if (m.axeUpper) {
            // ★タメSP「大審判・一閃」：飛び上がらずに突進しながら、低い構えから大斧を豪快に振り上げる！
            if (isWindup) {
              hh = 28; ln = -14 * wup; tilt = -0.14 * wup;
              aF = [lerpVal(40, -75, wup), lerpVal(120, 155, wup)];
              lF = [44, 6]; lB = [-40, -14];
            } else {
              hh = 36; ln = 16 * q; tilt = -0.15 * q;
              aF = [lerpVal(-75, 110, q), lerpVal(155, -135, q)];
              lF = [56 * q + 22 * (1 - q), 8];
              lB = [-46 * q - 22 * (1 - q), -18];
              extF = reachPx * 0.55;
            }
          } else if (m.axeSlam || m.gb || m.h === 'm') {
            if (isWindup) {
              hh = 38 - 4 * wup; ln = -15 * wup; tilt = -0.18 * wup;
              aF = [lerpVal(40, -152, wup), lerpVal(120, -162, wup)];
              lF = [38, 10]; lB = [-36, -14];
            } else {
              hh = 30; ln = 15 * q; tilt = 0.20 * q;
              aF = [lerpVal(40, 62, q), lerpVal(120, 38, q)];
              lF = [54 * q + 22 * (1 - q), -4 * q + 8 * (1 - q)];
              lB = [-44 * q - 22 * (1 - q), -20 * q - 8 * (1 - q)];
              extF = reachPx * 0.52;
            }
          } else if (m.axeLow || m.h === 'l') {
            if (isWindup) {
              hh = 26; ln = -14 * wup;
              aF = [lerpVal(40, -110, wup), lerpVal(120, -65, wup)];
              lF = [58, -4]; lB = [-38, -48];
            } else {
              hh = 22; ln = 14 * q; tilt = 0.16 * q;
              aF = [lerpVal(40, 56, q), lerpVal(120, 28, q)];
              lF = [68, -6]; lB = [-44, -54];
              extF = reachPx * 0.55;
            }
          } else {
            if (isWindup) {
              hh = 36; ln = -16 * wup; tilt = -0.16 * wup;
              aF = [lerpVal(40, -128, wup), lerpVal(120, -138, wup)];
              lF = [38, 10]; lB = [-38, -14];
            } else {
              hh = 33; ln = 14 * q; tilt = 0.15 * q;
              aF = [lerpVal(40, 96, q), lerpVal(120, 88, q)];
              lF = [50 * q + 22 * (1 - q), 6];
              lB = [-44 * q - 22 * (1 - q), -16];
              extF = reachPx * 0.52;
            }
          }
        } else if (m.revWave) {
          hh = 36; ln = 4 * q;
          aF = [138 * q + 40 * (1 - q), 162 * q + 120 * (1 - q)];
          aB = [-125 * q + 20 * (1 - q), -148 * q + 110 * (1 - q)];
          lF = [40, 4]; lB = [-40, -10];
          extF = 24 * q; extB = 24 * q;
        } else if (m.flicker) {
          if (p.pullAnimT > 0) {
            // ★引き寄せ発動中：後ろ足重心で大きく上体を反らし、両腕を腰〜胸元までグイッと引き切る
            const pu = 1 - p.pullAnimT / Math.max(1, p.pullAnimMax);
            const pk = dsin(Math.min(1, pu * 1.15) * D_HPI);
            pivY = 40; tilt = -0.24 * pk;
            hh = 33; ln = lerpVal(10, -20, pk);
            aF = lerpArr([88, 90], [-72, 148], pk);
            aB = lerpArr([-20, 110], [-62, 132], pk);
            lF = [48, 4]; lB = [-44, -22];
            extF = 0;
          } else if (isWindup) {
            hh = 36; ln = -12 * wup;
            aF = [-48 * wup, 130]; aB = [35, 125];
            lF = [32, 8]; lB = [-34, -10];
          } else {
            // ★腕は伸ばさず通常長のまま鋭く突き出す（リーチはエフェクトで表現）
            hh = 36; ln = 10 * q;
            aF = [88 * q + 40 * (1 - q), 92 * q + 120 * (1 - q)];
            aB = [-38 * q + 20 * (1 - q), 115];
            lF = [42, 6]; lB = [-36, -12];
            extF = 3 * q;
          }
        } else if (m.doubleKnee) {
          // ★疾風キャラ・ダブルニー：前方宙返り（前宙）しながら2段スイッチ膝蹴りを叩き込む
          const h2s = m.hit2 ? m.hit2.s : 18, h2e = h2s + (m.hit2 ? m.hit2.a : 4);
          const flipStart = Math.max(2, t0 - 4);
          const flipEnd = h2e + 5;
          if (k < flipStart) {
            // 踏み切りタメ（低く沈み込んで跳躍準備）
            const wu = k / Math.max(1, flipStart);
            pivY = 40; tilt = 0.28 * wu;
            hh = 38 - 10 * wu; ln = 10 * wu;
            lF = [46 * wu, -42 * wu]; lB = [-38, -26];
            aF = [-46 * wu, 88]; aB = [-32 * wu, 80];
          } else if (k <= flipEnd) {
            // 前宙360度回転（+tilt が前方回転）
            const u = (k - flipStart) / Math.max(1, flipEnd - flipStart);
            pivY = 44;
            tilt = 0.28 + (D_2PI - 0.28) * u;
            hh = 32; ln = 6;
            aF = [-44, 78]; aB = [-28, 86];
            if (k < t0) {
              // 踏み切り直後のコンパクトな前宙タック
              lF = [92, -34]; lB = [68, -48];
            } else if (k < h2s - 1) {
              // 1段目：前脚の膝を鋭く突き出し
              lF = [122, 12]; lB = [-22, -94];
              extK = 10;
            } else if (k <= h2e + 2) {
              // 2段目：後ろ脚の膝へスイッチして叩き込み
              lF = [-24, -96]; lB = [126, 16];
              extB = 12;
            } else {
              // 着地に向けて足を開く
              lF = [52, -16]; lB = [-34, -26];
            }
          } else {
            // 1回転完了後の着地クッション〜立ち復帰
            const rk = Math.min(1, (k - flipEnd) / Math.max(1, m.t - flipEnd));
            pivY = 42; tilt = 0;
            hh = lerpVal(28, 38, rk); ln = lerpVal(8, 0, rk);
            lF = lerpArr([48, -14], [22, 8], rk);
            lB = lerpArr([-36, -24], [-22, -8], rk);
            aF = lerpArr([-24, 72], [40, 120], rk);
            aB = lerpArr([-16, 68], [20, 110], rk);
          }
        } else if (m.spinDoubleKick) {
          // 回転しながら前進して2連廻し蹴り（NK）
          const h2s = m.hit2 ? m.hit2.s : 16, h2e = h2s + (m.hit2 ? m.hit2.a : 3);
          if (k < t0) {
            ln = -10 * wup; lF = [-45 * wup, -95 * wup]; lB = [-20, -10];
            aF = [85, 135]; aB = [-45, 70];
          } else if (k < h2s - 3) {
            // 1発目の回転廻し蹴り
            const q1 = k < t1 ? 1 : Math.max(0.25, 1 - (k - t1) / Math.max(1, (h2s - 3) - t1));
            const tw = dsin((k - t0) * 0.85);
            ln = -9 * q1;
            lF = [92 * q1, 98 * q1];
            lB = [-34 * q1, -18];
            aF = [-45 * tw, 95]; aB = [60 * tw, 130];
            extK = reachPx * 0.9 * q1;
          } else if (k < h2s) {
            // 2発目への回転タメ
            const w2 = (k - (h2s - 3)) / 3;
            ln = 6 * w2;
            lF = [-55 * w2, -105 * w2];
            lB = [32, 12];
            aF = [-60, 80]; aB = [80, 135];
          } else {
            // 2発目の回転廻し蹴り（より大きく振り抜く）
            const q2 = k < h2e ? 1 : Math.max(0, 1 - (k - h2e) / Math.max(1, m.t - h2e));
            ln = -12 * q2;
            lF = [104 * q2, 112 * q2];
            lB = [-42 * q2, -22 * q2];
            aF = [-70 * q2, 60]; aB = [90 * q2, 145];
            extK = ((m.hit2 ? m.hit2.r : m.r) * CW * 0.5) * q2;
          }
        } else if (m.highAntiAirKick) {
          // 足を大きく上へ蹴り上げる対空技（BK）
          if (isWindup) {
            hh = 38 - 6 * wup; ln = -10 * wup;
            lF = [-35 * wup, -85 * wup]; lB = [-16, -6];
            aF = [40, 115]; aB = [-30, 75];
          } else {
            hh = 36; ln = -14 * q;
            lF = [148 * q, 162 * q];
            lB = [-14, -8];
            aF = [-35 * q, 65]; aB = [70 * q, 135];
            extK = 24 * q;
          }
        } else if (m.doublePunch) {
          // 最大コンボ用2連正拳突き（BP・金剛灼火イメージ）
          const h2s = m.hit2 ? m.hit2.s : 24, h2e = h2s + (m.hit2 ? m.hit2.a : 4);
          if (k < t0) {
            // 1発目の深い構え（腰を落とし拳を引く）
            hh = 38 - 5 * wup; ln = -15 * wup;
            lF = [38, 12]; lB = [-38, -14];
            aF = [-72 * wup, 145]; aB = [65, 135];
          } else if (k < h2s - 4) {
            // 1発目の正拳突き（前腕を真っ直ぐ突き抜く）
            const q1 = k < t1 ? 1 : Math.max(0.2, 1 - (k - t1) / Math.max(1, (h2s - 4) - t1));
            hh = 34; ln = 10 * q1;
            lF = [46, 8]; lB = [-42, -16];
            aF = [88 * q1, 90 * q1];
            aB = [-55 * q1, 135];
            extF = reachPx * 0.9 * q1;
          } else if (k < h2s) {
            // 2発目の引き＆踏み込み
            const w2 = (k - (h2s - 4)) / 4;
            hh = 32; ln = -8 * w2;
            lF = [48, 6]; lB = [-46, -18];
            aF = [-68 * w2, 145]; aB = [72, 135];
          } else {
            // 2発目の渾身の正拳突き
            const q2 = k < h2e ? 1 : Math.max(0, 1 - (k - h2e) / Math.max(1, m.t - h2e));
            hh = 33; ln = 14 * q2;
            lF = [54 * q2 + 22 * (1 - q2), 6]; lB = [-48 * q2 - 22 * (1 - q2), -18];
            aF = [90 * q2 + 40 * (1 - q2), 90 * q2 + 120 * (1 - q2)];
            aB = [-65 * q2 + 20 * (1 - q2), 140];
            extF = ((m.hit2 ? m.hit2.r : m.r) * CW * 0.55) * q2;
          }
        } else if (m.k === 'JK') {
          hh = 38;
          if (isWindup) {
            lF = [-40 * wup, -95 * wup]; lB = [35 * wup, 85 * wup];
            aF = [130, 155]; aB = [-120, -145]; ln = 8 * wup;
          } else {
            lF = [72 * q, 76 * q]; lB = [-70 * q, -64 * q];
            aF = [145, 160]; aB = [-135, -150]; ln = -6 * q; extK = reachPx * 0.8; extB = (m.backR || 0) * CW * 0.45 * q;
          }
        } else if (m.up) {
          if (isWindup) {
            hh = 38 - 17 * wup; ln = 8 * wup; eo = 4 * wup;
            lF = [68, -20]; lB = [-45, -75];
            aF = [-35 * wup, 75]; aB = [-50 * wup, 65];
          } else if (mSrc === 1) {
            hh = 36; ln = -16 * q; eo = -10 * q;
            lF = [155 * q, 165 * q]; lB = [-35 * q, -15 * q];
            aF = [-40 * q, 20 * q]; aB = [-60 * q, 10 * q];
            extK = 24 * q;
          } else {
            hh = 38; ln = -4 * q; eo = -14 * q;
            aF = [30 + 148 * q, 40 + 142 * q]; aB = [-30 * q, 20 * q];
            lF = [65 * q, -25 * q]; lB = [-20 * q, 10 * q];
            extF = 20 * q;
          }
        } else if (m.gb) {
          if (isWindup) {
            ln = -18 * wup; lF = [34, 10]; lB = [-34, -10];
            aF = [-135 * wup, -55 * wup]; aB = [40, 120];
          } else {
            aF = [-30 + 120 * q, 20 + 70 * q]; ln = 12 * q; extF = reachPx * 0.85;
          }
        } else if (m.rev) {
          if (isWindup) {
            hh = 32; aF = [35, 165]; aB = [25, 160];
          } else {
            aF = [150 * q, 170 * q]; aB = [-120 * q, -140 * q]; extF = 24 * q; extB = 24 * q;
          }
        } else if (m.th) {
          if (isWindup) {
            hh = 38 - 7 * wup; ln = -8 * wup;
            aF = [-45 * wup, 45]; aB = [-55 * wup, 35];
          } else {
            aF = [78 * q, 102 * q]; aB = [68 * q, 102 * q]; ln = 10 * q; extF = 20 * q;
          }
        } else if (m.h === 'm') {
          if (isWindup) {
            ln = -12 * wup; lF = [30, 10]; lB = [-30, -10];
            if (m.k.includes('K')) {
              lF = [-85 * wup, -115 * wup]; aF = [50, 120]; aB = [-20, 90];
            } else {
              aF = [-145 * wup, -95 * wup]; aB = [30, 110];
            }
          } else {
            ln = 9 * q;
            if (m.k.includes('K')) {
              lF = [86 * q, 75 * q]; lB = [-22, -8]; extK = reachPx * 0.85;
            } else {
              aF = [95 * q, 82 * q]; aB = [20, 110]; extF = reachPx * 0.85;
            }
          }
        } else if (m.lowSlide) {
          if (isWindup) {
            hh = 38 - 20 * wup; ln = -12 * wup;
            lF = [55 * wup, 15 * wup]; lB = [-45 * wup, -80 * wup];
            aF = [-35, 85]; aB = [-45, 75];
          } else {
            hh = 15; ln = -18 * q; pivY = 14; tilt = -0.32 * q;
            lF = [88 * q, 92 * q]; lB = [-58 * q, -86 * q];
            aF = [-40 * q, 45 * q]; aB = [-55 * q, 35 * q];
            extK = reachPx * 0.95;
          }
        } else if (m.lowWindup) {
          if (isWindup) {
            hh = 38 - 22 * wup; ln = -16 * wup;
            lF = [82 * wup, -12 * wup]; lB = [-45 * wup, -78 * wup];
            aF = [-105 * wup, 135]; aB = [-65 * wup, 115];
          } else {
            hh = 26; ln = 16 * q;
            lF = [68 * q, 10 * q]; lB = [-42 * q, -35 * q];
            aF = [88 * q, 86 * q]; aB = [-30 * q, 95 * q];
            extF = reachPx * 0.9;
          }
        } else if (m.h === 'l') {
          if (isWindup) {
            hh = 38 - 16 * wup; ln = -14 * wup;
            lF = [-45 * wup, -85 * wup]; lB = [-35, -70];
            aF = [25, 95]; aB = [-35, 65];
          } else {
            hh = 24; lF = [86 * q, 92 * q]; lB = [-35, -65]; ln = 8 * q; extK = reachPx * 0.9;
          }
        } else if (m.k.includes('K')) {
          const isHighKick = (m.k === 'NK' && mSrc === 1);
          if (isWindup) {
            ln = -13 * wup; lF = [-42 * wup, -100 * wup]; lB = [-22, -8];
            aF = [65, 135]; aB = [-35, 75];
          } else {
            lF = isHighKick ? [112 * q, 122 * q] : [84 * q, 90 * q];
            ln = (isHighKick ? -11 : -7) * q;
            if (!p.cr) lB = [-20, -10];
            extK = reachPx * 0.9;
          }
        } else if (m.antiAir) {
          // 対空パンチ：発生前は腕を下へ引き、発生と同時に前上方へ振り上げる（aF=[上腕角, 前腕角] 0=下 90=前 180=上）
          if (isWindup) {
            ln = -9 * wup; lF = [32, 12]; lB = [-32, -12];
            aF = [-30 * wup, 25]; aB = [55, 130];
          } else {
            aF = [-30 + 180 * q, 25 + 140 * q]; aB = [55, 130]; ln = 5 * q; extF = reachPx * 0.6;
          }
        } else if (m.k.includes('P') || m.k.startsWith('TC') || m.k === 'NPM') {
          const heavy = (m.k === 'NP' || m.k === 'NPM' || m.k === 'BP');
          if (isWindup) {
            ln = (heavy ? -15 : -11) * wup;
            lF = [32, 12]; lB = [-32, -12];
            aF = [(heavy ? -75 : -50) * wup, 142];
            aB = [55, 130];
          } else {
            aF = [30 + 60 * q, 150 - 62 * q]; ln = 7 * q; extF = reachPx * 0.85;
          }
        } else if (m.fb) {
          // 各種飛び道具：発生前に分かりやすい溜め／振りかぶりモーションを付け、発射で一気に振り抜く
          const fbD = FBS[m.fb];
          const fq = Math.min(1, q * 1.5);
          if (fbD && fbD.boom) {
            // ブーメラン系：上体を反らして利き腕を頭上後方へ大きく振りかぶり → 水平に振り抜く
            if (isWindup) {
              hh = 38 - 6 * wup; ln = -15 * wup; tilt = -0.22 * wup;
              aF = [lerpVal(40, -142, wup), lerpVal(120, -162, wup)];
              aB = [lerpVal(20, 72, wup), lerpVal(110, 95, wup)];
              lF = [lerpVal(22, 48, wup), lerpVal(8, 12, wup)];
              lB = [lerpVal(-22, -40, wup), lerpVal(-8, -22, wup)];
            } else {
              hh = 35; ln = 14 * fq; tilt = 0.18 * fq;
              aF = [lerpVal(40, 102, fq), lerpVal(120, 94, fq)];
              aB = [lerpVal(20, -52, fq), lerpVal(110, -25, fq)];
              lF = [lerpVal(22, 44, fq), 8];
              lB = [lerpVal(-22, -38, fq), lerpVal(-8, -18, fq)];
              extF = 16 * fq;
            }
          } else if (fbD && fbD.vy > 0) {
            // 空中かめはめ波（エア・シューター、空裂波）：空中で腰の横に両掌を構えて気を溜め → 斜め下へ両手首を揃えて撃ち放つ
            hh = 37;
            if (isWindup) {
              ln = -13 * wup; tilt = -0.20 * wup;
              aF = [lerpVal(150, -90, wup), lerpVal(160, 54, wup)];
              aB = [lerpVal(120, -52, wup), lerpVal(150, 64, wup)];
              lF = [lerpVal(45, 72, wup), lerpVal(-5, -26, wup)];
              lB = [lerpVal(-25, -38, wup), lerpVal(20, -58, wup)];
            } else {
              ln = 13 * fq; tilt = 0.24 * fq;
              aF = [lerpVal(140, 54, fq), lerpVal(155, 42, fq)];
              aB = [lerpVal(120, 38, fq), lerpVal(145, 52, fq)];
              lF = [lerpVal(45, -18, fq), lerpVal(-5, -38, fq)];
              lB = [lerpVal(-25, -52, fq), lerpVal(20, -46, fq)];
              extF = 8 * fq;
            }
          } else {
            // 地上かめはめ波（地上弾・EX弾・メガキャノン・焔波・業炎波・ギガブラスター）：
            // 発生前は腰を深く落として後ろ腰の横で上下の両掌を向かい合わせて気を溜め、発射で踏み込み両手首を合わせて正面へ突き出す！
            const isSup = !!(fbD && fbD.beam);
            if (isWindup) {
              hh = 38 - (isSup ? 13 : 11) * wup;
              ln = (isSup ? -16 : -13) * wup;
              tilt = (isSup ? -0.19 : -0.15) * wup;
              aF = [lerpVal(40, -90, wup), lerpVal(120, 56, wup)];
              aB = [lerpVal(20, -52, wup), lerpVal(110, 64, wup)];
              lF = [lerpVal(22, 62, wup), lerpVal(8, -6, wup)];
              lB = [lerpVal(-22, -52, wup), lerpVal(-8, -32, wup)];
            } else {
              hh = 29;
              ln = (isSup ? 17 : 15) * fq;
              tilt = (isSup ? 0.18 : 0.15) * fq;
              aF = [lerpVal(40, 98, fq), lerpVal(120, 86, fq)];
              aB = [lerpVal(20, 80, fq), lerpVal(110, 96, fq)];
              lF = [lerpVal(22, 62, fq), lerpVal(8, -4, fq)];
              lB = [lerpVal(-22, -54, fq), lerpVal(-8, -22, fq)];
              extF = (isSup ? 10 : 7) * fq;
            }
          }
        } else if (m.stockAdd || m.stockMax) {
          // ブーメランストック補充：背後へ手を回してエネルギーを引き出すモーション
          if (isWindup) {
            hh = 38 - 6 * wup; ln = -11 * wup; tilt = -0.14 * wup;
            aF = [lerpVal(40, -82, wup), lerpVal(120, -135, wup)];
            aB = [lerpVal(20, -62, wup), lerpVal(110, -110, wup)];
            lF = [34, 8]; lB = [-34, -14];
          } else {
            hh = 36; ln = 6 * q; tilt = 0.08 * q;
            aF = [lerpVal(40, 145, q), lerpVal(120, 165, q)];
            aB = [lerpVal(20, -35, q), lerpVal(110, 25, q)];
          }
        } else {
          if (isWindup) {
            if (m.k === 'NS' && mSrc === 1) {
              hh = 38 - 14 * wup; ln = -15 * wup; lF = [36, 10]; lB = [-36, -10];
              aF = [-35, 115]; aB = [-45, 105];
            } else if (m.k === 'BS' || m.k === 'XB') {
              hh = 38 - 12 * wup; ln = 14 * wup; lF = [45, 0]; lB = [-40, -20];
            } else {
              ln = -11 * wup; lF = [30, 10]; lB = [-30, -10];
              aF = [-45 * wup, 105]; aB = [-55 * wup, 95];
            }
          } else {
            aF = [30 + 55 * q, 150 - 60 * q]; aB = [30 + 65 * q, 150 - 60 * q]; ln = 8 * q; extF = reachPx * 0.7;
          }
        }
      }

      const sx = ln, sy = -hh - 30 + eo, hy = -hh + eo;
      const armF = limbPts(sx, sy + 3, aF[0], 15 + extF * .45, aF[1], 15 + extF * .55);
      const armB = limbPts(sx, sy + 3, aB[0], 15, aB[1], 15);
      const legF = limbPts(0, hy, lF[0], 19 + extK * .45, lF[1], 19 + extK * .55);
      const legB = limbPts(0, hy, lB[0], 19 + extB * .45, lB[1], 19 + extB * .55);
      return {
        s, hh, ln, eo, aF, aB, lF, lB, extF, extK, extB, sx, sy, hy, isWindup, wup, tilt, pivY,
        hip: toWorld(p, 0, hy),
        shoulder: toWorld(p, sx, sy),
        head: toWorld(p, sx * 1.2 + 2, sy - 12),
        elbowF: toWorld(p, armF.j.x, armF.j.y),
        handF: toWorld(p, armF.e.x, armF.e.y),
        elbowB: toWorld(p, armB.j.x, armB.j.y),
        handB: toWorld(p, armB.e.x, armB.e.y),
        kneeF: toWorld(p, legF.j.x, legF.j.y),
        footF: toWorld(p, legF.e.x, legF.e.y),
        kneeB: toWorld(p, legB.j.x, legB.j.y),
        footB: toWorld(p, legB.e.x, legB.e.y)
      };
    }

    function segBox(a, b, pad, part) {
      return {
        x1: Math.min(a.x, b.x) - pad,
        y1: Math.min(a.y, b.y) - pad,
        x2: Math.max(a.x, b.x) + pad,
        y2: Math.max(a.y, b.y) + pad,
        part
      };
    }
    function ptBox(pt, rx, ry, part) {
      return { x1: pt.x - rx, y1: pt.y - ry, x2: pt.x + rx, y2: pt.y + ry, part };
    }
    function rectsOverlap(a, b) {
      return a.x1 <= b.x2 && a.x2 >= b.x1 && a.y1 <= b.y2 && a.y2 >= b.y1;
    }
    function circleRectOverlap(cx, cy, rad, b) {
      const nx = Math.max(b.x1, Math.min(cx, b.x2));
      const ny = Math.max(b.y1, Math.min(cy, b.y2));
      return dhyp(cx - nx, cy - ny) <= rad;
    }

    // やられ判定：「相手の攻撃が当たる体の箱」のリスト。数値は HB（上の【調整】当たり判定）で変更できる
    function getHurtboxes(p) {
      const y = G + p.y;
      if (p.s === 'spin') {   // きりもみ中：回転する体を覆う1つの箱（HB.spin*）
        const cy = y - HB.spinCenterY;
        return [{ x1: p.x - HB.spinHalfW, y1: cy - HB.spinHalfH, x2: p.x + HB.spinHalfW, y2: cy + HB.spinHalfH, part: 'body' }];
      }
      if (p.s === 'dn') {
        // ダウン中：起き上がり直前は体が立ち上がっていき、それ以前は地面に寝た低い箱
        const getupFrames = getupFramesOf(p);
        if (p.t <= getupFrames) {
          const u = Math.max(0, Math.min(1, 1 - (p.t / getupFrames)));
          const h = lerpVal(HB.getupHFrom, HB.getupHTo, u);
          return [
            { x1: p.x - HB.getupHalfW, y1: y - h, x2: p.x + HB.getupHalfW, y2: y - HB.getupBottom, part: 'body' }
          ];
        }
        return [
          { x1: p.x - p.f * HB.downHeadX - HB.downHeadHalfW, y1: y - HB.downHeadTop, x2: p.x - p.f * HB.downHeadX + HB.downHeadHalfW, y2: y - HB.downHeadBottom, part: 'head' },
          { x1: Math.min(p.x - p.f * HB.downBodyBack, p.x + p.f * HB.downBodyFront), y1: y - HB.downBodyTop, x2: Math.max(p.x - p.f * HB.downBodyBack, p.x + p.f * HB.downBodyFront), y2: y - HB.downBodyBottom, part: 'body' }
        ];
      }
      if (p.s === 'atk' && p.m) {
        // エナジーナックル発生前の低姿勢溜め：やられ判定を大きく下げる
        if (p.m.lowWindup && p.fr < p.m.s) {
          return [
            { x1: p.x - HB.windupHalfW, y1: y - HB.windupTop, x2: p.x + HB.windupHalfW, y2: y - 2, part: 'body' }
          ];
        }
        // スライディング（K派生・シャドウスライド）：地面から30pxの低姿勢やられ判定
        // （通常弾下端G-35・ブーメラン下端G-34はくぐり抜け、タメ弾下端G-30・タメブーメラン下端G-29は当たる）
       if (p.m.lowSlide) {
          const xFront = p.x + p.f * HB.slideFront, xBack = p.x - p.f * HB.slideBack;
          return appendWhiffLingerBoxes(p, [
            { x1: Math.min(xFront, xBack), y1: y - HB.slideTop, x2: Math.max(xFront, xBack), y2: y - 2, part: 'body' }
          ]);
        }
      }
      // 通常時：ポーズ(getPose)の関節位置を基準に、頭・胴・腕・脚の箱を作る
      const po = getPose(p);
      const boxes = [
        ptBox(po.head, HB.headW, HB.headH, 'head'),
        segBox(po.shoulder, po.hip, HB.torso, 'torso'),
        segBox(po.shoulder, po.handF, HB.armF, 'armF'),
        segBox(po.shoulder, po.handB, HB.armB, 'armB')
      ];
      // ジャンプ攻撃中（p.m.air）は下半身（脚）を無敵にする（単なるジャンプ中 p.s === 'air' はそのまま）
      if (!(p.s === 'atk' && p.m && p.m.air)) {
        boxes.push(
          segBox(po.hip, po.footF, HB.legF, 'legF'),
          segBox(po.hip, po.footB, HB.legB, 'legB')
        );
      }
      return appendWhiffLingerBoxes(p, boxes);
    }

    // 攻撃判定が終了した後、一定フレームだけ伸びたやられ判定を残す（差し返し用・肉弾キャラ(id:1)は除外）
    function appendWhiffLingerBoxes(p, boxes) {
      const effBodyCid = (p.cid === NEO_CID && p.neoCfg) ? p.neoCfg.body : p.cid;
      if (effBodyCid === 1 || effBodyCid === 5 || p.s !== 'atk' || !p.m) return boxes;
      const m = p.m;
      if (m.th || m.rev || m.air || m.up || m.d === undefined) return boxes;
      const hasHit2 = !!(m.hit2 && m.hit2.a > 0);
      const actEnd = hasHit2 ? (m.hit2.s + m.hit2.a) : (m.s + (m.a || 0));
      if (actEnd <= m.s || p.fr < actEnd) return boxes;
      const recFrames = Math.max(0, m.t - actEnd);
      const lingerDur = Math.min(HB.whiffLingerFrames, Math.max(0, Math.round(recFrames * HB.whiffLingerRatio)));
      if (lingerDur <= 0 || p.fr >= actEnd + lingerDur) return boxes;

      const lastM = hasHit2 ? Object.assign({}, m, m.hit2) : m;
      const actPo = getPose(p, actEnd - 1);
      const hBoxes = getHitboxes(p, lastM, actPo);
      for (const hb of hBoxes) {
        const xFrontOrig = p.f > 0 ? hb.x2 : hb.x1;
        const reachDx = (xFrontOrig - p.x) * p.f;
        if (reachDx <= CW * 0.5) continue;
        const xTip = p.x + p.f * Math.max(CW * 0.5, reachDx * HB.whiffLingerReachRatio);
        const xRoot = p.f > 0 ? Math.min(hb.x1, p.x) : Math.max(hb.x2, p.x);
        boxes.push({
          x1: Math.min(xRoot, xTip),
          y1: hb.y1,
          x2: Math.max(xRoot, xTip),
          y2: hb.y2,
          part: 'linger'
        });
      }
      return boxes;
    }

    function getPushbox(p) {
      const h = p.cr ? HB.pushCrouchH : HB.pushStandH;   // 押し合い判定の高さ（幅は CW）
      return { x1: p.x - CW / 2, y1: G + p.y - h, x2: p.x + CW / 2, y2: G + p.y };
    }

    const NORM_KEYS = new Set(['NP', 'NPM', 'FP', 'DP', 'BP', 'NK', 'FK', 'DK', 'BK']);

    // 攻撃判定：「技が当たる箱」のリスト。
    //   横の長さ = リーチ r（技データ）で決まる / 縦の位置 = 手足のポーズ(getPose) / 縦の太さ = HB の数値
    function getHitboxes(p, m, poOverride) {
      const po = poOverride || getPose(p), y = G + p.y;
      const xFront = p.x + p.f * (CW + m.r * CW + HB.reachBase);        // 技の先端（前側）
      const xBack = p.x - p.f * (CW / 2 + (m.backR || 0) * CW);        // 後ろ側（backR があれば伸びる）
      if (m.th) {   // 投げ判定
        const x0 = p.x - p.f * HB.throwBack, x1 = p.x + p.f * (CW * HB.throwFrontBase + m.r * CW * HB.throwFrontR);
        if (m.floatY || m.highDive) {
          return [{ x1: Math.min(x0, x1), y1: y - 76, x2: Math.max(x0, x1), y2: G - 6, kind: 'throw' }];
        }
        return [{ x1: Math.min(x0, x1), y1: y - HB.throwTop, x2: Math.max(x0, x1), y2: y - HB.throwBottom, kind: 'throw' }];
      }
      if (m.axeAtk && !m.th && !m.rev && !m.revWave) {  // 聖斧キャラ：斧の軌道に沿って攻撃判定を動かす（柄の部分にも小判定を付与）
        const actProg = Math.max(0, Math.min(1, (p.fr - m.s) / Math.max(1, (m.a || 1) - 1)));
        const x0 = po.handF.x - p.f * 6;
        const hx1 = po.handF.x - p.f * 20, hx2 = po.handF.x + p.f * 14;
        const handleBox = { x1: Math.min(hx1, hx2), y1: po.handF.y - 16, x2: Math.max(hx1, hx2), y2: po.handF.y + 16, kind: 'strike' };
        let mainBox;
        if (m.up || m.axeUpper) {
          // 下から上へ力強く振り上げる軌道
          const tipY = y - 14 - actProg * 92;
          mainBox = { x1: Math.min(x0, xFront), y1: tipY - 26, x2: Math.max(x0, xFront), y2: Math.min(y - 2, tipY + 26), kind: 'strike' };
        } else if (m.axeSlam) {
          // 上から下へ叩きつける軌道
          const tipY = y - 96 + actProg * 78;
          mainBox = { x1: Math.min(x0, xFront), y1: tipY - 24, x2: Math.max(x0, xFront), y2: Math.min(y - 2, tipY + 24), kind: 'strike' };
        } else if (m.axeLow) {
          mainBox = { x1: Math.min(x0, xFront), y1: y - 28, x2: Math.max(x0, xFront), y2: y + 4, kind: 'strike' };
        } else {
          // 横薙ぎ・柄突き・空中斧：手元(handF)の高さに追従
          const bladeY = po.handF.y;
          mainBox = { x1: Math.min(x0, xFront), y1: bladeY - 24, x2: Math.max(x0, xFront), y2: bladeY + 24, kind: 'strike' };
        }
        return [mainBox, handleBox];
      }
      if (m.doubleKnee) {  // ダブルニー（前宙2段膝蹴り判定：跳躍中もしゃがみ相手に当たるよう地面付近までカバー）
        const x0 = p.x - p.f * 8;
        return [{ x1: Math.min(x0, xFront), y1: y - 56, x2: Math.max(x0, xFront), y2: G - 6, kind: 'strike' }];
      }
      if (m.divePress) {  // 高速ダイビングプレス（急降下中段浴びせ判定）
        const x0 = p.x - p.f * 10;
        return [{ x1: Math.min(x0, xFront), y1: y - 62, x2: Math.max(x0, xFront), y2: y - 10, kind: 'strike' }];
      }
      if (m.up) {   // 打ち上げ技：体の前〜頭上まで縦に長い
        const x0 = p.x - p.f * HB.upBack;
        return [{ x1: Math.min(x0, xFront), y1: y - HB.upTop, x2: Math.max(x0, xFront), y2: y + HB.upBelow, kind: 'strike' }];
      }
      if (m.rev || m.revWave) {  // 無敵切り返し / 当て身広範囲衝撃波
        return [{ x1: Math.min(xFront, xBack), y1: y - (m.revWave ? 108 : HB.revTop), x2: Math.max(xFront, xBack), y2: y - (m.revWave ? 4 : HB.revBottom), kind: 'strike' }];
      }
      if (m.air) {  // ジャンプ攻撃
        const mSrc = getMoveSrcCid(p, m);
        if (m.k === 'JK') {
          if (mSrc === 5) {
            const x0 = p.x - p.f * 12;
            return [{ x1: Math.min(xFront, xBack), y1: po.handF.y - 14, x2: Math.max(xFront, xBack), y2: po.footF.y + 18, kind: 'strike' }];
          }
          const y1 = Math.min(po.footF.y, po.footB.y) - HB.airKickMargin;
          const y2 = Math.max(po.footF.y, po.footB.y) + HB.airKickMargin;
          return [{ x1: Math.min(xFront, xBack), y1, x2: Math.max(xFront, xBack), y2, kind: 'strike' }];
        }
        if (m.k === 'JDK') {
          const x0 = po.hip.x;
          return [{ x1: Math.min(x0, xFront), y1: po.footF.y - 16, x2: Math.max(x0, xFront), y2: po.footF.y + 18, kind: 'strike' }];
        }
        const x0 = po.shoulder.x;
        return [{ x1: Math.min(x0, xFront), y1: po.handF.y - HB.airPunchHalf, x2: Math.max(x0, xFront), y2: po.handF.y + HB.airPunchHalf, kind: 'strike' }];
      }
      if (m.spinKick) {  // 旋風脚：少し宙に浮きつつ、しゃがみにも当たる低めの回転蹴り判定
        const x0 = p.x - p.f * 14;
        return [{ x1: Math.min(x0, xFront), y1: y - 30, x2: Math.max(x0, xFront), y2: y + 10, kind: 'strike' }];
      }
      if (m.highAntiAirKick) {  // 昇天脚(対空)：足を大きく上へ蹴り上げる対空判定
        const x0 = p.x - p.f * 8;
        return [{ x1: Math.min(x0, xFront), y1: y - 126, x2: Math.max(x0, xFront), y2: y - 50, kind: 'strike' }];
      }
      if (m.antiAir) {   // 対空パンチ：体の前〜頭上に判定（HB.antiAir*）。リーチは r で伸縮
        const x0 = p.x - p.f * HB.antiAirBack;
        return [{ x1: Math.min(x0, xFront), y1: y - HB.antiAirTop, x2: Math.max(x0, xFront), y2: y - HB.antiAirBottom, kind: 'strike' }];
      }
      if (NORM_KEYS.has(m.k)) {   // 通常技
        const mSrc = getMoveSrcCid(p, m);
        const isKick = m.k.includes('K');
        if (m.h === 'l') {   // 下段
          const x0 = po.hip.x;
          const yTop = Math.min(po.footF.y - HB.lowNormalFootMargin, y - HB.lowNormalMinH);
          return [{ x1: Math.min(x0, xFront), y1: yTop, x2: Math.max(x0, xFront), y2: y, kind: 'strike' }];
        }
        if (isKick && !(mSrc === 5 && m.axeAtk)) {        // キック：足の高さ（聖斧キャラのK技は大斧で振るうため手〜胴の高さ）
          const x0 = po.hip.x;
          const cy = po.footF.y;
          return [{ x1: Math.min(x0, xFront), y1: cy - HB.kickHalf, x2: Math.max(x0, xFront), y2: cy + HB.kickHalf, kind: 'strike' }];
        }
        if (mSrc === 5 && m.axeAtk) {
          const x0 = po.shoulder.x;
          return [{ x1: Math.min(x0, xFront), y1: y - 78, x2: Math.max(x0, xFront), y2: y - 16, kind: 'strike' }];
        }
        const x0 = po.shoulder.x;   // パンチ：手の高さ
        const cy = (mSrc === 5 && m.bibleAtk) ? po.handB.y : po.handF.y;
        return [{ x1: Math.min(x0, xFront), y1: cy - HB.punchHalf, x2: Math.max(x0, xFront), y2: cy + HB.punchHalf, kind: 'strike' }];
      }
      // ここから特殊技（必殺技・EX技など）
      if (m.h === 'l') {
        const x0 = po.hip.x;
        const yTop = Math.min(po.footF.y - HB.lowSpecialFootMargin, y - HB.lowSpecialMinH);
        return [{ x1: Math.min(x0, xFront), y1: yTop, x2: Math.max(x0, xFront), y2: y, kind: 'strike' }];
      }
      if (m.h === 'm') {
        const isKick = m.k.includes('K');
        const anchorY = isKick ? po.footF.y : po.handF.y;
        const x0 = isKick ? po.hip.x : po.shoulder.x;
        return [{ x1: Math.min(x0, xFront), y1: anchorY - HB.midHalf, x2: Math.max(x0, xFront), y2: anchorY + HB.midHalf, kind: 'strike' }];
      }
      const useFoot = m.k.includes('K');
      const anchorY = useFoot ? po.footF.y : po.handF.y;
      const x0 = useFoot ? po.hip.x : po.shoulder.x;
      return [{ x1: Math.min(x0, xFront), y1: anchorY - HB.defaultHalf, x2: Math.max(x0, xFront), y2: anchorY + HB.defaultHalf, kind: 'strike' }];
    }

    function hasActiveZonerFb(p) {
      return fbs.some(b => b.o === p && !b.dead && FBS[b.kind] && FBS[b.kind].one && !FBS[b.kind].boom);
    }
    function lacksStock(p, m) {
      return !!(m && m.needStock && fighterUsesBoomStock(p) && p.stock <= 0);
    }
    function isZonerFbMove(p, m) {
      if (!m || !m.fb) return false;
      const spec = FBS[m.fb];
      return !!(spec && spec.one && !spec.boom);
    }

    // 試験実装：コマンド入力履歴の記録＆判定（hasCmd: 1 のキャラ専用）
    function recordCmdHist(p, i) {
      if (!CHARS[p.cid].hasCmd) return;
      const lr = i.l && i.r;
      const ud = i.u && i.d;
      const fw = lr ? 0 : (p.f > 0 ? i.r : i.l);
      const bk = lr ? 0 : (p.f > 0 ? i.l : i.r);
      const d = ud ? 0 : i.d;
      const u = ud ? 0 : i.u;
      let dir = 5;
      if (d) dir = fw ? 3 : bk ? 1 : 2;
      else if (u) dir = fw ? 9 : bk ? 7 : 8;
      else dir = fw ? 6 : bk ? 4 : 5;
      p.dirHist.push(dir);
      if (p.dirHist.length > 24) p.dirHist.shift();

      for (const e of p.shunSeq) e.t--;
      p.shunSeq = p.shunSeq.filter(e => e.t > 0);
      if (i.pr.P) p.shunSeq.push({ k: 'P', t: 28 });
      if (fw && (!p.shunSeq.length || p.shunSeq[p.shunSeq.length - 1].k !== 'F')) {
        p.shunSeq.push({ k: 'F', t: 28 });
      }
      if (i.pr.K) p.shunSeq.push({ k: 'K', t: 28 });
    }
    function hasDirSeq(hist, seq, win) {
      const start = Math.max(0, hist.length - win);
      let s = 0;
      for (let idx = start; idx < hist.length; idx++) {
        if (seq[s].includes(hist[idx])) {
          s++;
          if (s >= seq.length) return true;
        }
      }
      return false;
    }
    function isCmdDP(p) { return hasDirSeq(p.dirHist, [[6], [2, 1], [3]], 12); }
    function isCmdQCF(p) { return hasDirSeq(p.dirHist, [[2], [6]], 14); }
    function isCmdQCB(p) { return hasDirSeq(p.dirHist, [[2], [4]], 14); }
    function isCmdDoubleQCF(p) { return hasDirSeq(p.dirHist, [[2], [6], [2], [6]], 24); }
    function isCmdShun(p, i) {
      if (!i.pr.K) return false;
      const target = ['P', 'P', 'F', 'K'];
      let s = 0;
      for (const e of p.shunSeq) {
        if (e.k === target[s]) { s++; if (s >= target.length) return true; }
      }
      return false;
    }
    // 地上コマンド必殺技（通常時・通常技キャンセル共通）
    function tryCmdSpecial(p, i, allowEx) {
      if (!CHARS[p.cid].hasCmd) return false;
      const M = CHARS[p.cid].M;
      // 超必殺コマンド（波動×2 + P/K/SP または P・P・→・K）
      if (canSuper(p) && (isCmdShun(p, i) || (isCmdDoubleQCF(p) && (i.pr.P || i.pr.K || i.pr.S)))) {
        p.y = 0; p.vy = 0; startSuper(p, 1); return true;
      }
      // EXコマンド
      if (allowEx && i.pr.X && p.g >= 1) {
        if (isCmdDP(p) && M.XF) { p.y = 0; p.vy = 0; p.g -= 1; go(p, M.XF, 1); return true; }
        if (isCmdQCF(p) && M.XN) { p.y = 0; p.vy = 0; p.g -= 1; go(p, M.XN, 1); return true; }
        if (isCmdQCB(p) && M.XB) { p.y = 0; p.vy = 0; p.g -= 1; go(p, M.XB, 1); return true; }
      }
      // 通常コマンド必殺技
      if (i.pr.P) {
        if (isCmdDP(p) && M.FS) { p.y = 0; p.vy = 0; go(p, M.FS, 1); return true; }
        if (isCmdQCF(p) && M.NS && !hasActiveZonerFb(p)) { p.y = 0; p.vy = 0; go(p, M.NS, 1); return true; }
        if (isCmdQCB(p) && M.DS) { p.y = 0; p.vy = 0; go(p, M.DS, 1); return true; }
      }
      if (i.pr.K) {
        if (isCmdQCB(p) && M.BS) { p.y = 0; p.vy = 0; go(p, M.BS, 1); return true; }
      }
      return false;
    }

    // 立ち状態('i')等に復帰した瞬間に、向き・レバー・ガード・しゃがみ状態を即時同期する
    function syncGuardState(p, o, i) {
      if (p.s === 'i' || p.s === 'bs' || p.s === 'js' || p.s === 'gb') {
        p.f = o.x > p.x ? 1 : -1;
      }
      const lr = i.l && i.r;
      const d = (i.u && i.d) ? 0 : i.d;
      p.inL = lr ? 0 : i.l;
      p.inR = lr ? 0 : i.r;
      const bk = p.f > 0 ? p.inL : p.inR;
      p.gd = bk;
      p.cr = p.s === 'atk' ? !!(p.m && p.m.c && d) : !!d && (p.s === 'i' || p.s === 'bs' || p.s === 'gb');
    }

    // ダウン終了間際(wakeupBufferFrames以内 / 起き上がり切り返し←+Sは起き上がりモーション中)のアクションボタンを先行入力バッファに保存
    function recordWakeupBuffer(p, i) {
      if (p.s !== 'dn') return;
      const lr = i.l && i.r;
      const bk = lr ? 0 : (p.f > 0 ? i.l : i.r);
      const revWin = Math.max(TUNE.wakeupBufferFrames, getupFramesOf(p));
      const allowNormal = p.t <= TUNE.wakeupBufferFrames;
      const allowRev = p.t <= revWin && bk && !!i.pr.SYS;
      if (!allowNormal && !allowRev) return;
      const pr = {};
      let hasBtn = false;
      if (allowNormal) {
        for (const k of ['SUP', 'T', 'SYS', 'X', 'P', 'K', 'S']) {
          if (i.pr[k]) {
            pr[k] = 1;
            hasBtn = true;
          }
        }
      } else if (allowRev) {
        pr.SYS = 1;
        hasBtn = true;
      }
      if (!hasBtn) return;
      p.wakeupBuf = {
        pr,
        l: i.l,
        r: i.r,
        u: i.u,
        d: i.d,
        rev: allowRev ? 1 : 0,
        ttl: (allowRev ? revWin : TUNE.wakeupBufferFrames) + 2
      };
    }

    function resolveInput(p, i) {
      const C0 = CHARS[p.cid], M = getMoveTable(p);
      const lr = i.l && i.r;
      const fw = lr ? 0 : (p.f > 0 ? i.r : i.l), bk = lr ? 0 : (p.f > 0 ? i.l : i.r);
      if (p.thWin > 0 && (i.pr.T || (i.pr.P && i.pr.K))) {
        const o = p.thBy;
        p.thWin = 0; p.s = 'bs'; p.t = TUNE.throwTechStun; p._noDec = 1;
        if (o) { o.s = 'bs'; o.t = TUNE.throwTechStun; o._noDec = 1; pushApart(p, o, SEP.techEach, SEP.techEach) }
        else p.x -= p.f * SEP.techEach;
        pop(p, '投げ抜け！'); se('tech'); onTutEvent('tech', { p });
        return;
      }
      if ((p.s === 'bs' || (p.s === 'i' && p.justWoke > 0)) && (bk || i.revBuf) && i.pr.SYS && (p.g >= 1 || (!NET.active && !LOCAL_VS.active && p === E && TRN.rev === 3))) {
        if (p.g >= 1) p.g -= 1;
        p.wakeupBuf = null;
        p.justWoke = 0;
        p.y = 0; p.vy = 0; p.vx = 0; p.airUsed = 0; p.airFbUsed = 0; go(p, M.REV); pop(p, '切り返し！'); se('tech'); onTutEvent('rev', { p });
        // ★【調整】切り返しの暗転：画面を暗くしてゲームを一瞬止める（文字は出さない。cutTxt を空にすると暗転のみになる）
        if (TUNE.revCutFrames > 0) { cutT = TUNE.revCutFrames; cutTxt = ''; cutCol = '#fff' }
        return;
      }
      if (p.s === 'air') {
        if (!p.airFbUsed) {
          if (i.pr.X && p.g >= 1 && M.XAS) {
            const isCmd = !!(C0.hasCmd && isCmdQCF(p));
            p.airFbUsed = 1; p.g -= 1; go(p, M.XAS, isCmd ? 1 : 0); return;
          }
          if (i.pr.S && M.AS && !hasActiveZonerFb(p)) { p.airFbUsed = 1; go(p, M.AS, 0); return }
          if (C0.hasCmd && i.pr.P && M.AS && isCmdQCF(p) && !hasActiveZonerFb(p)) { p.airFbUsed = 1; go(p, M.AS, 1); return }
        }
        if (!p.airUsed) {
          if (i.d && i.pr.K && M.JDK) { p.airUsed = 1; go(p, M.JDK); return }
          if (i.pr.P && M.JP) { p.airUsed = 1; go(p, M.JP); return }
          if (i.pr.K && M.JK) { p.airUsed = 1; go(p, M.JK); return }
        }
        return;
      }
      // 滅殺・天衝コマンド（P・P・→・K）は空振りパンチからも発動可能にする
      if (C0.hasCmd && canSuper(p) && (p.s === 'i' || (p.s === 'atk' && p.m !== M.SUP && !p.m.air && p.fr <= 18)) && isCmdShun(p, i)) {
        p.y = 0; p.vy = 0; startSuper(p, 1); return;
      }
      // ★【調整】キャンセル：投げ技(th)は「キャンセルで出す」ことも「キャンセルする」こともできない。
      //   （小技→必殺技のキャンセルが投げに化ける事故の防止。投げは何も出していない状態から出す）
      if (((p.s === 'atk' && p.fr <= 8) || p.s === 'ch') && p.m !== M.SUP && !p.m.th && !p.m.air && !p.m.up) {
        if (i.pr.SUP && canSuper(p)) {
          // 特殊キャラがタメブーメラン発射の瞬間にカオスジェネレーターを発動した場合、タメブーメランも確実に発射する
          if (fighterUsesBoomStock(p) && M.NSM && M.NSM.fb === 's_boom_chg' && ((p.s === 'ch' && p.cf >= 30) || (p.s === 'atk' && p.m === M.NSM && !p.fbFired))) {
            if (p.stock > 0) { p.stock--; p.fbFired = 1; spawnFb(p, 's_boom_chg'); }
          }
          p.y = 0; p.vy = 0; startSuper(p); return;
        }
        // ★【調整】キャンセル：ニュートラルからの同時押しズレ救済（発生前2F以内・未ヒット時のみ）。
        //   ヒット後のEXキャンセルは下の(p.hit)分岐で処理し、小技→SPがEXに化けるのを防ぐ。
        if (i.pr.X && p.fr <= 2 && !p.hit && p.g >= 1 && EX_CANCEL_KEYS.has(p.m.k)) {
          const xk = 'X' + (i.d ? 'D' : fw ? 'F' : bk ? 'B' : 'N');
          if (M[xk] && !M[xk].th && !lacksStock(p, M[xk]) && !(isZonerFbMove(p, M[xk]) && hasActiveZonerFb(p))) { p.y = 0; p.vy = 0; p.g -= 1; go(p, M[xk]); return }
        }
      }
      if (p.s === 'atk' && p.m.toggleDash && p.fr >= 1) {
        const dKey = i.pr.P ? p.m.dashDerive.P : i.pr.K ? p.m.dashDerive.K : i.pr.S ? p.m.dashDerive.S : null;
        if (dKey && M[dKey]) { p.y = 0; p.vy = 0; go(p, M[dKey]); return }
      }
      if (p.s === 'atk' && p.m.dashDerive && !p.m.toggleDash && p.fr >= 5 && p.fr <= 23) {
        const nxt = i.pr.P ? p.m.dashDerive.P : i.pr.K ? p.m.dashDerive.K : null;
        if (nxt && M[nxt] && !M[nxt].th) { go(p, M[nxt]); return }
      }
      if (p.s === 'atk' && p.hit && !p.m.th && (p.m.c || p.m.exC) && !p.m.air) {
        if (C0.hasCmd && p.m.c && tryCmdSpecial(p, i, EX_CANCEL_KEYS.has(p.m.k))) return;
        if (i.pr.SUP && canSuper(p)) {
          if (fighterUsesBoomStock(p) && M.NSM && p.m === M.NSM && M.NSM.fb === 's_boom_chg' && !p.fbFired && p.stock > 0) { p.stock--; p.fbFired = 1; spawnFb(p, 's_boom_chg'); }
          p.y = 0; p.vy = 0; startSuper(p); return;
        }
        // ★【調整】キャンセル：P技（5P/6P/2P/4P・肉弾タメP）ヒット/ガード/アーマー受けからガードブレイク(→+S)へキャンセル可能
        if (fw && i.pr.SYS && p.g >= .25 && EX_CANCEL_KEYS.has(p.m.k)) {
          p.y = 0; p.vy = 0; p.cr = 0; p.g -= .25; go(p, M.GB); p.gbFromCancel = 1; return;
        }
        if (i.pr.X && p.g >= 1 && EX_CANCEL_KEYS.has(p.m.k)) {   // ★【調整】キャンセル：ヒット/ガード後のEXキャンセルもP技のみ
          const xk = 'X' + (i.d ? 'D' : fw ? 'F' : bk ? 'B' : 'N');
          if (M[xk] && !M[xk].th && !lacksStock(p, M[xk]) && !(isZonerFbMove(p, M[xk]) && hasActiveZonerFb(p))) { p.y = 0; p.vy = 0; p.g -= 1; go(p, M[xk]); pop(p, 'EXキャンセル！'); onTutEvent('ex_cancel', { p }); return }
        }
        if (p.m.c && i.pr.S) {
          const sk = (i.d ? 'D' : fw ? 'F' : bk ? 'B' : 'N') + 'S';
          const chTgt = getChargeTargetKey(p, sk);
          if (chTgt && M[sk] && M[sk].stockAdd && p.stock > 0 && i.h.S) {
            p.y = 0; p.vy = 0; p.s = 'ch'; p.cf = 0; p.fr = 0; p.m = M[sk]; p.n = 'タメ中'; return;
          }
          if (sk === 'FS' && M.FS && M.FS.needStock && p.stock <= 0) {
            if (M.NS && M.NS.stockAdd) { go(p, M.NS); return; }
            return;
          }
          if (M[sk] && !M[sk].th && !lacksStock(p, M[sk]) && !(isZonerFbMove(p, M[sk]) && hasActiveZonerFb(p))) { p.y = 0; p.vy = 0; go(p, M[sk]); return }
        }
      }
      // ★【調整】キャンセル：小技の連打キャンセル。ヒット/ガード後に
      //   ・rapid:1   … 同じ技をもう一度（ボタン連打）
      //   ・rapidTo:[] … 指定した技（例 ['BP']）へキャンセル
      const NORMAL_KEYS = ['NP', 'FP', 'DP', 'BP', 'NK', 'FK', 'DK', 'BK'];
      const inNeoEvo = (p.cid === NEO_CID && p.evoT > 0 && p.m && NORMAL_KEYS.includes(p.m.k));
      if (p.s === 'atk' && (p.m.rapid || p.m.rapidTo || inNeoEvo) && p.hit && (i.pr.P || i.pr.K)) {
        const dk = i.d ? 'D' : fw ? 'F' : bk ? 'B' : 'N';
        const cands = [];
        for (const btn of ['P', 'K']) {
          if (!i.pr[btn]) continue;
          cands.push(dk + btn);
          if (bk && dk !== 'B') cands.push('B' + btn);   // しゃがみ後ろ入れでも「後ろ+ボタン」として受け付ける
        }
        for (const rk of cands) {
          const okRapid = p.m.rapid && rk === p.m.k;
          const okTo = p.m.rapidTo && p.m.rapidTo.includes(rk);
          const okNeo = inNeoEvo && NORMAL_KEYS.includes(rk);
          if ((okRapid || okTo || okNeo) && M[rk] && !M[rk].th) { p.y = 0; p.vy = 0; go(p, M[rk]); onTutEvent('rapid', { p, rk }); return }
        }
      }
      if (p.s !== 'i') return;

      if (i.pr.SUP && canSuper(p)) { startSuper(p); return }
      if (i.pr.T) { go(p, M.T); return }
      if (fw && i.pr.SYS && p.g >= .25) { p.g -= .25; go(p, M.GB); return }
      if (C0.hasCmd && tryCmdSpecial(p, i, true)) return;
      if (i.pr.X && (p.g >= 1 || (!NET.active && !LOCAL_VS.active && p === E && TRN.rev === 2))) {
        const m = M['X' + (i.d ? 'D' : fw ? 'F' : bk ? 'B' : 'N')];
        if (m) {
          if (lacksStock(p, m)) return;
          if (isZonerFbMove(p, m) && hasActiveZonerFb(p)) return;
          if (p.g >= 1) p.g -= 1;
          go(p, m); return;
        }
      }
      const b = i.pr.P ? 'P' : i.pr.K ? 'K' : i.pr.S ? 'S' : 0;
      if (b) {
        const dir = i.d ? 'D' : fw ? 'F' : bk ? 'B' : 'N';
        const key = dir + b;
        const chTgt = getChargeTargetKey(p, key);
        if (chTgt && M[key]) {
          if (isZonerFbMove(p, M[key]) && hasActiveZonerFb(p)) return;
          // ストック補充タメ技(ノクス5SP)はストック0の時はタメに入らず即座にストック補充を行う
          if (M[key].stockAdd && p.stock <= 0) { go(p, M[key]); return }
          p.s = 'ch'; p.cf = 0; p.fr = 0; p.m = M[key]; p.n = 'タメ中'; return;
        }
        if (key === 'FS' && M.FS && M.FS.needStock) {
          if (p.stock <= 0) {
            if (M.NS && M.NS.stockAdd) go(p, M.NS);
            else pop(p, 'ストック不足！');
            return;
          }
          go(p, M.FS); return;
        }
        if (M[key]) {
          if (lacksStock(p, M[key])) { pop(p, 'ストック不足！'); return; }
          if (isZonerFbMove(p, M[key]) && hasActiveZonerFb(p)) return;
          go(p, M[key]); return;
        }
      }
      if (i.u) { p.s = 'js'; p.t = TUNE.jumpPreFrames; p.jx = fw ? 1 : bk ? -1 : 0; p.airUsed = 0; p.airFbUsed = 0; return }
      if (!i.d && (fw || bk)) {
        p.w = fw ? 1 : -1;
        const walkSpd = getWalkSpd(p);
        const spd = fw ? walkSpd : walkSpd * TUNE.walkBackRatio;
        p.x += spd * p.f * p.w;
        if (fw && ++p.gw % TUNE.walkGaugeEvery === 0) p.g = Math.min(4, p.g + TUNE.walkGaugeGain);
      }
    }

    function startSuper(p, isCmd) {
      const C0 = CHARS[p.cid], M = getMoveTable(p);
      p.g = 0;
      p.supCd = SUP_CD_MAX;
      // 技名表示は廃止し、キャラ別のSA3演出時間（ノクス：92F ／ ニコラス：46F ／ ミメシス完全進化：56F ／ 他：64F）を設定
      cutT = p.cid === 2 ? 92 : p.cid === 0 ? 46 : p.cid === NEO_CID ? 56 : (TUNE.superCutFrames || 64);
      cutTxt = 'SA3'; cutCol = C0.col; cutSide = (p === P ? 1 : 2); cutCid = p.cid;
      se('sup');
      speakVoice(p, 'super', { force: true });
      go(p, M.SUP, isCmd);
      if (M.SUP && M.SUP.neoEvo) {
        p.evoT = NEO_EVO_FRAMES;
        p.g = 4;
        p.exGlow = 40;
        pop(p, '★完全進化！(12秒・威力1.2倍・6技ダウン解除)');
        addSpark(p.x, G + p.y - 48, '#00e5ff');
        addSpark(p.x, G + p.y - 30, '#ffe066');
      }
      // カオス・ジェネレーターは「発動した瞬間」に効果を確定させ、ブーメランも確実に展開できるようにする
      if (M.SUP && M.SUP.chaos) {
        p.chaosQ = TUNE.chaosCount; p.chaosT = M.SUP.s + 1; p.chaosIdx = 0; p.chaosSid = p.mid;
        if (p.stock < 1) p.stock = 1;
        spawnFb(p, 's_boom', p.chaosSid);
      }
    }

    function spawnFb(p, kind, sidOverride) {
      const d = FBS[kind]; if (!d) return 0;
      if (p.cid !== 2 && !(p.cid === NEO_CID && d.boom) && d.one && !d.boom && p.fb) return 0;   // 特殊キャラの飛び道具は種類を問わず画面上に何個でも出せる
      const sx = p.x + p.f * TUNE.fbSpawnX, sy = d.vy ? (p.y - TUNE.fbSpawnYAirType) : (p.y - TUNE.fbSpawnY);
      const fbSid = sidOverride || p.mid || ++SID;
      const fbPwr = d.useLvPwr ? Math.min(3, Math.max(d.minPwr || 0, p.boomLv || 0)) : (d.pwr !== undefined ? d.pwr : 1);
      const f = {
        o: p, kind, x: sx, y: sy, px: sx, py: sy,
        vx: p.f * d.spd, vy: d.vy || 0, dir: p.f, life: 0, ret: 0, hits: 0, wait: 0, sid: fbSid, cmdBonus: p.cmdBonus ? 1 : 0, pwr: fbPwr
      };
      fbs.push(f);
      if (d.one && !d.boom) p.fb = 1;
      if (!d.beam) se('fb');
      return fbSid;
    }

    function spawnChaosOrb(p, o, idx) {
      const pts = [
        { dx: -120, dy: -80, mid: 1 },
        { dx: 120, dy: -28, mid: 0 },
        { dx: -100, dy: -28, mid: 0 },
        { dx: 110, dy: -88, mid: 1 },
        { dx: 0, dy: -132, mid: 1 },
        { dx: -130, dy: -54, mid: 0 },
        { dx: 130, dy: -54, mid: 1 },
        { dx: 0, dy: -95, mid: 0 }
      ];
      const pt = pts[idx % pts.length];
      const sx = Math.max(18, Math.min(W - 18, o.x + pt.dx));
      const sy = Math.min(-18, o.y + pt.dy);
      const orbKind = pt.mid ? 's_chaos_m' : 's_chaos_l';
      const orbSpec = FBS[orbKind];
      fbs.push({
        o: p, target: o, kind: orbKind,
        x: sx, y: sy, px: sx, py: sy, vx: 0, vy: 0, dir: sx < o.x ? 1 : -1,
        life: 0, ret: 0, hits: 0, wait: TUNE.chaosWait, sid: p.chaosSid || ++SID, spd: orbSpec.spd,
        pwr: Math.min(3, Math.max(orbSpec.minPwr || 0, p.boomLv || 0))
      });
      se('chg');
    }

