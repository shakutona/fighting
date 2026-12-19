    /* ======================= 1VS1 モードモーダル＆コントローラー自動判定 ======================= */
    const CPU_LV_DESC = {
      1: 'Lv.1（入門）：単発技と基本移動中心。まずは操作に慣れたい初心者向け',
      2: 'Lv.2（弱）：通常技＋少しの必殺技を使用。基本の練習に最適',
      3: 'Lv.3（やや弱）：ガードや必殺技キャンセルを織り交ぜ始める',
      4: 'Lv.4（普通）：キャラの基本戦法・中下段・投げ・対空をバランス良く使用',
      5: 'Lv.5（やや強）：飛び道具対策・ヒット確認コンボ・起き攻め・GBを積極活用',
      6: 'Lv.6（強）：高精度ガード・確反・対空・キャラ固有戦術を本格運用',
      7: 'Lv.7（達人）：弾抜け・差し返し・GB返し・当て身・セットプレイを駆使',
      8: 'Lv.8（最強・超反応）：ゲームの全要素とキャラ固有戦法を超反応で繰り出す最高難度CPU！'
    };
    function shortPadName(pad, fallback) {
      if (!pad || !pad.id) return fallback;
      const clean = String(pad.id).replace(/\s*\(STANDARD GAMEPAD.*?\)/i, '').trim();
      return clean.length > 34 ? clean.slice(0, 34) + '…' : clean;
    }
    function syncVs1Modal() {
      const pads = getConnectedPads();
      const effCpu = resolveEffectiveVsCpu();
      const box = $('vsPadStatusBox');
      const sum = $('vsPadSummary');
      const det = $('vsPadDetail');
      if (box && sum && det) {
        box.classList.remove('ready1', 'ready2');
        if (pads.length >= 2) {
          box.classList.add('ready2');
          const p1 = LOCAL_VS.swapPads ? pads[1] : pads[0];
          const p2 = LOCAL_VS.swapPads ? pads[0] : pads[1];
          sum.style.color = '#38d9a9';
          sum.textContent = `🎮 コントローラー：${pads.length}台接続中 → 2人対戦(1P vs 2P)準備OK！`;
          det.innerHTML = `1P: <b>${escHtml(shortPadName(p1, 'コントローラー1'))}</b><br>2P: <b>${escHtml(shortPadName(p2, 'コントローラー2'))}</b>`;
        } else if (pads.length === 1) {
          box.classList.add('ready1');
          sum.style.color = '#6fe3ff';
          sum.textContent = '🎮 コントローラー：1台接続中 → 1人でCPU対戦が可能！（2台目を繋ぐと2P対戦へ自動切替）';
          det.innerHTML = `接続中: <b>${escHtml(shortPadName(pads[0], 'コントローラー1'))}</b><br><span style="color:#8d94ad">※2台目のコントローラーを接続してボタンを押すと自動認識します</span>`;
        } else {
          sum.style.color = '#ffd34d';
          sum.textContent = '🎮 コントローラー：未検出（キーボード／画面パッドでCPU戦・2P対戦が可能）';
          det.innerHTML = 'コントローラーを2つ繋いでボタンを押すとプレイヤー同士(2P対戦)、1人ならそのままコンピューター対戦(CPU戦)で遊べます。';
        }
      }

      const modeKey = LOCAL_VS.modeAuto ? 'auto' : (LOCAL_VS.vsCpu ? 'cpu' : 'pvp');
      document.querySelectorAll('#vsModeRow .obtn').forEach(b => b.classList.toggle('sel', b.dataset.vsmode === modeKey));

      const effTxt = $('vsEffectiveModeTxt');
      if (effTxt) {
        if (effCpu) {
          effTxt.style.color = '#ffb347';
          effTxt.textContent = `現在のルール：🤖 1P vs CPU（強さ：${CPU_LV_LABELS[LOCAL_VS.cpuLv] || '普通'} ／ 2本先取）`;
        } else {
          effTxt.style.color = '#38d9a9';
          effTxt.textContent = '現在のルール：👥 プレイヤー同士（1P vs 2P ／ 2本先取）';
        }
      }

      const cpuArea = $('vsCpuLvArea');
      if (cpuArea) cpuArea.style.display = effCpu ? 'block' : 'none';
      document.querySelectorAll('#vsCpuLvRow .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.cpulv) === LOCAL_VS.cpuLv));
      const lvDesc = $('vsCpuLvDesc');
      if (lvDesc) lvDesc.textContent = CPU_LV_DESC[LOCAL_VS.cpuLv] || '';

      const swapBtn = $('vsSwapPadsBtn');
      const assignBtn = $('vsSingleAssignBtn');
      if (swapBtn) swapBtn.style.display = (!effCpu && pads.length >= 2) ? 'inline-block' : 'none';
      if (assignBtn) {
        assignBtn.style.display = (!effCpu && pads.length === 1) ? 'inline-block' : 'none';
        assignBtn.textContent = 'パッド1割当：' + (LOCAL_VS.assign === 1 ? '1P' : '2P');
      }

      document.querySelectorAll('#vsC1Row .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.vc1) === NET.myCid));
      const c1Role = $('vsC1Role');
      if (c1Role && CHARS[NET.myCid]) c1Role.textContent = NET.myCid === NEO_CID ? formatNeoSummary(getNeoSlotCfg(1), true) : CHARS[NET.myCid].role;

      const c2Title = $('vsC2Title');
      if (c2Title) c2Title.textContent = effCpu ? 'CPU キャラクター' : '2P キャラクター';
      const c2Val = LOCAL_VS.c2Rand ? -1 : LOCAL_VS.c2;
      document.querySelectorAll('#vsC2Row .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.vc2) === c2Val));
      const c2Role = $('vsC2Role');
      if (c2Role) {
        c2Role.style.color = effCpu ? '#ff922b' : '#ff6b6b';
        c2Role.textContent = LOCAL_VS.c2Rand ? '毎試合ランダム選出' : (LOCAL_VS.c2 === NEO_CID ? formatNeoSummary(getNeoSlotCfg(2), true) : ((CHARS[LOCAL_VS.c2] && CHARS[LOCAL_VS.c2].role) || ''));
      }
      syncAllNeoQuickBars();
      const vsPrev = $('vsMatchupPreview');
      if (vsPrev && typeof CUTIN_URLS !== 'undefined') {
        const c1 = CHARS[NET.myCid] || CHARS[0];
        const u1 = CUTIN_URLS[NET.myCid] || '';
        const isR2 = !!LOCAL_VS.c2Rand;
        const c2 = CHARS[LOCAL_VS.c2] || CHARS[1];
        const u2 = !isR2 ? (CUTIN_URLS[LOCAL_VS.c2] || '') : '';
        const p2Badge = effCpu ? `CPU (${CPU_LV_LABELS[LOCAL_VS.cpuLv] || '普通'})` : '2P';
        vsPrev.innerHTML = `
          <div style="flex:1;min-width:0;text-align:left">
            <img src="${u1}" alt="1P" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:6px;image-rendering:pixelated;border:1.5px solid ${c1.col};display:block;margin-bottom:3px">
            <div style="font-size:11.5px;font-weight:bold;color:${c1.col};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">1P: ${c1.fullName || c1.name}</div>
          </div>
          <div style="font-size:15px;font-weight:900;color:#ffd34d;padding:0 4px;text-shadow:0 2px 6px #000">VS</div>
          <div style="flex:1;min-width:0;text-align:right">
            ${isR2
              ? `<div style="width:100%;aspect-ratio:16/9;border-radius:6px;border:1.5px dashed #ffd34d;background:#191d2e;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:bold;color:#ffd34d;margin-bottom:3px">🎲 RANDOM</div>`
              : `<img src="${u2}" alt="2P" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:6px;image-rendering:pixelated;border:1.5px solid ${c2.col};display:block;margin-bottom:3px">`}
            <div style="font-size:11.5px;font-weight:bold;color:${isR2 ? '#ffd34d' : c2.col};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p2Badge}: ${isR2 ? 'ランダム選出' : (c2.fullName || c2.name)}</div>
          </div>`;
      }

      const startBtn = $('vsStartBtn');
      if (startBtn) {
        startBtn.textContent = effCpu
          ? `🤖 1VS1 CPU対戦スタート！（CPU:${CPU_LV_LABELS[LOCAL_VS.cpuLv] || '普通'}・2本先取）`
          : '👥 1VS1 2P対戦スタート！（2本先取）';
      }
      const backTrn = $('vsBackTrnBtn');
      if (backTrn) backTrn.style.display = LOCAL_VS.active ? 'inline-block' : 'none';

      const guide = $('vsCtrlGuide');
      if (guide) {
        if (effCpu) {
          guide.innerHTML = '<b>1P操作：</b>コントローラー1 ／ キーボード（WASD または 矢印 ＋ JKLUIOH） ／ 画面パッド<br><b>相手：</b>コンピューターが自動操作します。試合後のリザルト画面もコントローラーでキャラ変更＆即再戦できます。';
        } else if (pads.length >= 2) {
          guide.innerHTML = '<b>1P操作：</b>コントローラー1（＋WASD / JKLUIOH）<br><b>2P操作：</b>コントローラー2（＋矢印 / ZXCVBNM）<br>※試合後もコントローラー左右でキャラ選択、P/Startボタンでそのまま再戦できます。';
        } else if (pads.length === 1) {
          const pWho = LOCAL_VS.assign === 1 ? '1P：コントローラー1 ／ 2P：キーボード（矢印＋ZXCVBNM）' : '1P：キーボード（WASD＋JKLUIOH） ／ 2P：コントローラー1';
          guide.innerHTML = `<b>操作割り当て：</b>${pWho}<br>※もう1台コントローラーを繋ぐと自動で2台対戦になります。`;
        } else {
          guide.innerHTML = '<b>1Pキーボード：</b>WASD移動 ／ J=P, K=K, L=SP, U=投げ, I=EX, O=S, H=超必殺<br><b>2Pキーボード：</b>矢印移動 ／ Z=P, X=K, C=SP, V=投げ, B=EX, N=S, M=超必殺';
        }
      }
    }

    function openVs1Modal() {
      $('tb').classList.remove('open');
      $('trn').classList.remove('open');
      $('onl').classList.remove('open');
      $('resOverlay').classList.remove('open');
      syncVs1Modal();
      $('vs1').classList.add('open');
    }

    if ($('bVs1Btn')) $('bVs1Btn').addEventListener('pointerdown', e => { e.stopPropagation(); openVs1Modal(); });
    if ($('bVs1Menu')) $('bVs1Menu').addEventListener('pointerdown', openVs1Modal);
    if ($('bBackTrnMenu')) $('bBackTrnMenu').addEventListener('pointerdown', () => stopLocal2P(0));
    if ($('vs1c')) $('vs1c').addEventListener('pointerdown', () => $('vs1').classList.remove('open'));
    if ($('vsStartBtn')) $('vsStartBtn').addEventListener('pointerdown', () => startLocalVs());
    if ($('vsBackTrnBtn')) $('vsBackTrnBtn').addEventListener('pointerdown', () => stopLocal2P(0));
    if ($('vsKeyCfgBtn')) $('vsKeyCfgBtn').addEventListener('pointerdown', openKeyCfgModal);
    if ($('vsVisBtn')) $('vsVisBtn').addEventListener('pointerdown', () => openVisModal(1));
    if ($('vsSwapPadsBtn')) {
      $('vsSwapPadsBtn').addEventListener('pointerdown', () => {
        LOCAL_VS.swapPads = LOCAL_VS.swapPads ? 0 : 1;
        syncVs1Modal();
        se('chg');
      });
    }
    if ($('vsSingleAssignBtn')) {
      $('vsSingleAssignBtn').addEventListener('pointerdown', () => {
        LOCAL_VS.assign = LOCAL_VS.assign ? 0 : 1;
        syncVs1Modal();
        se('chg');
      });
    }
    document.querySelectorAll('#vsModeRow .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => {
        const m = btn.dataset.vsmode;
        if (m === 'auto') {
          LOCAL_VS.modeAuto = 1;
          LOCAL_VS.vsCpu = resolveEffectiveVsCpu();
        } else if (m === 'pvp') {
          LOCAL_VS.modeAuto = 0;
          LOCAL_VS.vsCpu = 0;
        } else {
          LOCAL_VS.modeAuto = 0;
          LOCAL_VS.vsCpu = 1;
        }
        syncVs1Modal();
        se('chg');
      });
    });
    document.querySelectorAll('#vsCpuLvRow .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => {
        LOCAL_VS.cpuLv = Number(btn.dataset.cpulv) || 3;
        syncVs1Modal();
        se('chg');
      });
    });
    document.querySelectorAll('#vsC1Row .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => {
        NET.myCid = Number(btn.dataset.vc1);
        document.querySelectorAll('#oCharRow .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.cid) === NET.myCid));
        syncVs1Modal();
        se('chg');
        if (NET.myCid === NEO_CID) openNeoModal(1);
      });
    });
    document.querySelectorAll('#vsC2Row .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => {
        const v = Number(btn.dataset.vc2);
        if (v < 0) {
          LOCAL_VS.c2Rand = 1;
        } else {
          LOCAL_VS.c2Rand = 0;
          LOCAL_VS.c2 = v;
        }
        syncVs1Modal();
        se('chg');
        if (v === NEO_CID) openNeoModal(2);
      });
    });

    function onGamepadTopologyChange(isConnect) {
      refreshLocal2PStatus();
      if ($('vs1') && $('vs1').classList.contains('open')) syncVs1Modal();
      const pads = getConnectedPads();
      if (isConnect && LOCAL_VS.active && LOCAL_VS.vsCpu && pads.length >= 2) {
        pop(P, '🎮 2台目検出！設定から2P対戦可');
      }
      if (LOCAL_VS.active && ph === 2) syncLocal2PResUI();
    }
    addEventListener('gamepadconnected', () => onGamepadTopologyChange(true));
    addEventListener('gamepaddisconnected', () => onGamepadTopologyChange(false));
    setInterval(() => {
      if ($('vs1') && $('vs1').classList.contains('open')) syncVs1Modal();
      if ($('onl') && $('onl').classList.contains('open')) refreshLocal2PStatus();
    }, 300);

    function refreshLocal2PStatus() {
      const el = $('l2pPadStatus');
      if (!el) return;
      const pads = getConnectedPads();
      el.textContent = '検出パッド数：' + pads.length + '台（2台で2P対戦・1台以下でCPU対戦も可能）';
    }
    $('l2pStartBtn').addEventListener('pointerdown', openVs1Modal);
    $('l2pStopBtn').addEventListener('pointerdown', () => stopLocal2P(0));

    const oNameInp = $('oNameInp');
    try {
      const savedName = localStorage.getItem('fgt2d_player_name');
      if (savedName) { oNameInp.value = savedName; NET.myName = savedName; }
    } catch (e) { }
    oNameInp.addEventListener('input', () => {
      const v = oNameInp.value.trim().slice(0, 12);
      NET.myName = v || '名無し';
      try { localStorage.setItem('fgt2d_player_name', v); } catch (e) { }
      if (NET.ws && NET.ws.readyState === 1) {
        if (NET.inLobby) NET.ws.send(JSON.stringify({ t: 'lobby_update', name: NET.myName, cid: NET.myCid }));
        sendPresenceUpdate();
      }
    });

    function renderMyCharRateUI() {
      const infoEl = $('oCharRateInfo');
      if (infoEl) {
        const cid = NET.myCid;
        const cName = (CHARS[cid] && CHARS[cid].name) || '弾キャラ';
        const cs = MY_CHAR_RATES[cid] || { rate: 1500, maxRate: 1500, wins: 0, losses: 0, streak: 0 };
        const rk = getRankInfo(cs.rate);
        const ttl = getTitleForStats(cs);
        const total = cs.wins + cs.losses;
        const wr = total > 0 ? Math.round((cs.wins / total) * 100) : 0;
        const recTxt = total > 0 ? `${cs.wins}勝${cs.losses}敗 (勝率${wr}%) / 最高${cs.maxRate}` : '未対戦（初期レート1500）';
        const stTxt = cs.streak >= 2 ? ` 🔥${cs.streak}連勝` : '';
        const rSum = getRankedSummary();
        infoEl.innerHTML = `選択中：<b>${escHtml(cName)}</b> レート <b style="color:#fff">${cs.rate}</b><span class="rank-pill" style="color:${rk.col}">${rk.name}</span><span class="title-pill" style="color:${ttl.col}">称号：${ttl.name}</span><br><span style="color:#b8bfd8">${recTxt}${stTxt} ／ ランク戦累計 ${rSum.matches}戦</span>`;
      }
      document.querySelectorAll('#oCharRow .obtn').forEach(b => {
        const cid = Number(b.dataset.cid);
        const cs = MY_CHAR_RATES[cid];
        const baseName = (CHARS[cid] && CHARS[cid].name) || '';
        b.textContent = cs ? `${baseName} (${cs.rate})` : baseName;
      });
      document.querySelectorAll('#resCharRow .obtn').forEach(b => {
        const cid = Number(b.dataset.rcid);
        const cs = MY_CHAR_RATES[cid];
        const baseName = (CHARS[cid] && CHARS[cid].name) || '';
        b.textContent = cs ? `${baseName} (${cs.rate})` : baseName;
      });
      syncAllNeoQuickBars();
    }

    document.querySelectorAll('#oCharRow .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => {
        document.querySelectorAll('#oCharRow .obtn').forEach(b => b.classList.remove('sel'));
        btn.classList.add('sel');
        NET.myCid = Number(btn.dataset.cid);
        renderMyCharRateUI();
        if (!NET.active) { cSel[0] = NET.myCid; setChars(); resetTrainingPos(1) }
        if (NET.ws && NET.ws.readyState === 1) {
          if (NET.inLobby) NET.ws.send(JSON.stringify({ t: 'lobby_update', name: NET.myName, cid: NET.myCid }));
          if (NET.inRankQueue) NET.ws.send(JSON.stringify({ t: 'rank_queue_update', name: NET.myName, cid: NET.myCid }));
          sendPresenceUpdate();
        }
        if (NET.inRankQueue) renderQueueBar();
        if (NET.myCid === NEO_CID) openNeoModal(1);
      });
    });

    function escHtml(s) {
      return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
    function renderLobbyList() {
      const area = $('oLobbyArea'), listEl = $('oLobbyList');
      if (!area || !listEl) return;
      if (!NET.inLobby) { area.style.display = 'none'; return; }
      area.style.display = 'block';
      let pendingHtml = '';
      if (NET.pendingTargetName) {
        const pMode = NET.pendingRanked ? '🏆 ランク戦' : '☕ カジュアル戦';
        pendingHtml = `<div style="background:#2b2718;border:1px solid #ffd34d;border-radius:8px;padding:8px 10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;font-size:12px">
          <span>⏳ <b>${escHtml(NET.pendingTargetName)}</b> さんに${pMode}を申し込み中...</span>
          <button class="obtn dan" id="btnCancelChal" style="padding:4px 8px;font-size:11px">キャンセル</button>
        </div>`;
      }
      if (!NET.lobbyUsers.length) {
        listEl.innerHTML = pendingHtml + '<div style="font-size:12px;color:#8d94ad">プレイヤー情報を取得中...</div>';
        return;
      }
      listEl.innerHTML = pendingHtml + NET.lobbyUsers.map(u => {
        const isSelf = u.id === NET.selfId;
        const cName = (CHARS[u.cid] && CHARS[u.cid].name) || '弾キャラ';
        const rVal = Number(u.rate) || 1500;
        const rk = getRankInfo(rVal);
        const ttl = getTitleForStats(u);
        const rateBadge = `<span class="rank-pill" style="color:${rk.col}">${rk.name} ${rVal}</span><span class="title-pill" style="color:${ttl.col}">${ttl.name}</span>`;
        const recBadge = (u.wins > 0 || u.losses > 0) ? `<span class="lobby-badge">${u.wins | 0}勝${u.losses | 0}敗</span>` : '';
        const streakBadge = u.streak >= 2 ? `<span class="lobby-badge" style="background:#4a2028;color:#ff8787">🔥${u.streak}連勝</span>` : '';
        let btnHtml = '';
        if (isSelf) {
          btnHtml = `<span class="lobby-badge">待機中(あなた)</span>`;
        } else if (u.status === 'waiting') {
          btnHtml = `<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">
            <button class="obtn sel" data-chal-ranked="${u.id}" style="padding:5px 8px;font-size:11.5px">🏆 ランク戦</button>
            <button class="obtn grn" data-chal-casual="${u.id}" style="padding:5px 8px;font-size:11.5px">☕ カジュアル</button>
          </div>`;
        } else if (u.status === 'playing' && u.matchId) {
          const mTag = u.ranked ? 'ランク' : 'カジュアル';
          btnHtml = `<button class="obtn pri" data-spec="${u.matchId}" style="padding:5px 10px;font-size:11.5px">👁 観戦 (${mTag})</button>`;
        } else {
          btnHtml = `<span class="lobby-badge">申し込み対応中</span>`;
        }
        return `<div class="lobby-item${isSelf ? ' self' : ''}" style="flex-wrap:wrap">
          <div><b>${escHtml(u.name)}</b><span class="lobby-badge">${cName}</span>${rateBadge}${recBadge}${streakBadge}</div>
          <div>${btnHtml}</div>
        </div>`;
      }).join('');

      const cancelBtn = $('btnCancelChal');
      if (cancelBtn) {
        cancelBtn.addEventListener('pointerdown', () => {
          NET.pendingTargetName = '';
          if (NET.ws && NET.ws.readyState === 1) NET.ws.send(JSON.stringify({ t: 'lobby_challenge_cancel' }));
          renderLobbyList();
        });
      }
      const sendChallenge = (tid, ranked) => {
        if (NET.ws && NET.ws.readyState === 1) {
          NET.pendingRanked = ranked ? 1 : 0;
          NET.ws.send(JSON.stringify({ t: 'lobby_challenge', targetId: tid, name: NET.myName, cid: NET.myCid, ranked: !!ranked }));
        }
      };
      listEl.querySelectorAll('button[data-chal-ranked]').forEach(b => {
        b.addEventListener('pointerdown', () => sendChallenge(Number(b.dataset.chalRanked), true));
      });
      listEl.querySelectorAll('button[data-chal-casual]').forEach(b => {
        b.addEventListener('pointerdown', () => sendChallenge(Number(b.dataset.chalCasual), false));
      });
      listEl.querySelectorAll('button[data-spec]').forEach(b => {
        b.addEventListener('pointerdown', () => {
          const mid = Number(b.dataset.spec);
          if (NET.ws && NET.ws.readyState === 1) {
            NET.ws.send(JSON.stringify({ t: 'lobby_spectate', matchId: mid }));
            updateModeUI('観戦に接続中...');
          }
        });
      });
    }

    document.querySelectorAll('#oDlyRow .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => {
        document.querySelectorAll('#oDlyRow .obtn').forEach(b => b.classList.remove('sel'));
        btn.classList.add('sel');
        NET.delay = Number(btn.dataset.dly);
      });
    });

    const netWsUrlInp = $('netWsUrlInp');
    try {
      const savedUrl = localStorage.getItem('fgt2d_net_ws_url');
      netWsUrlInp.value = savedUrl !== null ? savedUrl : DEFAULT_NET_WS_URL;
    } catch (e) {
      netWsUrlInp.value = DEFAULT_NET_WS_URL;
    }
    netWsUrlInp.addEventListener('input', () => {
      try { localStorage.setItem('fgt2d_net_ws_url', netWsUrlInp.value.trim()) } catch (e) { }
    });

    function cleanupPendingConnections() {
      if (NET.connIn) { try { NET.connIn.close() } catch (e) { } NET.connIn = null }
      if (NET.conn) { try { NET.conn.close() } catch (e) { } NET.conn = null }
      if (NET.ws) { try { NET.ws.close() } catch (e) { } NET.ws = null }
      if (NET.peer) { try { NET.peer.destroy() } catch (e) { } NET.peer = null }
    }

    function bindNetConn(conn, isHost) {
      NET.conn = conn;
      conn.on('open', () => {
        if (NET.mode !== 'cable' && NET.mode !== 'ws') NET.mode = 'auto';
        detectRoute();
        startNetPing();
        if (isHost) {
          updateModeUI('相手とつながりました！対戦を開始します...');
        } else {
          sendNet({ t: 'hello', cid: NET.myCid, dly: NET.delay, ver: GAME_VER, name: NET.myName, vis: getVisSlot(1, NET.myCid), neo: getNeoSlotCfg(1) });
        }
      });
      conn.on('data', msg => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.t === 'in' || msg.t === 'ping' || msg.t === 'pong') { onInMsg(msg); return }
        if (msg.t === 'chk' || msg.t === 'rs') { onSyncMsg(msg); return }
        if (msg.t === 'badver') { stopNetMatch('相手とゲームのバージョンが違います（自分: v' + GAME_VER + '）。両方の端末でページを再読込してください（キャッシュ削除）'); return }
        if (msg.t === 'hello' && isHost) {
          if (msg.ver !== GAME_VER) { sendNet({ t: 'badver' }); stopNetMatch('相手とゲームのバージョンが違います（自分: v' + GAME_VER + '）。両方の端末でページを再読込してください（キャッシュ削除）'); return }
          const dly = Math.max(NET.delay, Number(msg.dly) || 0);
          const mid = newMid();
          NET.p1Name = NET.myName; NET.p2Name = String(msg.name || '名無し').slice(0, 12);
          NET_VIS.p1 = getVisSlot(1, NET.myCid); NET_VIS.p2 = msg.vis || null;
          NET_NEO.p1 = sanitizeNeoCfg(getNeoSlotCfg(1)); NET_NEO.p2 = msg.neo ? sanitizeNeoCfg(msg.neo) : null;
          sendNet({ t: 'start', c1: NET.myCid, c2: Number(msg.cid) || 0, n1: NET.p1Name, n2: NET.p2Name, v1: NET_VIS.p1, v2: NET_VIS.p2, nCfg1: NET_NEO.p1, nCfg2: NET_NEO.p2, dly, mid, ver: GAME_VER });
          startNetMatch(1, NET.myCid, Number(msg.cid) || 0, dly, mid);
          return;
        }
        if (msg.t === 'start' && !isHost) {
          if (msg.ver !== GAME_VER) { stopNetMatch('相手とゲームのバージョンが違います（自分: v' + GAME_VER + '）。両方の端末でページを再読込してください（キャッシュ削除）'); return }
          NET.p1Name = String(msg.n1 || '1P').slice(0, 12); NET.p2Name = String(msg.n2 || '2P').slice(0, 12);
          NET_VIS.p1 = msg.v1 || null; NET_VIS.p2 = msg.v2 || getVisSlot(1, NET.myCid);
          NET_NEO.p1 = msg.nCfg1 ? sanitizeNeoCfg(msg.nCfg1) : null; NET_NEO.p2 = msg.nCfg2 ? sanitizeNeoCfg(msg.nCfg2) : sanitizeNeoCfg(getNeoSlotCfg(1));
          startNetMatch(2, Number(msg.c1) || 0, Number(msg.c2) || 0, Number(msg.dly) || 1, Number(msg.mid) || 1);
          return;
        }
        if (msg.t === 'rematch_req') {
          NET.rematchPeer = 1;
          if (msg.cid !== undefined) NET.peerRematchCid = Number(msg.cid);
          if (msg.vis) { if (NET.side === 1) NET_VIS.p2 = msg.vis; else NET_VIS.p1 = msg.vis; }
          if (msg.neo) { if (NET.side === 1) NET_NEO.p2 = sanitizeNeoCfg(msg.neo); else NET_NEO.p1 = sanitizeNeoCfg(msg.neo); }
          if (NET.rematchSelf) {
            if (NET.side === 1) {
              const mid = newMid();
              const nc1 = NET.myCid, nc2 = NET.peerRematchCid >= 0 ? NET.peerRematchCid : cSel[1];
              NET_VIS.p1 = getVisSlot(1, nc1);
              NET_NEO.p1 = sanitizeNeoCfg(getNeoSlotCfg(1));
              sendNet({ t: 'rematch_go', c1: nc1, c2: nc2, v1: NET_VIS.p1, v2: NET_VIS.p2, nCfg1: NET_NEO.p1, nCfg2: NET_NEO.p2, dly: NET.delay, mid });
              startNetMatch(1, nc1, nc2, NET.delay, mid);
            }
          } else {
            window.msg = '相手が再戦を希望（画面タップで承諾）';
          }
          return;
        }
        if (msg.t === 'rematch_go') {
          if (msg.v1) NET_VIS.p1 = msg.v1;
          if (msg.v2) NET_VIS.p2 = msg.v2;
          if (msg.nCfg1) NET_NEO.p1 = sanitizeNeoCfg(msg.nCfg1);
          if (msg.nCfg2) NET_NEO.p2 = sanitizeNeoCfg(msg.nCfg2);
          startNetMatch(NET.side, Number(msg.c1) || 0, Number(msg.c2) || 0, Number(msg.dly) || NET.delay, Number(msg.mid) || 1);
          return;
        }
      });
      conn.on('close', () => { if (NET.active) stopNetMatch('相手との通信が切断されました') });
      conn.on('error', () => { if (NET.active) stopNetMatch('通信エラーで切断されました') });
    }

    function connectViaWsQuick(wsUrl, cableMode) {
      cleanupPendingConnections();
      NET.mode = cableMode ? 'cable' : 'ws';
      if (cableMode) {
        NET.delay = 0;
        document.querySelectorAll('#oDlyRow .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.dly) === 0));
      }
      updateModeUI(cableMode ? 'Type-C直結サーバーへ接続中...' : 'マッチングサーバーへ接続中...');

      let ws;
      try {
        ws = new WebSocket(wsUrl);
      } catch (e) {
        updateModeUI('WebSocket接続エラー：サーバーURLを確認してください');
        return;
      }
      NET.ws = ws;
      let myRole = 0;

      if (NET.wakeTimer) clearTimeout(NET.wakeTimer);
      NET.wakeTimer = setTimeout(() => {
        if (NET.ws === ws && ws.readyState === 0) {
          updateModeUI('⏳ Renderサーバーを起動しています（初回アクセス時は最大30秒ほどかかります）...');
        }
      }, 3000);

      const wrap = {
        get open() { return ws && ws.readyState === 1 },
        send(obj) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj)) },
        close() { try { ws.close() } catch (e) { } }
      };
      NET.conn = wrap;

      ws.onopen = () => {
        if (NET.wakeTimer) { clearTimeout(NET.wakeTimer); NET.wakeTimer = null; }
        NET.presenceConnected = 1;
        if (cableMode) {
          ws.send(JSON.stringify({ t: 'quick', name: NET.myName, cid: NET.myCid, pid: PLAYER_AUTH.pid, sec: PLAYER_AUTH.sec }));
        } else if (NET._pendingConnectAction === 'presence') {
          NET._pendingConnectAction = '';
          ws.send(JSON.stringify({ t: 'presence_join', name: NET.myName, cid: NET.myCid, pid: PLAYER_AUTH.pid, sec: PLAYER_AUTH.sec, ver: GAME_VER, status: getMyPresenceStatus() }));
          renderOnlineUsersUI();
        } else if (NET._pendingConnectAction === 'rank_queue') {
          NET._pendingConnectAction = '';
          ws.send(JSON.stringify({ t: 'presence_join', name: NET.myName, cid: NET.myCid, pid: PLAYER_AUTH.pid, sec: PLAYER_AUTH.sec, ver: GAME_VER, status: 'queue' }));
          enterRankQueueOnOpenWs();
        } else {
          NET._pendingConnectAction = '';
          NET.inLobby = 1;
          ws.send(JSON.stringify({ t: 'presence_join', name: NET.myName, cid: NET.myCid, pid: PLAYER_AUTH.pid, sec: PLAYER_AUTH.sec, ver: GAME_VER, status: 'waiting' }));
          ws.send(JSON.stringify({ t: 'lobby_join', name: NET.myName, cid: NET.myCid, pid: PLAYER_AUTH.pid, sec: PLAYER_AUTH.sec }));
          updateModeUI('ロビーに入室しました！相手を選んで対戦を開始できます');
          renderLobbyList();
          renderOnlineUsersUI();
        }
      };
      ws.onmessage = ev => {
        let m;
        try { m = JSON.parse(ev.data) } catch (e) { return }
        if (!m || typeof m !== 'object') return;

        if (m.t === 'profile_sync') {
          applyMyCharRates(m.chars);
          return;
        }
        if (m.t === 'online_users') {
          NET._hasOnlineUsersEvent = 1;
          if (m.selfId) NET.selfId = Number(m.selfId) || NET.selfId;
          NET.onlineUsers = Array.isArray(m.users) ? m.users : [];
          if (typeof m.queueCount === 'number') { NET.rankQueueCount = m.queueCount; renderQueueBar(); }
          renderOnlineUsersUI();
          return;
        }
        if (m.t === 'rank_queue_status') {
          NET.rankQueueCount = Number(m.count) || 1;
          renderQueueBar();
          return;
        }
        if (m.t === 'rank_match_found') {
          stopRankQueueUI(1);
          se('fight');
          pop(P, '🎲 ランクマッチ成立！');
          return;
        }
        if (m.t === 'chat_history') {
          if (Array.isArray(m.list)) {
            CHAT_LOGS.length = 0;
            for (const item of m.list.slice(-60)) CHAT_LOGS.push(item);
            renderChatLog();
          }
          return;
        }
        if (m.t === 'chat_msg' && m.msg) {
          receiveChatMessage(m.msg);
          return;
        }
        if (m.t === 'lobby_list') {
          if (!NET.inRankQueue) NET.inLobby = 1;
          NET.selfId = Number(m.selfId) || 0;
          NET.lobbyUsers = Array.isArray(m.users) ? m.users : [];
          if (!NET.onlineUsers.length || !NET._hasOnlineUsersEvent) {
            NET.onlineUsers = NET.lobbyUsers.slice();
            renderOnlineUsersUI();
          }
          renderLobbyList();
          return;
        }
        if (m.t === 'lobby_err') {
          NET.pendingTargetName = '';
          updateModeUI(m.msg || 'マッチングに失敗しました');
          renderLobbyList();
          return;
        }
        if (m.t === 'challenge_sent') {
          NET.pendingTargetName = m.name || '相手';
          NET.pendingRanked = m.ranked !== false ? 1 : 0;
          updateModeUI(`${NET.pendingTargetName} さんの返答を待っています（${NET.pendingRanked ? 'ランク戦' : 'カジュアル戦'}）...`);
          renderLobbyList();
          return;
        }
        if (m.t === 'challenge_recv') {
          const cName = (CHARS[m.cid] && CHARS[m.cid].name) || '弾キャラ';
          const isRk = m.ranked !== false;
          const rVal = Number(m.rate) || 1500;
          const rk = getRankInfo(rVal);
          const modeHtml = isRk
            ? `<div class="mode-pill ranked">🏆 ランク戦（キャラ別レート変動あり）</div>`
            : `<div class="mode-pill casual">☕ カジュアル戦（レート変動なし）</div>`;
          const recTxt = (m.wins > 0 || m.losses > 0) ? `${m.wins | 0}勝${m.losses | 0}敗` : '初戦';
          const stTxt = m.streak >= 2 ? ` / 🔥${m.streak}連勝` : '';
          $('chalDetail').innerHTML = `${modeHtml}<br><b>${escHtml(m.name || '名無し')}</b>（${cName}）<br><span class="rank-pill" style="color:${rk.col}">${rk.name} ${rVal}</span> <span style="font-size:12px;color:#b8bfd8">${recTxt}${stTxt}</span>`;
          $('chalModal').classList.add('open');
          se('chg');
          return;
        }
        if (m.t === 'challenge_declined') {
          NET.pendingTargetName = '';
          updateModeUI(`${m.name || '相手'} さんに申し込みを断られました`);
          renderLobbyList();
          return;
        }
        if (m.t === 'challenge_canceled') {
          $('chalModal').classList.remove('open');
          updateModeUI(`${m.name || '相手'} さんが申し込みをキャンセルしました`);
          return;
        }
        if (m.t === 'spec_count') {
          NET.specCount = Number(m.count) || 0;
          if (NET.specCount > 0 && NET.active && NET.side === 1) {
            sendSpectateState();
            if (!NET.specSyncTimer) {
              NET.specSyncTimer = setInterval(() => {
                if (NET.active && NET.side === 1 && NET.specCount > 0) sendSpectateState();
              }, 100);
            }
          } else if (NET.specCount <= 0 && NET.specSyncTimer) {
            clearInterval(NET.specSyncTimer);
            NET.specSyncTimer = null;
          }
          return;
        }
        if (m.t === 'spectate_joined') {
          NET.inLobby = 0;
          NET.spectate = 1;
          NET.specLastAt = 0;
          NET.ranked = m.ranked ? 1 : 0;
          NET.p1Name = (m.p1 && m.p1.name) || '1P';
          NET.p2Name = (m.p2 && m.p2.name) || '2P';
          NET.p1Stats = (m.p1 && { cid: m.p1.cid | 0, rate: m.p1.rate || 1500, wins: m.p1.wins || 0, losses: m.p1.losses || 0, streak: m.p1.streak || 0 }) || { cid: 0, rate: 1500, wins: 0, losses: 0, streak: 0 };
          NET.p2Stats = (m.p2 && { cid: m.p2.cid | 0, rate: m.p2.rate || 1500, wins: m.p2.wins || 0, losses: m.p2.losses || 0, streak: m.p2.streak || 0 }) || { cid: 1, rate: 1500, wins: 0, losses: 0, streak: 0 };
          cSel = [(m.p1 && m.p1.cid) || 0, (m.p2 && m.p2.cid) || 1];
          setChars();
          document.body.classList.add('spectating');
          $('specInfo').textContent = `👁 観戦中(${NET.ranked ? 'ランク' : 'カジュアル'})：${NET.p1Name} vs ${NET.p2Name}`;
          $('specBar').classList.add('open');
          $('onl').classList.remove('open');
          updateModeUI();
          return;
        }
        if ((m.t === 'spec_state' || m.t === 'spectate_state') && NET.spectate) {
          NET.specLastAt = performance.now();
          applySpectateState(m.st);
          return;
        }
        if (m.t === 'spectate_end') {
          NET.spectate = 0;
          document.body.classList.remove('spectating');
          $('specBar').classList.remove('open');
          resetTrainingPos(1);
          if (NET.ws && NET.ws.readyState === 1) {
            NET.inLobby = 1;
            NET.ws.send(JSON.stringify({ t: 'lobby_join', name: NET.myName, cid: NET.myCid, pid: PLAYER_AUTH.pid, sec: PLAYER_AUTH.sec }));
            openOnlineModal();
            updateModeUI(m.msg || '対戦が終了しました（ロビーに戻りました）');
          } else {
            stopNetMatch(m.msg || '対戦が終了しました');
          }
          return;
        }
        if (m.t === 'stats_update') {
          if (m.ranked !== undefined) NET.ranked = m.ranked ? 1 : 0;
          if (m.p1Stats) NET.p1Stats = m.p1Stats;
          if (m.p2Stats) NET.p2Stats = m.p2Stats;
          if (m.settled) {
            NET.lastRateResult = m;
            renderResultRateBox();
          }
          return;
        }
        if (m.t === 'waiting') {
          updateModeUI(cableMode
            ? 'Type-C接続待機中... もう1台の端末でURLを開くと自動開始します'
            : '対戦相手を自動検索中... 友達が「ネット対戦」を押すと即開始します');
          return;
        }
        if (m.t === 'joined') {
          if (NET.inRankQueue) { stopRankQueueUI(1); se('fight'); }
          NET.inLobby = 0;
          NET.pendingTargetName = '';
          NET.ranked = m.ranked ? 1 : 0;
          NET.lastRateResult = null;
          $('chalModal').classList.remove('open');
          if (m.p1Stats) NET.p1Stats = m.p1Stats;
          if (m.p2Stats) NET.p2Stats = m.p2Stats;
          renderLobbyList();
          myRole = Number(m.role) || 1;
          if (myRole === 2) {
            startNetPing();
            wrap.send({ t: 'hello', cid: NET.myCid, dly: NET.delay, ver: GAME_VER, name: NET.myName, vis: getVisSlot(1, NET.myCid), neo: getNeoSlotCfg(1) });
          }
          return;
        }
        if (m.t === 'peer_joined') {
          startNetPing();
          updateModeUI('相手を発見！対戦を開始します...');
          return;
        }
        if (m.t === 'peer_left') {
          if (NET.active) stopNetMatch('相手が切断しました');
          return;
        }
        if (m.t === 'in' || m.t === 'ping' || m.t === 'pong') {
          onInMsg(m);
          return;
        }
        if (m.t === 'chk' || m.t === 'rs') { onSyncMsg(m); return }
        if (m.t === 'badver') { stopNetMatch('相手とゲームのバージョンが違います（自分: v' + GAME_VER + '）。両方の端末でページを再読込してください（キャッシュ削除）'); return }
        if (m.t === 'hello' && myRole === 1) {
          if (m.ver !== GAME_VER) { wrap.send({ t: 'badver' }); stopNetMatch('相手とゲームのバージョンが違います（自分: v' + GAME_VER + '）。両方の端末でページを再読込してください（キャッシュ削除）'); return }
          const dly = cableMode ? 0 : Math.max(NET.delay, Number(m.dly) || 0);
          const mid = newMid();
          NET.p1Name = NET.myName; NET.p2Name = String(m.name || '名無し').slice(0, 12);
          NET_VIS.p1 = getVisSlot(1, NET.myCid); NET_VIS.p2 = m.vis || null;
          NET_NEO.p1 = sanitizeNeoCfg(getNeoSlotCfg(1)); NET_NEO.p2 = m.neo ? sanitizeNeoCfg(m.neo) : null;
          wrap.send({ t: 'start', c1: NET.myCid, c2: Number(m.cid) || 0, n1: NET.p1Name, n2: NET.p2Name, v1: NET_VIS.p1, v2: NET_VIS.p2, nCfg1: NET_NEO.p1, nCfg2: NET_NEO.p2, dly, mid, ver: GAME_VER });
          startNetMatch(1, NET.myCid, Number(m.cid) || 0, dly, mid);
          return;
        }
        if (m.t === 'start' && myRole === 2) {
          if (m.ver !== GAME_VER) { stopNetMatch('相手とゲームのバージョンが違います（自分: v' + GAME_VER + '）。両方の端末でページを再読込してください（キャッシュ削除）'); return }
          NET.p1Name = String(m.n1 || '1P').slice(0, 12); NET.p2Name = String(m.n2 || '2P').slice(0, 12);
          NET_VIS.p1 = m.v1 || null; NET_VIS.p2 = m.v2 || getVisSlot(1, NET.myCid);
          NET_NEO.p1 = m.nCfg1 ? sanitizeNeoCfg(m.nCfg1) : null; NET_NEO.p2 = m.nCfg2 ? sanitizeNeoCfg(m.nCfg2) : sanitizeNeoCfg(getNeoSlotCfg(1));
          startNetMatch(2, Number(m.c1) || 0, Number(m.c2) || 0, Number(m.dly) || 0, Number(m.mid) || 1);
          return;
        }
        if (m.t === 'rematch_req') {
          NET.rematchPeer = 1;
          if (m.cid !== undefined) NET.peerRematchCid = Number(m.cid);
          if (m.vis) { if (NET.side === 1) NET_VIS.p2 = m.vis; else NET_VIS.p1 = m.vis; }
          if (m.neo) { if (NET.side === 1) NET_NEO.p2 = sanitizeNeoCfg(m.neo); else NET_NEO.p1 = sanitizeNeoCfg(m.neo); }
          if (NET.rematchSelf && NET.side === 1) {
            const mid = newMid();
            const nc1 = NET.myCid, nc2 = NET.peerRematchCid >= 0 ? NET.peerRematchCid : cSel[1];
            NET_VIS.p1 = getVisSlot(1, nc1);
            NET_NEO.p1 = sanitizeNeoCfg(getNeoSlotCfg(1));
            wrap.send({ t: 'rematch_go', c1: nc1, c2: nc2, v1: NET_VIS.p1, v2: NET_VIS.p2, nCfg1: NET_NEO.p1, nCfg2: NET_NEO.p2, dly: NET.delay, mid });
            startNetMatch(1, nc1, nc2, NET.delay, mid);
          } else {
            msg = '相手が再戦を希望（画面タップで承諾）';
          }
          return;
        }
        if (m.t === 'rematch_go') {
          if (m.v1) NET_VIS.p1 = m.v1;
          if (m.v2) NET_VIS.p2 = m.v2;
          if (m.nCfg1) NET_NEO.p1 = sanitizeNeoCfg(m.nCfg1);
          if (m.nCfg2) NET_NEO.p2 = sanitizeNeoCfg(m.nCfg2);
          startNetMatch(NET.side, Number(m.c1) || 0, Number(m.c2) || 0, Number(m.dly) || NET.delay, Number(m.mid) || 1);
          return;
        }
      };
      ws.onclose = () => {
        if (NET.ws === ws) {
          NET.presenceConnected = 0;
          NET.onlineUsers = [];
          stopRankQueueUI(1);
          renderOnlineUsersUI();
        }
        if (NET.active) stopNetMatch('サーバーから切断されました');
        else if (NET.ws === ws && NET.inLobby) updateModeUI('接続が終了しました（ローカルサーバーが起動しているか確認してください）');
      };
      ws.onerror = () => {
        if (cableMode) {
          updateModeUI('Type-Cサーバーに接続できません。ws_server_2.js が起動しているか確認してください。');
        } else {
          updateModeUI('サーバー接続エラー：URLを確認してください');
        }
      };
    }

    function getPreferredWsUrl() {
      let customWs = (netWsUrlInp && netWsUrlInp.value || '').trim();
      try { if (!customWs) customWs = (new URLSearchParams(location.search).get('ws') || '').trim() } catch (e) { }
      if (!customWs) customWs = DEFAULT_NET_WS_URL;
      if (!customWs && (location.protocol === 'http:' || location.protocol === 'https:') && !location.hostname.endsWith('github.io')) {
        const wsProto = location.protocol === 'https:' ? 'wss:' : 'ws:';
        customWs = `${wsProto}//${location.host}`;
      }
      return customWs;
    }

    function startNetQuickMatch() {
      if (NET.inRankQueue) cancelRandomRankQueue();
      const customWs = getPreferredWsUrl();
      if (customWs) {
        if (NET.ws && NET.ws.readyState === 1 && NET.mode === 'ws' && !NET.active) {
          NET.inLobby = 1;
          NET.ws.send(JSON.stringify({ t: 'lobby_join', name: NET.myName, cid: NET.myCid, pid: PLAYER_AUTH.pid, sec: PLAYER_AUTH.sec }));
          sendPresenceUpdate();
          updateModeUI('ロビーに入室しました！相手を選んで対戦を開始できます');
          renderLobbyList();
          return;
        }
        NET._pendingConnectAction = 'lobby';
        connectViaWsQuick(customWs, false);
        return;
      }

      if (typeof Peer === 'undefined') {
        updateModeUI('PeerJSの読み込みに失敗しました。通信環境を確認してください。');
        return;
      }

      cleanupPendingConnections();
      NET.mode = 'auto';
      updateModeUI('対戦相手を探しています（番号入力は不要です）...');

      const hostPeer = new Peer(QUICK_LOBBY_PEER_ID, { debug: 0 });
      NET.peer = hostPeer;

      hostPeer.on('open', () => {
        updateModeUI('マッチング待機中... 相手が「ネット対戦」を押すと自動で始まります！');
      });

      hostPeer.on('connection', conn => {
        if (conn.label === 'in') { bindInConn(conn); return }
        if (NET.conn && NET.conn.open) { conn.close(); return }
        bindNetConn(conn, true);
      });

      hostPeer.on('error', err => {
        if (err && err.type === 'unavailable-id') {
          try { hostPeer.destroy() } catch (e) { }
          updateModeUI('待機中の相手を発見！自動接続しています...');

          const guestPeer = new Peer({ debug: 0 });
          NET.peer = guestPeer;
          guestPeer.on('open', () => {
            const cMain = guestPeer.connect(QUICK_LOBBY_PEER_ID, { reliable: true, serialization: 'json', label: 'main' });
            const cIn = guestPeer.connect(QUICK_LOBBY_PEER_ID, { reliable: false, serialization: 'json', label: 'in' });
            bindInConn(cIn);
            bindNetConn(cMain, false);
          });
          guestPeer.on('error', e2 => {
            updateModeUI('接続に失敗しました（' + (e2.type || e2) + '）。もう一度押してください。');
          });
        } else {
          updateModeUI('通信エラー（' + (err.type || err) + '）。もう一度ボタンを押してください。');
        }
      });
    }

    function startCableQuickMatch() {
      const locHost = location.host || 'localhost:8080';
      const wsProto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      const defaultCableUrl = (location.protocol === 'file:')
        ? 'ws://localhost:8080'
        : `${wsProto}//${locHost}`;
      connectViaWsQuick(defaultCableUrl, true);
    }

    $('btnNetQuick').addEventListener('pointerdown', startNetQuickMatch);
    $('btnCableQuick').addEventListener('pointerdown', startCableQuickMatch);

    function requestNetRematch() {
      if (!NET.active) return;
      NET.rematchSelf = 1;
      const myRemVis = getVisSlot(1, NET.myCid);
      const myRemNeo = sanitizeNeoCfg(getNeoSlotCfg(1));
      sendNet({ t: 'rematch_req', cid: NET.myCid, vis: myRemVis, neo: myRemNeo });
      if (NET.rematchPeer) {
        if (NET.side === 1) {
          const mid = newMid();
          const nc1 = NET.myCid, nc2 = NET.peerRematchCid >= 0 ? NET.peerRematchCid : cSel[1];
          NET_VIS.p1 = myRemVis;
          NET_NEO.p1 = myRemNeo;
          sendNet({ t: 'rematch_go', c1: nc1, c2: nc2, v1: NET_VIS.p1, v2: NET_VIS.p2, nCfg1: NET_NEO.p1, nCfg2: NET_NEO.p2, dly: NET.delay, mid });
          startNetMatch(1, nc1, nc2, NET.delay, mid);
        } else {
          msg = 'ホストの開始を待機中...';
        }
      } else {
        msg = '再戦リクエスト送信済み（相手待ち）';
      }
    }

    $('oRematchBtn').addEventListener('pointerdown', () => { $('onl').classList.remove('open'); requestNetRematch() });
    $('oBackLobbyBtn').addEventListener('pointerdown', () => {
      if (NET.ws && NET.ws.readyState === 1) {
        NET.active = 0; NET.side = 0; NET.inLobby = 1;
        resetTrainingPos(1);
        NET.ws.send(JSON.stringify({ t: 'lobby_join', name: NET.myName, cid: NET.myCid, pid: PLAYER_AUTH.pid, sec: PLAYER_AUTH.sec }));
        sendPresenceUpdate();
        updateModeUI('ロビーに戻りました！相手を選んで対戦できます');
        renderLobbyList();
      } else {
        stopNetMatch();
        startNetQuickMatch();
      }
    });
    $('btnLobbyLeave').addEventListener('pointerdown', () => stopNetMatch('ロビーから退出しました'));
    $('oDiscBtn').addEventListener('pointerdown', () => {
      if (LOCAL_VS.active) stopLocal2P(0);
      else stopNetMatch();
    });

    // 対戦申し込みの承諾 / 拒否ボタン
    $('chalAcceptBtn').addEventListener('pointerdown', () => {
      $('chalModal').classList.remove('open');
      if (NET.ws && NET.ws.readyState === 1) {
        NET.ws.send(JSON.stringify({ t: 'lobby_challenge_res', accept: true }));
      }
    });
    $('chalDeclineBtn').addEventListener('pointerdown', () => {
      $('chalModal').classList.remove('open');
      if (NET.ws && NET.ws.readyState === 1) {
        NET.ws.send(JSON.stringify({ t: 'lobby_challenge_res', accept: false }));
      }
    });

    // 観戦用状態の送信（1P側）・反映（観戦者側）
    function sendSpectateState() {
      if (!NET.active || NET.side !== 1 || !NET.ws || NET.ws.readyState !== 1) return;
      const packP = q => ({
        x: Math.round(q.x), y: Math.round(q.y), f: q.f, hp: q.hp, rhp: q.rhp, maxHp: q.maxHp || 10000, armFlash: q.armFlash || 0, g: q.g,
        s: q.s, t: q.t, dnMax: q.dnMax, fr: q.fr, cid: q.cid, c: q.c, n: q.n,
        cr: q.cr, stock: q.stock, boomLv: q.boomLv || 0, evoT: q.evoT || 0, pop: q.pop, popT: q.popT, cd: q.cd, dn: q.dn, cs: q.cs, pun: q.pun,
        exGlow: q.exGlow, mKey: q.m ? q.m.k : null, thType: q.thType, thDur: q.thDur, thDir: q.thDir, thWin: q.thWin, w: q.w, cf: q.cf
      });
      const st = {
        P: packP(P), E: packP(E),
        fbs: fbs.map(b => ({ oId: b.o === P ? 1 : 2, kind: b.kind, x: Math.round(b.x), y: Math.round(b.y), dir: b.dir, wait: b.wait })),
        rw: [rw[0], rw[1]], v1: NET_VIS.p1, v2: NET_VIS.p2, nCfg1: NET_NEO.p1, nCfg2: NET_NEO.p2, T, ph, msg, endType, winSide, cutT, cutTxt, cutCol, cutSide, cutCid, goT, pnT, FR
      };
      NET.ws.send(JSON.stringify({ t: 'spec_state', st }));
    }

    function applySpectateState(st) {
      if (!st) return;
      if (st.nCfg1) NET_NEO.p1 = sanitizeNeoCfg(st.nCfg1);
      if (st.nCfg2) NET_NEO.p2 = sanitizeNeoCfg(st.nCfg2);
      const applyP = (dst, src, nCfg) => {
        if (!src) return;
        if (dst.cid !== src.cid) { dst.cid = src.cid; dst.c = CHARS[src.cid].col; }
        if (src.cid === NEO_CID) {
          const sc = sanitizeNeoCfg(nCfg || dst.neoCfg);
          dst.neoCfg = sc;
          dst.neoProf = buildNeoProfile(sc);
        } else {
          dst.neoCfg = null;
          dst.neoProf = null;
        }
        Object.assign(dst, src);
        const mt = getMoveTable(dst);
        dst.m = src.mKey ? mt[src.mKey] : null;
      };
      applyP(P, st.P, NET_NEO.p1); applyP(E, st.E, NET_NEO.p2);
      cSel = [P.cid, E.cid];
      fbs = (st.fbs || []).map(b => ({ o: b.oId === 2 ? E : P, kind: b.kind, x: b.x, y: b.y, dir: b.dir, wait: b.wait }));
      if (st.rw) rw = [st.rw[0], st.rw[1]];
      if (st.v1) NET_VIS.p1 = st.v1;
      if (st.v2) NET_VIS.p2 = st.v2;
      T = st.T; ph = st.ph; msg = st.msg; endType = st.endType; winSide = st.winSide;
      cutT = st.cutT; cutTxt = st.cutTxt; cutCol = st.cutCol; cutSide = st.cutSide; cutCid = st.cutCid || 0;
      goT = st.goT; pnT = st.pnT; FR = st.FR;
    }

    $('btnSpecLeave').addEventListener('pointerdown', () => {
      NET.spectate = 0;
      document.body.classList.remove('spectating');
      $('specBar').classList.remove('open');
      resetTrainingPos(1);
      if (NET.ws && NET.ws.readyState === 1) {
        NET.inLobby = 1;
        NET.ws.send(JSON.stringify({ t: 'lobby_spectate_leave' }));
        openOnlineModal();
        updateModeUI('ロビーに戻りました');
      } else {
        stopNetMatch();
      }
    });

    // リザルト画面のレート変動表示＆クイックボタン制御
    function renderResultRateBox() {
      const box = $('resRateBox');
      if (!box) return;
      if (!NET.active || NET.mode !== 'ws') {
        box.style.display = 'none';
        return;
      }
      box.style.display = 'block';
      const r = NET.lastRateResult;
      if (!r) {
        box.innerHTML = NET.ranked
          ? '<span style="color:#ffd34d">🏆 ランク戦：キャラ別レートを集計中...</span>'
          : '<span style="color:#38d9a9">☕ カジュアル戦（レート変動なし）</span>';
        return;
      }
      if (!r.ranked) {
        box.innerHTML = '<span style="color:#38d9a9">☕ カジュアル戦（レート変動なし）</span>';
        return;
      }
      if (r.rateMsg) {
        box.innerHTML = `<span style="color:#b8bfd8">🏆 ランク戦：${escHtml(r.rateMsg)}</span>`;
        return;
      }
      const mySt = NET.side === 1 ? r.p1Stats : r.p2Stats;
      if (!mySt) return;
      const cName = (CHARS[mySt.cid] && CHARS[mySt.cid].name) || '';
      const prevR = mySt.prevRate !== undefined ? mySt.prevRate : mySt.rate;
      const curR = mySt.rate;
      const d = Number(mySt.delta) || 0;
      const dStr = d > 0 ? `+${d}` : `${d}`;
      const dCol = d > 0 ? '#38d9a9' : d < 0 ? '#ff6b6b' : '#b8bfd8';
      const prevRk = getRankInfo(prevR);
      const curRk = getRankInfo(curR);
      const ttl = getTitleForStats(mySt);
      const rankUp = curRk.tier > prevRk.tier ? ` <b style="color:#ffd34d">🎉 ${curRk.name}昇格！</b>` : '';
      const rSum = getRankedSummary();
      const unlockedNow = getRankRewardUnlockCount(Math.max(0, rSum.matches - 1), rSum.matches);
      const unlockBanner = unlockedNow.length ? `<div style="color:#38d9a9;font-weight:bold;margin-top:2px">🎁 NEWスキン解放：${escHtml(unlockedNow.join(' / '))}（🎨 見た目で装備可能）</div>` : '';
      box.innerHTML = `<div>🏆 <b>${escHtml(cName)}</b> レート：${prevR} → <b style="color:#fff">${curR}</b> <b style="color:${dCol}">(${dStr})</b><span class="rank-pill" style="color:${curRk.col}">${curRk.name}</span><span class="title-pill" style="color:${ttl.col}">${ttl.name}</span>${rankUp}</div>
        <div style="font-size:11px;color:#b8bfd8">${mySt.wins}勝${mySt.losses}敗 / 最高レート ${mySt.maxRate}${mySt.streak >= 2 ? ` / 🔥${mySt.streak}連勝` : ''} / ランク累計 ${rSum.matches}戦</div>${unlockBanner}`;
    }

    function syncLocal2PResUI() {
      document.querySelectorAll('#resL1Row .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.l1cid) === NET.myCid));
      const c2Val = LOCAL_VS.c2Rand ? -1 : LOCAL_VS.c2;
      document.querySelectorAll('#resL2Row .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.l2cid) === c2Val));
      document.querySelectorAll('#oCharRow .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.cid) === NET.myCid));
      document.querySelectorAll('#resVsModeRow .obtn[data-rvsmode]').forEach(b => {
        b.classList.toggle('sel', b.dataset.rvsmode === (LOCAL_VS.vsCpu ? 'cpu' : 'pvp'));
      });
      const cpuGrp = $('resCpuLvGrp');
      if (cpuGrp) cpuGrp.style.display = LOCAL_VS.vsCpu ? 'inline-flex' : 'none';
      const cpuLvTxt = $('resCpuLvTxt');
      if (cpuLvTxt) cpuLvTxt.textContent = CPU_LV_LABELS[LOCAL_VS.cpuLv] || ('Lv.' + LOCAL_VS.cpuLv);
      const l1Lbl = $('resL1Lbl');
      const l2Lbl = $('resL2Lbl');
      const hint = $('resLocalHint');
      if (LOCAL_VS.vsCpu) {
        if (l1Lbl) l1Lbl.textContent = '1Pキャラ（A/D・←/→・パッド←→）';
        if (l2Lbl) { l2Lbl.style.color = '#ff922b'; l2Lbl.textContent = 'CPUキャラ（W/S・↑/↓・パッド↑↓）'; }
        if (hint) hint.textContent = 'P(J) ／ パッドP・Start ／ Enter で即再戦';
      } else {
        if (l1Lbl) l1Lbl.textContent = '1Pキャラ（A/D・パッド1←→）';
        if (l2Lbl) { l2Lbl.style.color = '#ff6b6b'; l2Lbl.textContent = '2Pキャラ（←/→・パッド2←→）'; }
        if (hint) hint.textContent = '1P: P(J) ／ 2P: P(Z) ／ パッドP・Start ／ Enter で即再戦';
      }
    }

    function renderResultWinnerBanner() {
      const wb = $('resWinBanner');
      if (!wb) return;
      const mWin = rw[0] > rw[1] ? 0 : rw[1] > rw[0] ? 1 : winSide;
      if (mWin !== 0 && mWin !== 1) {
        wb.innerHTML = `<div style="text-align:center;padding:6px 10px;border-radius:9px;background:rgba(24,28,44,.9);border:1px solid #5c6484">
          <div style="font-size:16px;font-weight:900;color:#ffe250">⚔ DRAW GAME（引き分け）</div>
          <div style="font-size:11.5px;color:#b8bfd8">ROUND SCORE: ${rw[0]} - ${rw[1]}</div>
        </div>`;
        return;
      }
      const wf = mWin === 0 ? P : E;
      const wc = CHARS[wf.cid] || CHARS[0];
      const imgUrl = (typeof CUTIN_URLS !== 'undefined' && CUTIN_URLS[wf.cid]) ? CUTIN_URLS[wf.cid] : '';
      const isCpuWin = mWin === 1 && ((LOCAL_VS.active && LOCAL_VS.vsCpu) || (typeof STORY !== 'undefined' && STORY.active));
      const badgeTxt = mWin === 0 ? '1P' : (isCpuWin ? 'CPU' : '2P');
      const sideCol = mWin === 0 ? '#4aa3ff' : '#ff6b6b';
      const whoName = (NET.active || NET.spectate)
        ? (mWin === 0 ? (NET.p1Name || '1P') : (NET.p2Name || '2P'))
        : badgeTxt;
      let headTxt = `🏆 ${escHtml(whoName)} WIN!`;
      let headCol = '#ffd34d';
      if (NET.active && !NET.spectate) {
        const iWon = (mWin === 0 && NET.side === 1) || (mWin === 1 && NET.side === 2);
        headTxt = iWon ? `🏆 YOU WIN! (${escHtml(whoName)})` : `💀 YOU LOSE... (${escHtml(whoName)} WIN)`;
        headCol = iWon ? '#ffd34d' : '#ff8787';
      } else if (typeof STORY !== 'undefined' && STORY.active) {
        headTxt = mWin === 0 ? '🏆 VICTORY!' : '💀 DEFEAT...';
        headCol = mWin === 0 ? '#ffd34d' : '#ff8787';
      }
      const cCol = wc.col || sideCol;
      wb.innerHTML = `<div class="res-win-card${mWin === 1 ? ' side-p2' : ''}" style="border-color:${cCol}">
        ${imgUrl ? `<div class="res-win-art-wrap" style="border-color:${cCol}">
          <img src="${imgUrl}" alt="${escHtml(wc.fullName || wc.name)}">
          <span class="res-win-side-pill" style="background:${sideCol}">${badgeTxt}</span>
        </div>` : ''}
        <div class="res-win-meta">
          <div style="font-size:15.5px;font-weight:900;color:${headCol};line-height:1.25;text-shadow:0 2px 6px rgba(0,0,0,.7)">${headTxt}</div>
          <div style="font-size:13.5px;font-weight:800;color:#fff;margin-top:3px">${escHtml(wc.fullName || wc.name)}</div>
          <div style="font-size:11px;color:#cbd5e1;margin-top:1px">${escHtml(wc.title || '')}</div>
          <div style="font-size:11px;font-weight:bold;color:${sideCol};margin-top:4px">ROUND ${rw[0]} - ${rw[1]}</div>
        </div>
      </div>`;
    }

    function showResultOverlay() {
      const ro = $('resOverlay');
      if (!ro) return;
      ro.classList.add('open');
      renderResultWinnerBanner();
      const charBox = $('resCharBox');
      const l2Box = $('resLocal2PBox');
      const lobbyBtn = $('resLobbyBtn');
      const vsCfgBtn = $('resVsCfgBtn');
      const quitBtn = $('resQuitBtn');
      const remBtn = $('resRematchBtn');
      renderResultRateBox();
      if (NET.active) {
        charBox.style.display = 'block';
        if (l2Box) l2Box.style.display = 'none';
        lobbyBtn.style.display = (NET.mode === 'ws') ? 'inline-block' : 'none';
        if (vsCfgBtn) vsCfgBtn.style.display = 'none';
        if (quitBtn) quitBtn.textContent = '🚪 終了';
        if (remBtn) {
          remBtn.textContent = NET.mode === 'ws'
            ? (NET.ranked ? '🔄 そのまま再戦 (ランク)' : '🔄 そのまま再戦 (カジュアル)')
            : '🔄 そのまま再戦';
        }
        renderMyCharRateUI();
        document.querySelectorAll('#resCharRow .obtn').forEach(b => {
          b.classList.toggle('sel', Number(b.dataset.rcid) === NET.myCid);
        });
      } else if (typeof STORY !== 'undefined' && STORY.active) {
        charBox.style.display = 'none';
        if (l2Box) l2Box.style.display = 'none';
        lobbyBtn.style.display = 'none';
        if (vsCfgBtn) vsCfgBtn.style.display = 'none';
        const wonMatch = rw[0] >= TUNE.roundsToWin;
        const rateBox = $('resRateBox');
        if (rateBox) {
          rateBox.style.display = 'block';
          const stg = STORY_ROUTES[STORY.cid].stages[STORY.stageIdx];
          rateBox.innerHTML = wonMatch
            ? `<div style="color:#ffd34d;font-weight:bold">📖 第${STORY.stageIdx + 1}/${STORY_ROUTES[STORY.cid].stages.length}章 勝利！ — ${escHtml(stg.place)}</div><div style="font-size:11px;color:#cbd5e1">相手：${escHtml(CHARS[stg.foe].fullName || CHARS[stg.foe].name)}（P(J) / Enter / ボタンでイベントへ）</div>`
            : `<div style="color:#ff8787;font-weight:bold">📖 第${STORY.stageIdx + 1}/${STORY_ROUTES[STORY.cid].stages.length}章 敗北... — ${escHtml(stg.place)}</div><div style="font-size:11px;color:#cbd5e1">コンティニュー（再挑戦）で同じステージからやり直せます</div>`;
        }
        if (remBtn) remBtn.textContent = wonMatch ? (STORY.stageIdx >= STORY_ROUTES[STORY.cid].stages.length - 1 ? '✨ エンディングイベントへ ▶' : '📖 会話・次の章へ ▶') : '🔥 コンティニュー（再挑戦）';
        if (quitBtn) quitBtn.textContent = '📖 ストーリー選択へ';
      } else {
        charBox.style.display = 'none';
        if (l2Box) { l2Box.style.display = LOCAL_VS.active ? 'block' : 'none'; syncLocal2PResUI(); }
        lobbyBtn.style.display = 'none';
        if (vsCfgBtn) vsCfgBtn.style.display = LOCAL_VS.active ? 'inline-block' : 'none';
        if (quitBtn) quitBtn.textContent = LOCAL_VS.active ? '🥊 トレモへ' : '🚪 終了';
        if (remBtn) remBtn.textContent = '🔄 そのまま再戦';
      }
    }

    document.querySelectorAll('#resCharRow .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', e => {
        e.stopPropagation();
        const cid = Number(btn.dataset.rcid);
        NET.myCid = cid;
        document.querySelectorAll('#resCharRow .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.rcid) === cid));
        document.querySelectorAll('#oCharRow .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.cid) === cid));
        if (cid === NEO_CID) openNeoModal(1);
      });
    });

    document.querySelectorAll('#resVsModeRow .obtn[data-rvsmode]').forEach(btn => {
      btn.addEventListener('pointerdown', e => {
        e.stopPropagation();
        LOCAL_VS.modeAuto = 0;
        LOCAL_VS.vsCpu = btn.dataset.rvsmode === 'cpu' ? 1 : 0;
        syncLocal2PResUI();
        updateModeUI();
      });
    });
    if ($('resCpuLvMinus')) {
      $('resCpuLvMinus').addEventListener('pointerdown', e => {
        e.stopPropagation();
        LOCAL_VS.cpuLv = Math.max(1, (LOCAL_VS.cpuLv || 4) - 1);
        syncLocal2PResUI();
        updateModeUI();
        se('chg');
      });
    }
    if ($('resCpuLvPlus')) {
      $('resCpuLvPlus').addEventListener('pointerdown', e => {
        e.stopPropagation();
        LOCAL_VS.cpuLv = Math.min(8, (LOCAL_VS.cpuLv || 4) + 1);
        syncLocal2PResUI();
        updateModeUI();
        se('chg');
      });
    }
    document.querySelectorAll('#resL1Row .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', e => {
        e.stopPropagation();
        NET.myCid = Number(btn.dataset.l1cid);
        syncLocal2PResUI();
        if (NET.myCid === NEO_CID) openNeoModal(1);
      });
    });
    document.querySelectorAll('#resL2Row .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', e => {
        e.stopPropagation();
        const v = Number(btn.dataset.l2cid);
        if (v < 0) LOCAL_VS.c2Rand = 1;
        else { LOCAL_VS.c2Rand = 0; LOCAL_VS.c2 = v; }
        syncLocal2PResUI();
        if (v === NEO_CID) openNeoModal(2);
      });
    });
    if ($('resVsCfgBtn')) {
      $('resVsCfgBtn').addEventListener('pointerdown', e => {
        e.stopPropagation();
        openVs1Modal();
      });
    }

    $('resRematchBtn').addEventListener('pointerdown', e => {
      e.stopPropagation();
      $('resOverlay').classList.remove('open');
      if (NET.active) requestNetRematch();
      else if (typeof STORY !== 'undefined' && STORY.active) onStoryPrimaryAction();
      else if (LOCAL_VS.active) startLocal2PRematch();
    });
    $('resLobbyBtn').addEventListener('pointerdown', e => {
      e.stopPropagation();
      $('resOverlay').classList.remove('open');
      $('oBackLobbyBtn').dispatchEvent(new PointerEvent('pointerdown'));
      openOnlineModal();
    });
    $('resQuitBtn').addEventListener('pointerdown', e => {
      e.stopPropagation();
      $('resOverlay').classList.remove('open');
      if (typeof STORY !== 'undefined' && STORY.active) { stopStoryMode(0); openStoryModal(); }
      else if (LOCAL_VS.active) stopLocal2P(0);
      else stopNetMatch();
    });

    // スマホ用ボタンサイズ切替（標準 -> 大 -> 小）
    const PAD_SIZES = ['md', 'lg', 'sm'];
    const PAD_LABELS = { sm: '小', md: '標準', lg: '大' };
    let curPadSize = 'md';
    try {
      const savedPad = localStorage.getItem('fgt2d_pad_size');
      if (PAD_SIZES.includes(savedPad)) curPadSize = savedPad;
    } catch (e) { }
    function applyPadSize() {
      document.body.classList.remove('pad-sm', 'pad-md', 'pad-lg');
      document.body.classList.add('pad-' + curPadSize);
      const txt = 'ボタンサイズ:' + PAD_LABELS[curPadSize];
      if ($('tPadSizeBtn')) $('tPadSizeBtn').textContent = txt;
      if ($('bPadSizeMatch')) $('bPadSizeMatch').textContent = txt;
    }
    function cyclePadSize() {
      curPadSize = PAD_SIZES[(PAD_SIZES.indexOf(curPadSize) + 1) % PAD_SIZES.length];
      try { localStorage.setItem('fgt2d_pad_size', curPadSize); } catch (e) { }
      applyPadSize();
    }
    applyPadSize();
    $('tPadSizeBtn').addEventListener('pointerdown', cyclePadSize);
    $('bPadSizeMatch').addEventListener('pointerdown', cyclePadSize);

    let ARCADE_MODE = 0;
    function setArcadeMode(on) {
      ARCADE_MODE = on ? 1 : 0;
      document.body.classList.toggle('arcade', !!ARCADE_MODE);
      if ($('tArcadeBtn')) {
        $('tArcadeBtn').textContent = '🕹 筐体モード:' + (ARCADE_MODE ? 'ON' : 'OFF');
        $('tArcadeBtn').classList.toggle('sel', !!ARCADE_MODE);
      }
      if ($('bArcadeMatch')) $('bArcadeMatch').textContent = '🕹 画面パッド:' + (ARCADE_MODE ? '非表示(筐体)' : '表示');
      if ($('l2pArcadeBtn')) {
        $('l2pArcadeBtn').textContent = '🕹 筐体モード（画面パッド非表示）:' + (ARCADE_MODE ? 'ON' : 'OFF');
        $('l2pArcadeBtn').classList.toggle('sel', !!ARCADE_MODE);
      }
      if ($('vsArcadeBtn')) {
        $('vsArcadeBtn').textContent = '🕹 筐体モード（画面パッド非表示）:' + (ARCADE_MODE ? 'ON' : 'OFF');
        $('vsArcadeBtn').classList.toggle('sel', !!ARCADE_MODE);
      }
    }
    $('tArcadeBtn').addEventListener('pointerdown', () => setArcadeMode(!ARCADE_MODE));
    $('bArcadeMatch').addEventListener('pointerdown', () => setArcadeMode(!ARCADE_MODE));
    $('l2pArcadeBtn').addEventListener('pointerdown', () => setArcadeMode(!ARCADE_MODE));
    if ($('vsArcadeBtn')) $('vsArcadeBtn').addEventListener('pointerdown', () => setArcadeMode(!ARCADE_MODE));

    // キーボード・ゲームパッド設定モーダル
    const KC_ACTIONS = [
      ['P', 'P（パンチ）'],
      ['K', 'K（キック）'],
      ['S', 'SP（必殺技）'],
      ['T', '投げ'],
      ['X', 'EX'],
      ['SYS', 'S（GB/切り返し）'],
      ['SUP', '超必殺技']
    ];
    let kcListening = null; // { kind: 'key'|'pad', act: string }

    function renderKcList() {
      const el = $('kcList');
      if (!el) return;
      el.innerHTML = KC_ACTIONS.map(([act, label]) => {
        const kTxt = KEY_MAP[act] || '未設定';
        const pTxt = 'Btn ' + PAD_MAP[act];
        const kWait = kcListening && kcListening.kind === 'key' && kcListening.act === act;
        const pWait = kcListening && kcListening.kind === 'pad' && kcListening.act === act;
        return `<div class="lobby-item">
          <div><b>${label}</b></div>
          <div style="display:flex;gap:6px">
            <button class="obtn ${kWait ? 'sel' : ''}" data-kckey="${act}" style="padding:4px 8px;font-size:11px">${kWait ? 'キー入力待ち...' : '⌨ ' + kTxt}</button>
            <button class="obtn ${pWait ? 'sel' : ''}" data-kcpad="${act}" style="padding:4px 8px;font-size:11px">${pWait ? 'パッド入力待ち...' : '🎮 ' + pTxt}</button>
          </div>
        </div>`;
      }).join('');
      el.querySelectorAll('button[data-kckey]').forEach(b => {
        b.addEventListener('pointerdown', () => {
          kcListening = { kind: 'key', act: b.dataset.kckey };
          $('kcPrompt').textContent = '⌨ キーボードの好きなキーを押してください...';
          renderKcList();
        });
      });
      el.querySelectorAll('button[data-kcpad]').forEach(b => {
        b.addEventListener('pointerdown', () => {
          kcListening = { kind: 'pad', act: b.dataset.kcpad };
          $('kcPrompt').textContent = '🎮 コントローラーの好きなボタンを押してください...';
          renderKcList();
        });
      });
    }

    function openKeyCfgModal() {
      $('tb').classList.remove('open');
      $('trn').classList.remove('open');
      kcListening = null;
      renderKcList();
      $('kcModal').classList.add('open');
    }
    $('tKeyCfgBtn').addEventListener('pointerdown', openKeyCfgModal);
    $('tSpriteLoadBtn').addEventListener('pointerdown', () => $('tSpriteFile').click());
    $('tSpriteFile').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        SPRITES[cSel[0]] = buildCharSprite(img);
        URL.revokeObjectURL(url);
        $('trn').classList.remove('open');
        pop(P, '画像テスト適用！');
      };
      img.src = url;
      e.target.value = '';
    });
    $('tSpriteClearBtn').addEventListener('pointerdown', () => {
      SPRITES[cSel[0]] = null;
      pop(P, '標準ドット絵に戻しました');
    });
    $('bKeyCfgMatch').addEventListener('pointerdown', openKeyCfgModal);

    // ===== 見た目・装備・カラー設定モーダル制御 =====
    let visEditSide = 1, visEditCid = 0;
    function drawVisPreview() {
      const cv = $('visPreview');
      if (!cv) return;
      const cx = cv.getContext('2d');
      cx.clearRect(0, 0, cv.width, cv.height);
      cx.fillStyle = '#0d0e14';
      cx.fillRect(0, 0, cv.width, cv.height);
      cx.fillStyle = '#232738';
      cx.fillRect(0, 110, cv.width, 22);
      const cfg = getVisSlot(visEditSide, visEditCid);
      const dummyP = mk(0, visEditCid);
      const po = getPose(dummyP);
      const rVis = resolveVis(cfg, visEditCid, false);
      // 左側：実寸（1x）立ち姿プレビュー
      cx.save();
      cx.translate(142, 110);
      cx.lineCap = 'round'; cx.lineJoin = 'round';
      cx.fillStyle = 'rgba(0,0,0,.4)';
      cx.beginPath(); cx.ellipse(0, 0, 26, 5, 0, 0, 7); cx.fill();
      drawTricksterStockOrbs(cx, dummyP, po, true);
      drawFighterGraphic(cx, dummyP, po, rVis, rVis.color, true);
      cx.restore();
      // 右側：2倍ズームアップバストアップ確認枠（顔・髪・頭装備・胴体のドットディテールが見やすい拡大枠）
      cx.save();
      cx.fillStyle = '#141724';
      cx.strokeStyle = '#32384f';
      cx.lineWidth = 1;
      cx.beginPath();
      cx.rect(256, 24, 154, 102);
      cx.fill(); cx.stroke();
      cx.clip();
      cx.translate(330, 214);
      cx.scale(2, 2);
      cx.imageSmoothingEnabled = false;
      drawTricksterStockOrbs(cx, dummyP, po, true);
      drawFighterGraphic(cx, dummyP, po, rVis, rVis.color, true);
      cx.restore();
      cx.fillStyle = '#7e86a6'; cx.font = 'bold 9.5px system-ui'; cx.textAlign = 'right';
      cx.fillText('🔍 2x拡大', 404, 36);
      cx.fillStyle = '#b8bfd8'; cx.font = 'bold 11px system-ui'; cx.textAlign = 'left';
      const stEntry = VIS_STYLES.find(x => x[0] === rVis.style);
      cx.fillText(`${visEditSide === 1 ? '1P' : '2P'}：${CHARS[visEditCid].name} [${stEntry ? stEntry[1] : '標準ドット'}]`, 10, 17);
      if (visEditCid === 2) {
        cx.fillStyle = '#e5b8ff'; cx.textAlign = 'right';
        cx.fillText('背面ブーメラン(弾数表示)：標準搭載', cv.width - 10, 17);
      }
    }
    function renderVisBtnRow(elId, items, curVal, onPick, rankedMatches) {
      const el = $(elId);
      if (!el) return;
      el.innerHTML = items.map(([k, lbl, req]) => {
        const need = req || 0;
        const locked = need > 0 && rankedMatches < need;
        const txt = locked ? `🔒 ${lbl} (${need}戦)` : lbl;
        return `<button class="vbtn${curVal === k ? ' sel' : ''}${locked ? ' locked' : ''}" data-vk="${k}" data-req="${need}">${txt}</button>`;
      }).join('');
      el.querySelectorAll('.vbtn').forEach(b => {
        b.addEventListener('pointerdown', () => {
          const need = Number(b.dataset.req) || 0;
          if (need > 0 && rankedMatches < need) {
            const uEl = $('visUnlockInfo');
            if (uEl) uEl.innerHTML = `🔒 ランクマッチ累計 <b>${need}戦</b> で解放されます（現在 ${rankedMatches}戦 ／ あと ${need - rankedMatches}戦）`;
            return;
          }
          onPick(b.dataset.vk);
        });
      });
    }
    function syncVisModal() {
      const cfg = getVisSlot(visEditSide, visEditCid);
      const cid = visEditCid;
      const d = CHAR_VIS_DEFAULTS[cid] || CHAR_VIS_DEFAULTS[0];
      const activeCol = cfg.color || CHARS[cid].col;
      const activeAcc = cfg.accCol || d.accCol;
      const rSum = getRankedSummary();
      const rm = rSum.matches;
      const uEl = $('visUnlockInfo');
      if (uEl) {
        const nextGoal = [1, 5, 15, 30, 50].find(n => rm < n);
        uEl.innerHTML = nextGoal
          ? `🏆 ランクマッチ累計：<b>${rm}戦</b>（${rSum.wins}勝） ／ 次の限定スキン解放まであと <b>${nextGoal - rm}戦</b>（1/5/15/30/50戦で解放）`
          : `🏆 ランクマッチ累計：<b>${rm}戦</b>（${rSum.wins}勝） ／ 全ランク限定スキン解放済み！`;
      }
      document.querySelectorAll('#visSideRow .vbtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.vside) === visEditSide));
      document.querySelectorAll('#visCharRow .vbtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.vcid) === cid));

      renderVisBtnRow('visStyleRow', VIS_STYLES, cfg.style || 'classic', v => { cfg.style = v; saveVisCfg(); syncVisModal(); }, rm);
      renderVisBtnRow('visHeadRow',  VIS_HEADS,  cfg.head  || 'auto',    v => { cfg.head  = v; saveVisCfg(); syncVisModal(); }, rm);
      renderVisBtnRow('visBackRow',  VIS_BACKS,  cfg.back  || 'auto',    v => { cfg.back  = v; saveVisCfg(); syncVisModal(); }, rm);
      renderVisBtnRow('visHandRow',  VIS_HANDS,  cfg.hand  || 'auto',    v => { cfg.hand  = v; saveVisCfg(); syncVisModal(); }, rm);
      renderVisBtnRow('visAuraRow',  VIS_AURAS,  cfg.aura  || 'auto',    v => { cfg.aura  = v; saveVisCfg(); syncVisModal(); }, rm);

      $('visColorPicker').value = /^#[0-9a-f]{6}$/i.test(activeCol) ? activeCol : '#4aa3ff';
      const row = $('visColorRow');
      row.innerHTML = VIS_PRESETS.map(pr => {
        const bg = pr.col || CHARS[cid].col;
        const locked = (pr.reqRank || 0) > rm;
        const isSel = (cfg.color || '') === pr.col;
        const ttlTxt = locked ? `🔒 ${pr.name}（ランク${pr.reqRank}戦で解放）` : pr.name;
        return `<button class="cswatch${isSel ? ' sel' : ''}${locked ? ' locked' : ''}" data-vcol="${pr.col}" data-req="${pr.reqRank || 0}" title="${ttlTxt}" style="background:${bg}">${locked ? '🔒' : ''}</button>`;
      }).join('');
      row.querySelectorAll('.cswatch').forEach(b => {
        b.addEventListener('pointerdown', () => {
          const need = Number(b.dataset.req) || 0;
          if (need > rm) {
            if (uEl) uEl.innerHTML = `🔒 ランクマッチ累計 <b>${need}戦</b> で解放される限定カラーです（現在 ${rm}戦）`;
            return;
          }
          cfg.color = b.dataset.vcol; saveVisCfg(); syncVisModal();
        });
      });

      $('visAccPicker').value = /^#[0-9a-f]{6}$/i.test(activeAcc) ? activeAcc : '#6fe3ff';
      const aRow = $('visAccColorRow');
      aRow.innerHTML = VIS_PRESETS.map(pr => {
        const bg = pr.col || d.accCol;
        const locked = (pr.reqRank || 0) > rm;
        const isSel = (cfg.accCol || '') === pr.col;
        const ttlTxt = locked ? `🔒 ${pr.name}（ランク${pr.reqRank}戦で解放）` : pr.name;
        return `<button class="cswatch${isSel ? ' sel' : ''}${locked ? ' locked' : ''}" data-vacol="${pr.col}" data-req="${pr.reqRank || 0}" title="${ttlTxt}" style="background:${bg}">${locked ? '🔒' : ''}</button>`;
      }).join('');
      aRow.querySelectorAll('.cswatch').forEach(b => {
        b.addEventListener('pointerdown', () => {
          const need = Number(b.dataset.req) || 0;
          if (need > rm) {
            if (uEl) uEl.innerHTML = `🔒 ランクマッチ累計 <b>${need}戦</b> で解放される限定カラーです（現在 ${rm}戦）`;
            return;
          }
          cfg.accCol = b.dataset.vacol; saveVisCfg(); syncVisModal();
        });
      });
      drawVisPreview();
    }
    function openVisModal(side = 1) {
      $('tb').classList.remove('open');
      $('trn').classList.remove('open');
      visEditSide = side;
      visEditCid = side === 1 ? (NET.inLobby ? NET.myCid : cSel[0]) : cSel[1];
      syncVisModal();
      $('visModal').classList.add('open');
    }
    $('bVisBtn').addEventListener('pointerdown', e => { e.stopPropagation(); openVisModal(1); });
    $('tOpenVis').addEventListener('pointerdown', () => openVisModal(1));
    $('oOpenVisBtn').addEventListener('pointerdown', () => openVisModal(1));
    $('visCloseBtn').addEventListener('pointerdown', () => $('visModal').classList.remove('open'));
    $('visDoneBtn').addEventListener('pointerdown', () => $('visModal').classList.remove('open'));
    document.querySelectorAll('#visSideRow .vbtn').forEach(b => {
      b.addEventListener('pointerdown', () => {
        visEditSide = Number(b.dataset.vside);
        visEditCid = visEditSide === 1 ? cSel[0] : cSel[1];
        syncVisModal();
      });
    });
    document.querySelectorAll('#visCharRow .vbtn').forEach(b => {
      b.addEventListener('pointerdown', () => {
        visEditCid = Number(b.dataset.vcid);
        syncVisModal();
      });
    });
    $('visColorPicker').addEventListener('input', e => {
      const cfg = getVisSlot(visEditSide, visEditCid);
      cfg.color = e.target.value;
      saveVisCfg();
      syncVisModal();
    });
    $('visDefaultColBtn').addEventListener('pointerdown', () => {
      const cfg = getVisSlot(visEditSide, visEditCid);
      cfg.color = '';
      saveVisCfg();
      syncVisModal();
    });
    $('visAccPicker').addEventListener('input', e => {
      const cfg = getVisSlot(visEditSide, visEditCid);
      cfg.accCol = e.target.value;
      saveVisCfg();
      syncVisModal();
    });
    $('visDefaultAccBtn').addEventListener('pointerdown', () => {
      const cfg = getVisSlot(visEditSide, visEditCid);
      cfg.accCol = '';
      saveVisCfg();
      syncVisModal();
    });
    $('visRandomBtn').addEventListener('pointerdown', () => {
      const cfg = getVisSlot(visEditSide, visEditCid);
      const rm = getRankedSummary().matches;
      const pick = arr => { const ok = arr.filter(x => !(x[2] && x[2] > rm)); return ok[Math.floor(Math.random() * ok.length)][0]; };
      const pickCol = () => { const ok = VIS_PRESETS.filter(x => !(x.reqRank && x.reqRank > rm)); return ok[Math.floor(Math.random() * ok.length)].col; };
      cfg.style = pick(VIS_STYLES);
      cfg.head = pick(VIS_HEADS.slice(1));
      cfg.back = pick(VIS_BACKS.slice(1));
      cfg.hand = pick(VIS_HANDS.slice(1));
      cfg.aura = pick(VIS_AURAS.slice(1));
      cfg.color = pickCol();
      cfg.accCol = pickCol();
      saveVisCfg();
      syncVisModal();
    });
    $('visResetCharBtn').addEventListener('pointerdown', () => {
      const cfg = getVisSlot(visEditSide, visEditCid);
      Object.assign(cfg, mkVisDef());
      saveVisCfg();
      syncVisModal();
    });

    // ===== v7.0.0: ネオ・サピエンス（ミメシス・クローヴ）ボディ＆SP技カスタム画面制御 =====
    let neoEditSide = 1;
    let neoDoneCallback = null;
    const NEO_BODY_TRAITS = {
      0: '標準射程K牽制・高速歩き(3.2)',
      1: '最高速歩き(4.5)・5Pタメ技・2K→4P連携',
      2: 'ハーフハート対空(4P)・バランス通常技',
      3: '天墜脚(空中2K)・双旋5K・剛烈4P ※体力7200',
      4: 'コンパクト通常技・対空アッパー(4P)',
      5: '高体力8400・左手聖書P技＆右手巨大聖斧K技'
    };
    const NEO_SP_LABELS = [
      ['NS', '5SP（ニュートラルSP）'],
      ['FS', '6SP（前＋SP）'],
      ['DS', '2SP（下＋SP）'],
      ['BS', '4SP（後ろ＋SP）']
    ];
    function describeNeoSlotExtras(srcCid, slotKey) {
      const src = CHARS[srcCid];
      const M = src.M;
      const tags = ['EX付'];
      if (src.chKey === slotKey && src.chTo && M[src.chTo]) tags.push(`30Fタメ:${M[src.chTo].n}`);
      if (slotKey === 'NS' && M.NSP && M.NSK) tags.push('P:プレス/K:ダイブ投');
      if (slotKey === 'DS' && M.DSP) tags.push('当て身反撃付');
      if (slotKey === 'BS' && M.XBSP && M.XBSK) tags.push('EX派生 P中段/K下段');
      return tags.join('・');
    }
    function syncAllNeoQuickBars() {
      const renderBar = (elId, show, side, label) => {
        const el = $(elId);
        if (!el) return;
        if (!show) { el.style.display = 'none'; return; }
        el.style.display = 'block';
        const cfg = getNeoSlotCfg(side);
        el.innerHTML = `<div class="neo-quick-bar">
          <span>🧬 <b>${label}構成：</b>${escHtml(formatNeoSummary(cfg, false))}</span>
          <button class="vbtn" type="button" data-open-neo="${side}" style="border-color:#00e5ff;color:#7df9ff">🧬 ボディ＆SP技を変更</button>
        </div>`;
        const btn = el.querySelector('button[data-open-neo]');
        if (btn) btn.addEventListener('pointerdown', e => { e.stopPropagation(); openNeoModal(side); });
      };
      renderBar('tNeoBar1', cSel[0] === NEO_CID, 1, '1P');
      renderBar('tNeoBar2', cSel[1] === NEO_CID, 2, '2P');
      renderBar('vsNeoBar1', NET.myCid === NEO_CID, 1, '1P');
      renderBar('vsNeoBar2', !LOCAL_VS.c2Rand && LOCAL_VS.c2 === NEO_CID, 2, (typeof resolveEffectiveVsCpu === 'function' && resolveEffectiveVsCpu()) ? 'CPU' : '2P');
      renderBar('oNeoBar', NET.myCid === NEO_CID, 1, 'オンライン');
    }
    function applyNeoCfgLive() {
      saveNeoCfg();
      if (!NET.active && !LOCAL_VS.active) {
        setChars();
        resetTrainingPos(1);
      }
      syncAllNeoQuickBars();
      if ($('vs1') && $('vs1').classList.contains('open')) syncVs1Modal();
    }
    function renderNeoModal() {
      const cfg = getNeoSlotCfg(neoEditSide);
      const prof = buildNeoProfile(cfg);
      const badge = $('neoSideBadge');
      if (badge) badge.textContent = neoEditSide === 2 ? '2P / CPU カスタム' : '1P カスタム';
      const sumBox = $('neoSummaryBox');
      if (sumBox) {
        const bChar = CHARS[prof.cfg.body];
        sumBox.innerHTML = `<div><b style="color:#7df9ff">現在の模倣ステータス：</b>ベース体躯 <b>${escHtml(bChar.fullName)}</b> ／ 最大HP <b style="color:#ffe250">${prof.maxHp}</b>（元の80%） ／ 歩き速度 <b>${prof.spd}</b> ／ GB：<b>${escHtml(prof.M.GB.n)}</b>${prof.M.JDK ? ` ／ 空中↓+K：<b>${escHtml(prof.M.JDK.n)}</b>` : ''}</div>
          <div style="color:#b8f4ff;margin-top:2px">SP構成：<b>5SP</b> ${escHtml(prof.M.NS.n)} ／ <b>6SP</b> ${escHtml(prof.M.FS.n)} ／ <b>2SP</b> ${escHtml(prof.M.DS.n)} ／ <b>4SP</b> ${escHtml(prof.M.BS.n)}</div>`;
      }
      const bGrid = $('neoBodyGrid');
      if (bGrid) {
        let html = '';
        for (let bc = 0; bc < 6; bc++) {
          const ch = CHARS[bc];
          const hp80 = Math.round(((ch.maxHp || 10000) * 0.8) / 10) * 10;
          const isSel = prof.cfg.body === bc;
          html += `<button type="button" class="neo-bcard${isSel ? ' sel' : ''}" data-nbody="${bc}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <b style="color:${ch.col}">${escHtml(ch.name)}（${escHtml(ch.fullName.split('・')[0])}）</b>
              <span style="font-weight:bold;color:#ffe250">HP ${hp80}</span>
            </div>
            <div style="font-size:10.5px;color:#9fb0cc;margin-top:2px">${escHtml(NEO_BODY_TRAITS[bc] || '')}</div>
          </button>`;
        }
        bGrid.innerHTML = html;
        bGrid.querySelectorAll('button[data-nbody]').forEach(b => {
          b.addEventListener('pointerdown', () => {
            cfg.body = Number(b.dataset.nbody);
            Object.assign(cfg, sanitizeNeoCfg(cfg));
            applyNeoCfgLive();
            renderNeoModal();
            se('chg');
          });
        });
      }
      const spArea = $('neoSpArea');
      if (spArea) {
        spArea.innerHTML = NEO_SP_LABELS.map(([sk, sTitle]) => {
          let btns = '';
          for (let sc = 0; sc < 6; sc++) {
            const ch = CHARS[sc];
            const mv = ch.M[sk];
            const isSel = prof.cfg[sk] === sc;
            const exInfo = describeNeoSlotExtras(sc, sk);
            btns += `<button type="button" class="neo-sp-btn${isSel ? ' sel' : ''}" data-nslot="${sk}" data-nsrc="${sc}">
              <div><span style="color:${ch.col};font-weight:bold">[${escHtml(ch.name.replace('キャラ', ''))}]</span> <b>${escHtml(mv ? mv.n : sk)}</b></div>
              <div style="font-size:10px;color:#94a3b8">${escHtml(exInfo)}</div>
            </button>`;
          }
          return `<div class="neo-sp-row">
            <div style="font-size:11px;font-weight:bold;color:#ffd34d">${sTitle}</div>
            <div class="neo-sp-grid">${btns}</div>
          </div>`;
        }).join('');
        spArea.querySelectorAll('button[data-nslot]').forEach(b => {
          b.addEventListener('pointerdown', () => {
            const sk = b.dataset.nslot;
            cfg[sk] = Number(b.dataset.nsrc);
            Object.assign(cfg, sanitizeNeoCfg(cfg));
            applyNeoCfgLive();
            renderNeoModal();
            se('chg');
          });
        });
      }
      const doneBtn = $('neoDoneBtn');
      if (doneBtn) {
        doneBtn.textContent = neoDoneCallback ? '✅ この構成で決定して開始！' : '✅ この構成で決定';
      }
    }
    function openNeoModal(side = 1, onDone = null) {
      neoEditSide = side === 2 ? 2 : 1;
      neoDoneCallback = typeof onDone === 'function' ? onDone : null;
      renderNeoModal();
      $('neoModal').classList.add('open');
    }
    if ($('neoDoneBtn')) {
      $('neoDoneBtn').addEventListener('pointerdown', () => {
        applyNeoCfgLive();
        $('neoModal').classList.remove('open');
        se('chg');
        const cb = neoDoneCallback;
        neoDoneCallback = null;
        if (cb) cb();
      });
    }
    if ($('neoRandBtn')) {
      $('neoRandBtn').addEventListener('pointerdown', () => {
        const cfg = getNeoSlotCfg(neoEditSide);
        const r6 = () => Math.floor(Math.random() * 6);
        Object.assign(cfg, { body: r6(), NS: r6(), FS: r6(), DS: r6(), BS: r6() });
        applyNeoCfgLive();
        renderNeoModal();
        se('chg');
      });
    }
    if ($('neoPresetBalBtn')) {
      $('neoPresetBalBtn').addEventListener('pointerdown', () => {
        Object.assign(getNeoSlotCfg(neoEditSide), { body: 0, NS: 0, FS: 3, DS: 4, BS: 4 });
        applyNeoCfgLive(); renderNeoModal(); se('chg');
      });
    }
    if ($('neoPresetRushBtn')) {
      $('neoPresetRushBtn').addEventListener('pointerdown', () => {
        Object.assign(getNeoSlotCfg(neoEditSide), { body: 1, NS: 4, FS: 4, DS: 1, BS: 3 });
        applyNeoCfgLive(); renderNeoModal(); se('chg');
      });
    }
    if ($('neoPresetZoneBtn')) {
      $('neoPresetZoneBtn').addEventListener('pointerdown', () => {
        Object.assign(getNeoSlotCfg(neoEditSide), { body: 5, NS: 0, FS: 5, DS: 5, BS: 5 });
        applyNeoCfgLive(); renderNeoModal(); se('chg');
      });
    }
    if ($('neoVisOpenBtn')) {
      $('neoVisOpenBtn').addEventListener('pointerdown', () => {
        $('neoModal').classList.remove('open');
        visEditSide = neoEditSide;
        visEditCid = NEO_CID;
        syncVisModal();
        $('visModal').classList.add('open');
      });
    }
    syncAllNeoQuickBars();

    // ===== チュートリアル一覧モーダル＆ガイドバー制御 =====
    function openTutModal() {
      $('tb').classList.remove('open');
      $('trn').classList.remove('open');
      const el = $('tutLessonList');
      el.innerHTML = TUT_LESSONS.map((l, idx) => {
        const done = !!TUT.cleared[l.id];
        return `<div class="lobby-item${TUT.active && TUT.lessonIdx === idx ? ' self' : ''}">
          <div><b>${done ? '✅ ' : ''}${escHtml(l.title)}</b><div style="font-size:11px;color:#b8bfd8;margin-top:2px">${escHtml(l.steps[0].tip)}</div></div>
          <button class="obtn grn" data-tutidx="${idx}" style="padding:5px 10px;font-size:12px;flex-shrink:0">開始</button>
        </div>`;
      }).join('');
      el.querySelectorAll('button[data-tutidx]').forEach(b => {
        b.addEventListener('pointerdown', () => startTutorial(Number(b.dataset.tutidx)));
      });
      $('tutModal').classList.add('open');
    }
    $('bTutBtn').addEventListener('pointerdown', e => { e.stopPropagation(); openTutModal(); });
    $('tOpenTut').addEventListener('pointerdown', openTutModal);
    $('tutModalClose').addEventListener('pointerdown', () => $('tutModal').classList.remove('open'));
    $('tutStartFromTopBtn').addEventListener('pointerdown', () => startTutorial(0));
    $('tutClearResetBtn').addEventListener('pointerdown', () => { TUT.cleared = {}; saveTutClear(); openTutModal(); });
    $('tutPrevBtn').addEventListener('pointerdown', e => {
      e.stopPropagation();
      if (TUT.stepIdx > 0) { TUT.stepIdx--; setupTutStep(); }
      else if (TUT.lessonIdx > 0) { TUT.lessonIdx--; TUT.stepIdx = 0; setupTutStep(); }
    });
    $('tutNextBtn').addEventListener('pointerdown', e => {
      e.stopPropagation();
      const l = TUT_LESSONS[TUT.lessonIdx];
      if (TUT.stepIdx + 1 < l.steps.length) { TUT.stepIdx++; setupTutStep(); }
      else if (TUT.lessonIdx + 1 < TUT_LESSONS.length) { TUT.lessonIdx++; TUT.stepIdx = 0; setupTutStep(); }
      else { stopTutorial(0); openTutModal(); }
    });
    $('tutListBtn').addEventListener('pointerdown', e => { e.stopPropagation(); openTutModal(); });
    $('tutExitBtn').addEventListener('pointerdown', e => { e.stopPropagation(); stopTutorial(0); });
    $('kcCloseBtn').addEventListener('pointerdown', () => { kcListening = null; $('kcModal').classList.remove('open'); });
    $('kcDoneBtn').addEventListener('pointerdown', () => { kcListening = null; $('kcModal').classList.remove('open'); });
    $('kcResetBtn').addEventListener('pointerdown', () => {
      KEY_MAP = Object.assign({}, DEFAULT_KEY_MAP);
      PAD_MAP = Object.assign({}, DEFAULT_PAD_MAP);
      rebuildKb();
      try {
        localStorage.removeItem('fgt2d_key_cfg');
        localStorage.removeItem('fgt2d_pad_cfg');
      } catch (e) { }
      kcListening = null;
      $('kcPrompt').textContent = '初期設定に戻しました。';
      renderKcList();
    });

    addEventListener('keydown', e => {
      if (!kcListening || kcListening.kind !== 'key') return;
      e.preventDefault();
      e.stopPropagation();
      KEY_MAP[kcListening.act] = e.code;
      rebuildKb();
      try { localStorage.setItem('fgt2d_key_cfg', JSON.stringify(KEY_MAP)); } catch (err) { }
      kcListening = null;
      $('kcPrompt').textContent = 'キーボード割り当てを保存しました！';
      renderKcList();
    }, true);
    const dprBtns = [...document.querySelectorAll('.dpr-btn')];
    function syncDprBtns() {
      for (const b of dprBtns) b.classList.toggle('pri', Number(b.dataset.dpr) === DPR);
    }
    for (const b of dprBtns) {
      b.addEventListener('click', () => { setGraphicsDPR(Number(b.dataset.dpr)); syncDprBtns(); });
    }
    syncDprBtns();

    setInterval(() => {
      if (!kcListening || kcListening.kind !== 'pad') return;
      const pads = getConnectedPads();
      if (!pads.length) return;
      for (const pad of pads) {
        const btns = pad.buttons;
        for (let i = 0; i < btns.length; i++) {
          if (btns[i] && btns[i].pressed) {
            PAD_MAP[kcListening.act] = i;
            try { localStorage.setItem('fgt2d_pad_cfg', JSON.stringify(PAD_MAP)); } catch (err) { }
            kcListening = null;
            $('kcPrompt').textContent = `コントローラー Btn ${i} を保存しました！`;
            renderKcList();
            return;
          }
        }
      }
    }, 80);

    /* ======================= 変更内容（設定⚙ → 📝 変更内容） ======================= */
    const CHANGELOG = [
      {
        v: GAME_VER, date: '2026/12/19', items: [
          '<b>メジャーアップデート v7.0.0：7人目の新キャラクター「ミメシス・クローヴ（ネオ・サピエンス / 進化キャラ）」参戦！</b>：人体研究と模倣技術で肉体を自在に作り変え、自らを「進化者」と称して人類を見下すマッドサイエンティスト（人体実験の黒幕にして、中央政府に従順な道具として利用される皮肉な宿命を背負う男）',
          '<b>自由模倣ビルドシステム（ボディ1枠＋SP技4枠）</b>：キャラ選択直後の専用カスタム画面で、<b>6キャラからボディを1つ選択</b>（基礎体力80%・通常技・ジャンプ攻撃・移動速度・ガードブレイク・投げをコピー）し、<b>SP技4枠（5SP / 6SP / 2SP / 4SP）を同じコマンド枠から制限なしで自由組み合わせ</b>可能（EX版・派生技・30Fタメ技も自動セット／コマンド入力1.2倍は除外／通常時は模倣ペナルティとして威力80%）',
          '<b>固定超必殺技『完全進化』（4ゲージ・12秒間覚醒）</b>：発動から<b>12秒間</b>、①<b>6技目強制ダウン無効</b> ②<b>コンボ最低補正1%保証</b> ③<b>模倣80%ペナルティ完全解除（100%復元）＋ダメージ1.2倍</b>となる超覚醒強化を実装！',
          '<b>オンライン対戦同期・外見カスタム・全6章ストーリーモード対応</b>：カスタム構成はオンラインロールバック通信・観戦でも完全同期され、見た目は性能と無関係に自由カスタム可能。ミメシス視点の全6章ストーリーモードも追加しました'
        ]
      },
      {
        v: '6.3.0', date: '2026/12/18', items: [
          '<b>リザルト画面に勝者バナーを追加</b>：勝利キャラのカットイン画像・1P/2P/CPU表示・ラウンドスコアを表示（オンラインでは YOU WIN / YOU LOSE、ストーリーでは VICTORY / DEFEAT、引き分けは DRAW GAME）',
          '<b>1VS1モードモーダルに対戦カード（VSプレビュー）を追加</b>：1P・2Pのキャラ画像と名前（2Pランダム選択時は「？」表示）を確認できるようになりました',
          '<b>設定に画質（DPR）切替ボタンを追加</b>：描画解像度を設定画面から変更できます',
          '<b>超必殺（SA3）演出を強化</b>：メリル「断罪」、ロベル「ファイナル・ブレイカー」、ゼファー、ジン、ニコラスの演出を追加・調整。打撃ロック超必殺は初段で即K.O.しないよう調整しました',
          'このゲームは通常技が強すぎたのでなり短くしました(全キャラクター)',
          'そしてロベル・ルイーダのサマソヒット後の攻めが異常にリターンが出るため、ヒット後距離を離すようにしました。ノクス・ナイブスは、スラを少し弱くしました',
          '超必殺は掴み属性であってもコンボに組み込めるようにしました',
          'メリル・ホープレイズは、リーチは据え置きのため相対的に強くなっていますが、ガード時の不利フレームが大きくなりました',
        ]
      },
      {
        

        v: '6.0.0', date: '2026/12/04', items: [
          '<b>ログイン中ユーザー表示を追加</b>：画面上部に「🟢 オンライン」人数ボタン＆ログイン中ユーザー一覧モーダルを追加し、誰が現在オンラインで何をしているか（トレモ中／ロビー待機／ランク検索中／対戦中）を一目で確認できるようになりました',
          '<b>ランダムランクマッチ＆待ち時間トレーニングモードを追加</b>：従来の相手指名ランク戦とは別に、対戦相手をランダムに自動マッチングする「🎲 ランダムランクマッチ」を追加しました。マッチング待機中は自動でトレーニングモードへ戻り、待ち時間にコンボや立ち回りを練習しながら相手を待てます',
          '<b>オンラインチャット機能を追加</b>：画面上部の「💬 チャット」ボタン（未読バッジ＆新着トースト通知付き）から、ログイン中のプレイヤー同士でリアルタイムに会話できます。ワンタップ定型スタンプも搭載',
          '<b>全5キャラの超必殺演出を個別デザインで大幅豪華化</b>：弾キャラ（衛星ロックオン＆極太プラズマビーム）、肉弾キャラ（紅蓮闘気＆マグマ火柱＆炎残像）、特殊キャラ（異空間・回転二重六芒星魔法陣）、修羅キャラ（墨絵スラッシュ＆閃光斬撃＆「滅」）、疾風キャラ（音速暴風＆エメラルド大竜巻・分身乱舞・落雷）それぞれ専用の豪華演出へ刷新しました',
          '<b>特殊キャラ（大幅強化）</b>：①<b>ブーメランキャッチ回収</b>：戻ってきたブーメランを手元でキャッチすると弾ストックを<b>+1回収</b>（最大4） ②<b>5SP（ブーメランストック）短縮</b>：全体フレームを <b>34F → 26F</b> に短縮 ③<b>上位弾の最低レベル保証</b>：EXブーメランは<b>最低Lv1</b>、タメブーメラン・カオス弾は<b>最低Lv2</b>の強度を保証 ④<b>弾レベルによるステータス成長</b>：Lvが1上がるごとに<b>歩き速度が+1上昇</b>（2.2 → 3.2 → 4.2 → 5.2）し、さらに<b>被ダメージを軽減</b>（Lv1: 0.9倍 / Lv2: 0.8倍 / Lv3: 0.7倍）するように強化しました'
        ]
      },
      {
        v: '5.0.0', date: '2026/12/04', items: [
          '<b>メジャーアップデート v5.0.0：新キャラクター「疾風キャラ」（5人目）を追加</b>（基礎体力 10,000）：通常の歩き速度は特殊キャラより遅い（<code>1.6</code>）代わりに、肉弾キャラより速いトグル式ダッシュと当て身・長リーチ牽制で戦う緩急特化キャラクターです',
          '<b>疾風キャラ・疾風ダッシュ＆高跳躍二択派生（5SP / 5EX）</b>：ダッシュで<b>地上の相手を押し込むことができ、相手がジャンプすると下をくぐり抜けられる</b>ように調整。ダッシュ中 <b>P：高速ダイビングプレス（中段）</b>は<b>近距離発動で相手の裏側へ回るめくり対応</b>、<b>K：エア・ダイブグラブ（コマ投げ）</b>と途中まで完全共通の高跳躍モーションで相手を惑わせます',
          '<b>疾風キャラ・当て身（2SP / 2EX）の後隙モーション追加</b>：打撃・飛び道具を弾き返すカウンター技の空振り硬直中に、大きく前へよろめいて無防備になる分かりやすい後隙モーション＆リング破砕エフェクトを追加しました',
          '<b>疾風キャラ・フリッカー＆引き寄せモーション強化（6SP / 6EX）</b>：腕を伸ばさず通常長のまま拳先からの衝撃波エフェクトで超長リーチを表現。引き寄せ時は腰を引いて大きく引っ張る本体モーション＋エネルギーラインを追加',
          '<b>疾風キャラ・ベガ風ダブルニー＆掴み超必殺（4SP / 4EX / 超必殺）</b>：ダブルニーを下段・水平前傾2段スイッチ膝蹴りモーションへ刷新。超必殺技「テンペスト・ブレイク」を<b>ガード不能の掴み属性</b>に変更しました（フレーム・性能バランス微調整含む）'
        ]
      },
      {
        v: '4.5.2', date: '2026/12/03', items: [
          '<b>対戦中のダイナミックズーム＆地面下げ表示を廃止</b>：対戦中のカメラを通常の固定視点（1.0倍・標準地面位置）に戻しました（フレームメーター非表示は維持）',
          '<b>特殊キャラ（EXエナジーソウ調整）</b>：攻撃発生を <b>20F</b> に変更し、入力直後から前進するようにしました。あわせてアーマーを <b>5F目〜攻撃発生前（19F）まで・1発のみ耐える</b> 仕様（上半身／下段以外）へ調整しました'
        ]
      },
      {
        v: '4.5.1', date: '2026/12/02', items: [
          '<b>弾キャラ（対空ズーム＆吹き飛ばしモーション追加）</b>：<b>ライジングアッパー／EX版</b>がヒットした際、カメラが急接近ズームインし、空中でエネルギーを溜めて渾身の砲撃ブローで相手を画面端の壁へ吹き飛ばす専用モーション＋衝撃波＆集中線演出を追加しました',
          '<b>トレーニングモード（フレームメーターの硬直差を修正）</b>：硬直差の計算に攻撃側の発生フレームが含まれてマイナス方向へ大きくズレていた不具合と、ヒット／ガード直後の1Fズレを修正しました。単発ヒット・ガード・持続当て・飛び道具・ダウン・投げすべての硬直差が技データと実挙動に1F単位で正確に一致し、リアルタイム表示にも対応しました'
        ]
      },
      {
        v: '4.5.0', date: '2026/12/02', items: [
          '<b>特殊キャラ（バグ修正＆強化）</b>：既に出ているブーメラン等のヒットが新規タメブーメラン・ストック補充の発動を阻害していた不具合を修正しました（ストック0時の5SP即補充・タメ中の超必殺キャンセルも改善）。さらに歩き速度を <b>1.75 → 2.2</b> に上昇し、<b>EXエナジーソウ</b>を前進しながら掴めるように変更＋<b>上半身2発アーマー</b>（下段以外）を付与しました',
          '<b>肉弾キャラ（バランス調整）</b>：<b>EXショルダータックル</b>の発生を遅くし（1F → 7F）、全体フレームを <b>20F → 25F (+5F)</b> に延長しました。あわせて各種K技の全体フレームを短縮しました（5K:33F / 6K:31F / 2K:16F / 4K:33F）',
          '<b>弾キャラ（対空演出＆性能追加）</b>：<b>ライジングアッパー／EX版</b>ヒット時に相手をロックして画面端の壁へ吹き飛ばし、自分は反対の画面端へ降り立って大幅なダウン有利時間を取れる演出を追加しました',
          '<b>修羅キャラ（K技強化）</b>：5K・6K・2K・4Kの牽制性能を底上げし、<b>5K（双旋廻し蹴り）</b>近距離ヒット時に2P等の小技で追撃できるようにしました',
          '<b>システム・UI・ランクマッチ改修</b>：①空中攻撃の慣性が消えないように修正 ②コンボ途切れ後の追撃で前の赤体力ゲージが即リセットされ確定コンボダメージが分かりやすく ③対戦中はフレームメーターを非表示にして画面を拡大表示 ④トレモのフレームメーターをストリートファイター6準拠（色分け・区間フレーム数値・60F目盛り・行動後静止保持）に刷新 ⑤ランクマッチ称号＆累計対戦数（1/5/15/30/50戦）で解放される限定スキンを追加しました'
        ]
      },
      {
        v: '4.4.4', date: '2026/12/02', items: [
          '<b>不具合修正（観戦モードの画面フリーズ修正）</b>：1P側が送信する観戦データのメッセージ種別（<code>spec_state</code>）と観戦側の受信判定（<code>spectate_state</code>）の名称が食い違っていたため、観戦画面が初期状態で固まったまま更新されない不具合を修正しました。あわせて観戦開始直後の即時同期・ラウンドタイマー表示にも対応しました'
        ]
      },
      {
        v: '4.4.3', date: '2026/12/02', items: [
          '<b>アーケード筐体モード（<code>?arcade=1</code>）＆2P USBキーボード対応を追加</b>：URL末尾に <code>?arcade=1</code> を付けて開く（またはメニューの「🕹 筐体モード」ON）ことで、画面上の仮想スティック・ボタンを非表示にして画面いっぱいに16:9表示できるようになりました',
          '<b>1台2P対戦で2P側キーボード操作に対応</b>：RP2040自作レバーレス等を2台USB接続し、1P（<code>WASD + JKLUIOH</code>）と2P（<code>矢印 + ZXCVBNM</code>）で同時対戦できます。リザルト画面もキーボード操作だけでキャラ変更（1P:A/D、2P:←/→）と即再戦（J / Z / Enter）が可能です'
        ]
      },
      {
        v: '4.4.2', date: '2026/12/01', items: [
          '<b>システム変更（削りK.O.あり）</b>：ガード時の削りダメージで残り体力が0になった際、体力1で止まらずそのまま<b>削りK.O.</b>になるように変更しました（弾キャラの全飛び道具・エナジーナックル系、肉弾のギガント・インパクト、修羅の業炎波など削りダメージを持つ全ての技が対象）'
        ]
      },
      {
        v: '4.4.1', date: '2026/12/01', items: [
          '<b>システム変更（ガードストップ導入）</b>：技をガードした際にもヒット時と同じく一瞬画面が停止する（軽6F／重10F）ようにし、ガード後の反撃や無敵切り返しを狙いやすくしました（硬直差は従来どおり変化しません）',
          '<b>特殊キャラ（仕様変更・弾レベルシステム）</b>：全ての飛び道具（通常・タメ・EXブーメラン、カオス弾含む）の初期強度を<b>Lv0</b>（地上弾・焔波などにも消される）に変更しました。<b>エナジーソウ（↓+SP）成功で弾Lv+1</b>、<b>EX版（↓+EX）成功で弾Lv+2</b>（上限Lv3／ダメージ・ゲージ削り・硬直は変化なし／ゲージ強奪＆ストック補充はそのまま／<b>ラウンド間引き継ぎあり</b>）',
          '<b>弾キャラ（強化・削りダメージ追加）</b>：全ての飛び道具に<b>ヒット時ダメージの50%の削りダメージ</b>を付与しました（地上弾350 / EX地上弾500 / メガ・キャノン525 / エア350 / EXエア425 / ギガ・ブラスター1500）。さらに弾のエネルギーを纏う<b>エナジーナックル／EX版にもガード時80%の削りダメージ</b>（800 / 1040）を付与しました'
        ]
      },
      {
        v: '4.4.0', date: '2026/12/01', items: [
          '<b>キャラ別レートシステム（Elo）を導入</b>：弾・肉弾・特殊・修羅の4キャラごとに独立したレート（初期1500・下限1000）と階級（ブロンズ〜マスター）、勝敗・連勝数を自動記録し、GitHub Gist（<code>ratings.json</code>）へ永続保存します',
          '<b>申し込み時の「ランク戦／カジュアル戦」選択に対応</b>：ロビーの相手ごとに「🏆 ランク戦（レート変動あり）」または「☕ カジュアル戦（レート変動なし）」を選んで申し込めるようになりました。通知モーダル・試合中HUD・観戦画面・リザルト画面でもルールとレート変動を確認できます',
          '<b>キャラ別ランキング画面（🏆 ランク）＆引き継ぎコードを追加</b>：キャラごとのトップ50ランキングと自分の最高レート・勝率を確認でき、ロビーの詳細メニューから引き継ぎコードをコピー／貼り付けすることでPC⇔スマホ間で同じレートを共有できます'
        ]
      },
      {
        v: '4.3.3', date: '2026/11/30', items: [
          '<b>攻撃判定終了後のやられ判定残り（差し返し用）を実装</b>：弾キャラ・特殊キャラ・修羅キャラの地上打撃技について、攻撃判定が終了した直後の硬直中（最大10F／硬直の最大65%）に伸びたやられ判定が少し残るようにし、牽制の空振りへ差し返ししやすくしました。トレーニングモードの判定表示では黄色の点線枠で確認できます。これは試験的導入なので廃止する可能性があります'
          
        ]
      },
      {
        v: '4.3.2', date: '2026/11/30', items: [
          '<b>コマンド投げかち合い時の反転不具合を修正</b>：相手の通常投げと自分のコマンド投げがかち合った際、相手が自分のコマンド投げを決めた扱いになってゲージ等を奪われる不具合を修正しました',
          '<b>オンライン対戦・ローカル対戦中の当たり判定表示を無効化</b>：実戦モードでは攻撃・やられ・飛び道具の判定枠を表示しないようにしました（トレーニングモードでは従来どおり表示切り替え可能）',
          '<b>空中飛び道具後の空中攻撃に対応</b>：弾キャラの「エア・シューター／EXエア・シューター」および修羅キャラの「空裂波／EX空裂波」を発射した後、着地前に空中P・空中K・天墜脚を出せるようにしました',
          '<b>特殊キャラ（バランス調整）</b>：<b>ハーフハート（4P）</b>の発生を <b>12F → 8F</b> に高速化し、攻撃判定を上下・前後へ拡大しました。あわせて<b>エナジーソウ／EXエナジーソウ（↓+SP / ↓+EX）</b>の外した時の後隙を増加しました（全体 44F → 58F / 56F）',
          '<b>肉弾キャラ（バランス調整）</b>：全打撃技のダメージを上方修正し、<b>デストロイサプレックス／EXデストロイサプレックス（↓+SP / ↓+EX）</b>の外した時の後隙を増加しました（全体 60F→74F / 64F→76F）',
          '<b>弾キャラ（バランス調整）</b>：最大タメ弾<b>メガ・キャノン</b>ガード時の削りダメージを <b>150 → 400</b> に増加しました',
          '<b>修羅キャラ（バランス調整）</b>：<b>旋風脚／EX旋風脚（4SP / 4EX）</b>を下方修正しました（発生 7F→11F / 5F→8F、リーチ・前進距離減少、硬直増加・ガード時 -10F→-18F / -6F→-14F）'
        ]
      },
      {
        v: '4.3.1', date: '2026/11/29', items: [
          '<b>パニッシュ通常投げを投げ抜け不可に修正</b>：相手の技の後隙に通常投げを決めた（パニッシュ成立）場合、投げ抜け猶予なしで即座に投げが確定するようにしました',
          '<b>ダウン時の無敵切り返し（←+S）の発動タイミングを修正</b>：ダウンする攻撃を食らって吹き飛んでいる途中（ダウン前）に切り返しが暴発しないよう修正し、<b>ダウン終了後（起き上がり時）</b>に発動するようにしました（起き上がりモーション中の先行入力に対応）',
          '<b>体力ゲージの数値表示を削除</b>：発光オレンジの低体力表示・暗い赤斜線のダメージ残像・白い境界線はそのままに、体力バー上の数値表示を取り除いてすっきりさせました',
          '<b>肉弾キャラ（バランス調整）</b>：<b>デストロイサプレックス（↓+SP）</b>のダメージを <b>1500 → 2500</b> に上方修正しました',
          '<b>修羅キャラ（バランス調整）</b>：<b>影歩（↓+SP）</b>の全体フレームを <b>24F → 34F</b>、移動速度を <b>7.5 → 5.5</b>、打撃・弾無敵を <b>18F → 8F</b> に下方修正しました。あわせて<b>旋風脚／EX旋風脚</b>の浮遊高さを引き上げました（通常 -18 → -45 / EX -20 → -70）'
        ]
      },
      {
        v: '4.3.0', date: '2026/11/29', items: [
          '<b>仮想スティックを8角形ゲート化</b>：アーケード筐体の8角ガイド形状＆8方向ノッチ発光に対応し、斜め入力（しゃがみガード・コマンド入力）が直感的に出しやすくなりました',
          '<b>ご意見・要望ボードを新設</b>（上部「💬 意見」／設定／ロビー）：プレイヤーがカテゴリ付きで意見・バグ報告・バランス要望を書き込み・閲覧できる掲示板を追加しました（サーバー共有＋オフライン時は端末保存）',
          '<b>特殊キャラのコマンド投げ強化</b>：<b>エナジーソウ（↓+SP）ヒットでブーメランストック+1</b>、<b>EXエナジーソウ（↓+EX）ヒットでストック全充填（MAX 4）</b>されるようになりました',
          '<b>チュートリアルを全7レッスン → 全12レッスンへ大幅拡充</b>：キャンセルGB＆GB返し、投げ抜け＆ジャンプ崩し、タメ技＆特殊ストック戦術、修羅コマンド＆旋風脚追撃、連打キャンセル＆実戦スパーリングを追加しました',
          '<b>体力ゲージの視認性を大幅改善</b>：低体力（30%未満）の残り体力を<b>発光オレンジ＋赤い警告外枠</b>に変更し、ダメージ残像を<b>暗い赤＋斜線</b>＋残り体力先端の<b>白い境界線＆体力数値表示</b>にしたことで、ダメージ中やピンチ時でも残り体力が一目でわかるようになりました'
        ]
      },
      {
        v: '4.2.1', date: '2026/11/29', items: [
          '<b>キャラ見た目・装備カスタマイズを大幅拡張</b>（上部「🎨 見た目」）：<b>頭・顔装備</b>（バイザー・鉢巻き・フード・トゲ髪・王冠・鬼の角・天使の輪・浪人笠・サングラス・ネコ耳）、<b>首・背中・腰装備</b>（マフラー・マント・黒帯・翼・スラスター・しっぽ）、<b>手・腕装備</b>（キャノン・グローブ・バンテージ・光クロー・光ブレード）、<b>オーラ</b>（炎・雷電・魔法陣・桜吹雪・漆黒）、<b>アニメ線画スタイル</b>、および<b>装備アクセントカラー</b>をキャラごとに個別保存できるようになりました（ランダム作成・リアルタイムプレビュー・オンライン再戦同期対応）',
          '<b>特殊キャラの背面ブーメラン（弾ストック 0〜4個表示）を常時標準搭載</b>にしました。装備変更やスプライト適用時でも4スロットの回転ブーメランで残弾数を一目で確認できます（MAX 4個時は金色ハイライト）'
        ]
      },
      {
        v: '4.2.0', date: '2026/11/28', items: [
          '<b>ガードブレイク（全キャラ共通）大幅強化＆GB返し実装</b>：ヒットダメージを <b>1000</b> へ引き上げ、ダウン時間も大幅に延長しました。ガード時に<b>相手のゲージを1本減少</b>させるほか、<b>P技（5P/6P/2P/4P・肉弾タメP）からのキャンセル発動</b>と、<b>相手のGBを自分のGBのアーマーで耐えて逆に返す（GB返し）</b>に対応しました',
          '<b>弾キャラと修羅キャラの差別化を強化</b>：弾キャラは高速＆高回転の遠距離地上弾・最強強度(pwr:3)のメガ・キャノン・広い対空と長リーチK牽制を持つ「遠距離制圧・砲台」に特化。修羅キャラは焔波を中距離で消える短射程にする一方、高速歩き・空中機動・影歩・高火力コンボの「近中距離ラッシュ」に特化しました',
          '<b>修羅キャラの旋風脚／EX旋風脚</b>を<b>少し宙に浮きながら回転前進する挙動</b>へ変更しました（下段技をかわしつつ、しゃがみにも当たる低め判定＆下半身弾無敵を維持）',
          '<b>キャラ見た目・カラーカスタマイズ機能を追加</b>（上部「🎨 見た目」／設定／ロビー）：4種類の描写スタイル（標準・ネオン・墨絵・メカ装甲）と自由カラー選択に対応。バイザー＆砲身・鉢巻き＆グローブ・フード＆背面ブーメラン・トゲ髪＆黒帯オーラなど<b>キャラ固有の特徴パーツ</b>により、どの色・描写でも一目でキャラを識別できます（オンライン対戦同期＆同色ミラー自動識別対応）',
          '<b>初心者向けインタラクティブ・チュートリアルを追加</b>（上部「📘 チュートリアル」）：基本操作から中下段の2択、投げ＆ガードブレイク、対空、キャンセル＆EX、無敵切り返し、パニッシュ＆超必殺技まで全7レッスンで「読み合い」を実践的に学べます'
        ]
      },
      {
        v: '4.1.1', date: '2026/11/28', items: [
          '<b>コンボ補正を「ヒット数」ではなく「技数」ごとに減少する仕様へ統一・修正</b>しました（修羅キャラの2連打撃技、EX2連射飛び道具、往復ブーメラン、カオス・ジェネレーターなど多段技の2発目以降で補正が下がらないように修正）',
          '<b>小技→必殺技キャンセルがEXキャンセルに化ける不具合を全キャラ共通で修正</b>しました',
          '同時押しバッファがヒットストップ中に進まず、直前のP入力と後のSP入力が「SP+P（EX）」として複数フレーム連続誤爆していた問題と、出始め8F以内のEX差し替え判定が広すぎた問題を解消しました',
          'トレーニング／オフライン対戦でヒットストップ中に押した必殺技入力が取りこぼされる不具合もあわせて修正しました'
        ]
      },
      {
        v: '4.1.0', date: '2026/11/27', items: [
          '<b>修羅キャラ 大幅リワーク＆火力アップ</b>',
          '<b>4SP（後ろSP）と2SP（下SP）を入れ替え</b>ました（4SP/4EX＝旋風脚、2SP/2EX＝影歩）',
          '<b>旋風脚／EX旋風脚</b>：ヒット時に<b>きりもみ回転</b>で浮くようになり、発生の早い技（2P・昇焔拳・剛拳など）で追撃可能に。また攻撃判定を低くし、<b>下半身に弾無敵</b>を付与しました',
          '<b>5K（双旋廻し蹴り）</b>：回転しながら前進して2発蹴るモーション＆2ヒット技へ刷新しました',
          '<b>4K（昇天脚）</b>：足を大きく上に蹴り上げる対空技（頭・腕に対空無敵あり）に変更しました',
          '<b>4P（剛烈双拳）</b>：最大コンボ用の発生遅め・超高火力な2連正拳突き（キャンセル対応）に変更しました',
          '修羅キャラの通常技・必殺技・超必殺技のダメージを全体的に上方修正しました'
        ]
      },
      {
        v: '4.0.0', date: '2026/11/27', items: [
          '<b>新キャラクター「修羅キャラ」参戦！</b>（体力9000／高火力・コマンド特化）',
          '<b>試験要素：コマンド必殺技</b>を修羅キャラに搭載。従来の方向+SPに加え、波動(↓↘→+P)・昇龍(→↓↘+P)・竜巻(↓↙←+K/P)・空中波動・瞬獄殺コマンド(P・P・→・K)で発動すると<b>威力が1.2倍</b>になります',
          '修羅キャラ専用アクションとして、空中必殺技「空裂波」、急降下キック「天墜脚（空中↓+K）」、打撃・弾すり抜けの「影歩」、超必殺コマンド投げ「滅殺・天衝」を実装しました',
          '<b>ガードブレイク（全キャラ共通）にスーパーアーマーを付与</b>しました。発動3F目〜発生直前まで<b>2発まで耐えて続行</b>します（ダメージはそのまま入ります／投げ・超必殺・相手のGBには負けます）'
        ]
      },
      {v:'3.6.0', date: '2026/11/24', items: [
          '<b>緊急バランス調整のお知らせ</b>',
          '対戦において、機動力に乏しい特殊キャラがスライディングで地面を滑るだけで<b>立ち攻撃も飛び道具も華麗にすり抜けて突っ込んでくるという極めて不快な戦法</b>が多数見られました',
          '運営はこれを重く捉え、スライディング中のやられ判定を<b>大幅に拡大（前方 44→75 / 後方 34→0）</b>しました',
          'さらに高さに至っては<b>38→80へと魔改造し、普通に立っている時と同じ高さ</b>にしました。姿勢は低いのに当たり判定だけは直立不動という謎の空間歪曲が発生していますが、仕様です',
          '<b>ジャンプ攻撃の仕様変更について</b>',
          'せっかく意を決して飛び込んだのに、足先を小技でペチッと蹴られて落とされるという悲鳴が運営に多数寄せられました',
          'そこで<b>ジャンプ攻撃中のみ下半身（脚）を無敵</b>にしました。空中で攻撃を繰り出している間、脚は異次元に格納されます',
          'なお、<b>ただジャンプしているだけの時は普通に脚が当たります</b>ので、脳死で飛ぶだけの戦法はこれまで通りしっかりお仕置きされます',
          '対戦において存在感が薄かった弾キャラクターに大幅に上方修正を行いました',
          'EX弾は弾の打ち合いに強くするために２発弾が発射され、ダウン時間も増加しました',
          'エア・シューター、は初期バージョンを彷彿とさせる形に仕上げました']
        },
        
  
      {
        v: '3.5.0', date: '2026/11/24', items: [
          '<b>バランス調整アップデート</b>',
          '<b>特殊キャラ（下方修正）</b>：<b>タメブーメラン</b>と<b>EXブーメランスロー</b>が<b>弾ストックを1消費</b>するようになりました（ストック0のときは発動せず、タメ5SPは通常のストック溜めになります）',
          '特殊キャラの各種ブーメランガード時の<b>ゲージ削り量を大幅に減少</b>しました（通常 0.4→0.1 / EX 0.8→0.2 / タメ 1.5→0.35）',
          '特殊キャラのスライディング（シャドウスライド／EXシャドウスライド）の<b>当たり判定（やられ判定）を増加</b>し、相手の攻撃に当たりやすくなりました',
          '<b>肉弾キャラ（調整）</b>：サマーソルト／EXサマーソルトの<b>あと隙（全体硬直）を増加</b>しました（全体 +12F / ガード時 -20F→-32F）',
          '<b>弾キャラ（上方修正）</b>：タメ弾（メガ・キャノン）の<b>弾速を大幅にアップ</b>しました（弾速 2 → 4）',
          '弾キャラの<b>歩き速度を速く</b>しました（2.05 → 3.2）'
        ]
      },
      {
        v: '3.4.0', date: '2026/11/23', items: [
          '<b>緊急メンテナンスのお知らせ</b>',
          '空中で切り返しを食らった被害者が、<b>そのまま宙に浮いて硬直するという謎のホバリング現象</b>が多数報告されました',
          '運営は「重力さん、お仕事です」と判断し、空中で食らった場合も<b>きちんと地面に戻す</b>ようにしました',
          'ついでに、<b>切り返しが発動すると画面が暗転</b>するようになりました。「来るぞ……！」という空気だけを漂わせ、文字は一切出しません。渋さ重視です',
          '<b>投げ技について</b>',
          '「小技からサマーソルトをキャンセルで出したはずが、なぜかコマ投げに化けていた」という悲鳴が運営に多数寄せられました',
          '調査の結果、<b>投げ技が勝手にキャンセルの輪に入り込んでいた</b>ことが判明。<b>通常投げ・コマ投げは、キャンセルで出すことも、キャンセルすることもできなくなりました</b>',
          '技の出だしにP+Kを足して投げに化ける救済も、ここで引退です。投げたい時は、<b>何も出していない状態から堂々と</b>どうぞ',
          '特殊キャラの低機動力を補うためにEXシャドウスライドを上方修正しました。'
        ]
      },
      {
        v: '3.3.0', date: '2026/11/22', items: [
          '<b>緊急アップデート第2弾：バグ退治と快適化</b>',
          '空中でノーマルヒットさせると<b>相手がロケットのように打ち上がり、対空技がやたらと繋がる</b>事態が確認されました。運営も驚きの飛びっぷりです',
          '打ち上げを大幅に抑え、<b>地上ヒットと同じ時間で復帰</b>するようにしました。kd付きの技は地上と同じダウン時間、追撃は1回まで。なお<b>空中パニッシュは据え置き</b>です（気持ちよく吹き飛ばしたいので）',
          '<b>特殊キャラのシャドウスライド</b>をガードさせると、<b>忍者のごとく相手の裏へ瞬間移動する</b>忍術が発見されました。使用禁止とし、普通に滑って相手の体を通り抜けるようにしました',
          '<b>肉弾キャラのBS（ダッシュステップ）で上半身がどこかへ旅立つ</b>という怪現象が発生しました。原因は、持続フレームが無い技でポーズ計算が迷子になっていたこと。上半身は無事に帰還しました',
          '肉弾キャラのDK（ローキック）に<b>連打キャンセル</b>を搭載しました。ヒット/ガード後にすぐ<b>後ろP</b>を押すと、キャンセルして後ろPが出ます。もちろんDKそのものの連打もできます',
          '<b>ボタンの先行入力</b>を実装しました。「押したのに出ない……」という悲しみを減らすため、後隙・のけぞり・ガード硬直中に押したボタンを<b>約6フレーム覚えていてくれます</b>',
          '特殊キャラの<b>ハーフハート</b>に<b>頭と腕の対空無敵</b>を付与しました。飛び込んでくる相手の攻撃が、頭と腕には当たりません（胴と脚は普通に当たります。さすがに無敵すぎるので）'
        ]
      },
      {
        v: '3.2.1', date: '2026/11/21', items: [
          '<b>空中戦アップデート</b>',
          '空中で技を当てても、相手が普通にダウンして終わるという<b>味気ない空中戦</b>に終止符を打ちました',
          '空中でヒットした相手は<b>きりもみ回転しながら打ち上がり、追撃可能</b>になります。落ちてくる相手に技を重ねる、あの気持ちよさをお楽しみください（追撃には上限があります）',
          '特に<b>空中パニッシュ</b>（相手の技の後隙に空中で当てた時）は、<b>大きく吹き飛ばし</b>ます。ヒットストップも画面揺れも強めです',
          'その後「横に飛びすぎ」という苦情が殺到したため、<b>横方向の飛びを調整</b>しました。通常ヒットは約94px→約36px、空中パニッシュも約333px→約192pxに。故郷が遠すぎる問題は解決しました'
        ]
      },
      {
        v: '3.1.0', date: '2026/11/21', items: [
          '<b>緊急アップデート</b>',
          '対戦において肉弾キャラが、<b>K技を軽快に連打し気分で掴むという極めて不快な戦法が多数見られました</b>',
          '運営はこれを重く捉え肉弾キャラの通常技大きく<b>下方修正</b>を施しました',
          '具体的には<b>リーチの減少、全体硬直の増加、ダメージの減少</b>を行いました<b>DKはダウンを奪えない性能</b>になりました',
          'そして主軸の技がなくなってしまった肉弾キャラには、あまり使われていなかったBSPの技性能の見直しをして使いやすい<b>移動技</b>に仕上げました',
          'そして機動力を限界まで引き上げ相手を翻弄して戦うキャラクターに仕上げました',
          '<b>特殊キャラの対空技について</b>',
          '特殊キャラには対空技がなくとりあえず飛ぶという極めて害悪な戦法が多数見られました。',
          'そこでBPの技を変更して最低限の対空性能があるハーフハートという技に変更しました'
        ]
      },
      {
        v: '3.0.0', date: '2026/11/20', items: [
          '<b>投げ属性の技がパニッシュ</b>になりました。相手の後隙に投げを刺しても通常ダメージという<b>不公平</b>を是正しました。ダメージ増加（×1.2）、画面フラッシュ、「（パニッシュ）」表示つきです',
          '特殊キャラの後ろPが、<b>腕を振り上げて頭上に当たる対空技</b>になりました。「とりあえず飛ぶ」への、運営からのささやかな回答です',
          '<b>EXへの派生をP技のみ</b>に統一しました。K技や必殺技から<b>EXに化ける</b>という都合のいい仕様はここで終了です',
          '<b>数値の調整がしやすく</b>なりました。コード先頭に「調整ガイド」を設置し、技の数値や当たり判定に説明コメントを付けました。運営が数値をいじるたびに迷子になる問題が解消されます',
                    '<b>通常投げの後の距離</b>をさらに広げました（投げた側から105px → 140px）。投げからの起き攻めを防止します',
                    'オンライン対戦・ローカル対戦の開始時に「<b>GO!</b>」、体力0決着時に「<b>K.O.!</b>」、時間切れ時に「<b>TIME UP!</b>」を表示し、勝者キャラクターの強調バッジ・バナーで勝者が一目でわかるようにしました。',
                    '<b>投げ・ダウン調整</b>：通常投げの硬直差を投げた側 <b>+25F有利</b> に設定し、コマ投げの投げ後距離を拡大。全体のダウン時間も短縮しました。',
                    '<b>弾キャラ調整</b>：地上弾の発生・弾速を少し遅くし、EX弾の全体フレーム短縮・弾速アップ・ガード硬直増加を実施。画面上に弾がある間は弾技を撃てないよう修正し、EX弾の無駄撃ちを防止。エナジーナックル／EX版は発生前に大きく身をかがめるモーション＆低やられ判定を追加し、リーチを短縮（EX版は通常版より強化）。',
                    '<b>肉弾キャラ調整</b>：ショルダータックルは発生までその場にとどまり、発生と同時に高速突進＆ガード・ヒット硬直増加で近距離の間合いに持ち込めるよう強化。ダッシュスルーの移動距離増加、P派生リーチ延長、K派生を低姿勢スライディング（通常弾・ブーメランをくぐり、タメ弾は当たる）に変更。各種技のダウンフレームの調整',
                    '<b>特殊キャラ調整</b>：カオスジェネレーター発動時のブーメラン不発や、タメブーメラン発射直後のカオスジェネレーター発動でタメブーメランが消える不具合、タメブーメラン存在時のブーメラン連射制限を修正。カオスジェネレーター弾のダメージを1発 <b>800</b> に変更。シャドウスライドを低姿勢化し、近距離ガード時に相手の裏側へ抜けるよう調整。'
        ]
      },
      {
        v: '2.4.0', date: '2026/11/20', items: [
          '<b>投げ抜け・切り返し・投げ後の距離を拡大</b>しました。<b>投げからの凶悪な起き攻めを回避</b>できます。切り返しは、切り離したつもりでも距離が近く攻めをしのげなかったため、より大きく離します',
          '<b>小技（しゃがみP）から前SPをキャンセル</b>した時に、<b>EX技が勝手に出る</b>問題を修正しました。「P+SP」などの同時押しは約4フレーム以内だけに限定です。ヒットストップ中に押した入力が消える問題も、あわせて退治しました',
          '<b>EXキャンセル</b>はP技のみになりました（5P/6P/2P/4P、肉弾のタメP）',
          '<b>ターゲットコンボ（TC）は廃止</b>。かわりに<b>小技の連打キャンセル</b>が誕生しました。しゃがみPがヒット/ガードしたら、Pを連打するだけで同じ小技が連続で出ます',
          '<b>ヒット硬直中の相手には投げが当たらない</b>ようにしました（通常投げ・コマンド投げとも）',
          '<b>特殊キャラの飛び道具</b>は、種類を問わず画面上に何個でも出せます（個数制限なし）',
          '<b>カオス・ジェネレーター</b>は、発動した瞬間に効果が確定します。発生中にダメージを受けても弾は出続けます。根性があります',
          '<b>トレーニングモードのリバーサル設定</b>が発動しない不具合を修正しました。設定していたのに誰も起きなかった、という事件の解決です',
          '<b>肉弾キャラのタメP（ギガント・インパクト）</b>でダウンしなくなりました。これにより最大ダメージが向上しました',
          '<b>スマホ</b>を縦持ちすると「横画面にしてください」とお願いし、可能な端末では自動で横画面に固定します',
          '<b>iOS</b>で画面が勝手に拡大して操作不能になる事件を対策しました（ピンチ・ダブルタップ拡大の無効化、拡大解除ボタンの追加）',
          '対戦相手と<b>ゲームのバージョンが違う</b>場合は、ズレる前に接続を中止して再読込をお願いするようにしました'
        ]
      },
      {
        v: '2.3.0', date: '2026/11/18', items: [
          '<b>画面ズレ事件を解決</b>しました。1P側ではとっくに試合が終わっているのに、2P側ではまだ戦っているという<b>パラレルワールド</b>が発生していました。原因は処理の順番バグなど3つ。全員まとめて退治しました',
          'それでもズレたら、<b>約0.5秒で自動修復</b>します。運営は保険に入りました',
          'ラグも軽減しました。先に進みすぎている側を<b>こっそり減速</b>させ、通信量も削減。サーバーの居眠り対策も済んでいます'
        ]
      }
    ];
    function renderChangelog() {
      $('clb').innerHTML = CHANGELOG.map(e =>
        `<div class="cv">v${e.v}<small>${e.date}</small></div><ul>${e.items.map(t => `<li>${t}</li>`).join('')}</ul>`).join('');
    }
    function openChangelog() {
      renderChangelog();
      for (const id of ['tb', 'trn', 'ml', 'onl']) $(id).classList.remove('open');
      $('cl').classList.add('open');
    }
    $('bcl').addEventListener('pointerdown', openChangelog);
    $('tOpenCl').addEventListener('pointerdown', openChangelog);
    $('clc').addEventListener('pointerdown', () => $('cl').classList.remove('open'));

    /* ======================= ご意見・要望ボード ======================= */
    const FB_LOCAL_KEY = 'fgt2d_feedback_local';
    let fbCategory = '要望';
    let fbCachedItems = [];
    let fbUsingServer = false;

    function getServerApiBase() {
      let wsUrl = (netWsUrlInp && netWsUrlInp.value || '').trim();
      try { if (!wsUrl) wsUrl = (new URLSearchParams(location.search).get('ws') || '').trim(); } catch (e) { }
      if (!wsUrl) wsUrl = DEFAULT_NET_WS_URL;
      if (wsUrl) {
        return wsUrl.replace(/^wss:/i, 'https:').replace(/^ws:/i, 'http:').replace(/\/+$/, '');
      }
      if ((location.protocol === 'http:' || location.protocol === 'https:') && !location.hostname.endsWith('github.io')) {
        return location.origin;
      }
      return '';
    }
    function getFeedbackApiUrl() {
      const base = getServerApiBase();
      return base ? base + '/api/feedback' : '';
    }
    function loadLocalFeedback() {
      try {
        const arr = JSON.parse(localStorage.getItem(FB_LOCAL_KEY) || '[]');
        return Array.isArray(arr) ? arr : [];
      } catch (e) { return []; }
    }
    function saveLocalFeedback(items) {
      try { localStorage.setItem(FB_LOCAL_KEY, JSON.stringify(items.slice(0, 100))); } catch (e) { }
    }
    function formatFbDate(iso) {
      try {
        const dt = new Date(iso);
        if (isNaN(dt.getTime())) return '';
        const pad = n => String(n).padStart(2, '0');
        return `${dt.getMonth() + 1}/${dt.getDate()} ${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
      } catch (e) { return ''; }
    }
    function renderFbList(items) {
      fbCachedItems = Array.isArray(items) ? items : [];
      $('fbTotalCnt').textContent = String(fbCachedItems.length);
      const listEl = $('fbList');
      if (!fbCachedItems.length) {
        listEl.innerHTML = '<div style="font-size:12px;color:#8d94ad;padding:10px 4px">まだ意見はありません。最初の意見を書き込んでみてください！</div>';
        return;
      }
      listEl.innerHTML = fbCachedItems.map(it => {
        const cls = it.cat === 'バグ報告' ? 'bug' : it.cat === 'バランス' ? 'bal' : it.cat === '感想' ? 'imp' : '';
        const verTag = it.ver ? `v${escHtml(it.ver)}` : '';
        const dtTxt = formatFbDate(it.createdAt);
        return `<div class="fb-item">
          <div class="fb-meta">
            <span><span class="fb-cat ${cls}">${escHtml(it.cat || '要望')}</span><b>${escHtml(it.name || '名無し')}</b></span>
            <span>${verTag}${verTag && dtTxt ? ' · ' : ''}${escHtml(dtTxt)}</span>
          </div>
          <div style="white-space:pre-wrap;color:#eceef6">${escHtml(it.text || '')}</div>
        </div>`;
      }).join('');
    }
    async function refreshFeedbackList() {
      const url = getFeedbackApiUrl();
      $('fbStatus').textContent = '';
      if (url) {
        try {
          const res = await fetch(url, { cache: 'no-store' });
          if (res.ok) {
            const data = await res.json();
            if (data && data.ok && Array.isArray(data.items)) {
              fbUsingServer = true;
              $('fbModeInfo').innerHTML = '🌐 <b>サーバー共有モード</b>：書き込んだ意見はサーバーに保存され、全員・開発者が確認できます。';
              renderFbList(data.items);
              return;
            }
          }
        } catch (e) { }
      }
      fbUsingServer = false;
      $('fbModeInfo').innerHTML = '📱 <b>ローカル保存モード</b>：現在サーバー未接続のため、この端末内に保存されます（サーバー経由で開くと全員と共有されます）。';
      renderFbList(loadLocalFeedback());
    }
    function openFeedbackModal() {
      for (const id of ['tb', 'trn', 'ml', 'cl']) $(id).classList.remove('open');
      if (!$('fbNameInp').value && NET.myName && NET.myName !== '名無し') {
        $('fbNameInp').value = NET.myName;
      }
      $('fbModal').classList.add('open');
      refreshFeedbackList();
    }
    $('bFbBtn').addEventListener('pointerdown', e => { e.stopPropagation(); openFeedbackModal(); });
    $('bfbMenu').addEventListener('pointerdown', openFeedbackModal);
    $('tOpenFb').addEventListener('pointerdown', openFeedbackModal);
    $('oOpenFbBtn').addEventListener('pointerdown', openFeedbackModal);
    $('fbCloseBtn').addEventListener('pointerdown', () => $('fbModal').classList.remove('open'));
    $('fbReloadBtn').addEventListener('pointerdown', refreshFeedbackList);

    document.querySelectorAll('#fbCatRow .vbtn').forEach(b => {
      b.addEventListener('pointerdown', () => {
        fbCategory = b.dataset.fbcat;
        document.querySelectorAll('#fbCatRow .vbtn').forEach(x => x.classList.toggle('sel', x.dataset.fbcat === fbCategory));
      });
    });
    $('fbTextInp').addEventListener('input', () => {
      $('fbCharCnt').textContent = `${$('fbTextInp').value.length} / 500文字`;
    });
    $('fbSendBtn').addEventListener('pointerdown', async () => {
      const text = ($('fbTextInp').value || '').trim();
      if (!text) {
        $('fbStatus').style.color = '#ff6b6b';
        $('fbStatus').textContent = '意見内容を入力してください。';
        return;
      }
      const name = ($('fbNameInp').value || '').trim().slice(0, 16) || '名無し';
      const payload = { name, cat: fbCategory, text: text.slice(0, 500), ver: GAME_VER };
      const url = getFeedbackApiUrl();
      $('fbStatus').style.color = '#ffd34d';
      $('fbStatus').textContent = '送信中...';
      if (url) {
        try {
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (res.ok && data && data.ok) {
            $('fbTextInp').value = '';
            $('fbCharCnt').textContent = '0 / 500文字';
            $('fbStatus').style.color = '#38d9a9';
            $('fbStatus').textContent = '✅ 送信しました！ご意見ありがとうございます！';
            fbUsingServer = true;
            renderFbList(data.items || []);
            return;
          } else {
            $('fbStatus').style.color = '#ff6b6b';
            $('fbStatus').textContent = (data && data.msg) || '送信に失敗しました。';
            return;
          }
        } catch (e) { }
      }
      const localItems = loadLocalFeedback();
      localItems.unshift({
        id: Date.now().toString(36),
        name: payload.name,
        cat: payload.cat,
        text: payload.text,
        ver: GAME_VER,
        createdAt: new Date().toISOString()
      });
      saveLocalFeedback(localItems);
      $('fbTextInp').value = '';
      $('fbCharCnt').textContent = '0 / 500文字';
      $('fbStatus').style.color = '#38d9a9';
      $('fbStatus').textContent = '✅ この端末に保存しました！';
      renderFbList(localItems);
    });
    $('fbCopyBtn').addEventListener('pointerdown', async () => {
      if (!fbCachedItems.length) {
        $('fbStatus').style.color = '#ffd34d';
        $('fbStatus').textContent = 'コピーする意見がありません。';
        return;
      }
      const txt = fbCachedItems.map(it =>
        `[${it.cat}] ${it.name} (v${it.ver || '?'} / ${formatFbDate(it.createdAt)})
${it.text}`
      ).join('---');
      try {
        await navigator.clipboard.writeText(txt);
        $('fbStatus').style.color = '#38d9a9';
        $('fbStatus').textContent = `📋 ${fbCachedItems.length}件の意見をクリップボードにコピーしました！`;
      } catch (e) {
        $('fbStatus').style.color = '#ff6b6b';
        $('fbStatus').textContent = 'コピーできませんでした（ブラウザ権限をご確認ください）。';
      }
    });

    /* ======================= キャラ別ランキング＆引き継ぎコード ======================= */
    let rankViewCid = 0;

    function syncTransferCodeUI() {
      const inp = $('myTransferCode');
      if (inp) inp.value = `${PLAYER_AUTH.pid}:${PLAYER_AUTH.sec}`;
    }

    async function fetchMyProfileSilently() {
      const base = getServerApiBase();
      if (!base) return;
      try {
        const res = await fetch(`${base}/api/profile?pid=${encodeURIComponent(PLAYER_AUTH.pid)}&sec=${encodeURIComponent(PLAYER_AUTH.sec)}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (data && data.ok && data.chars) applyMyCharRates(data.chars);
      } catch (e) { }
    }

    function renderRankMyCard(cid) {
      const el = $('rankMyCard');
      if (!el) return;
      const cName = (CHARS[cid] && CHARS[cid].name) || '弾キャラ';
      const cs = MY_CHAR_RATES[cid] || { rate: 1500, maxRate: 1500, wins: 0, losses: 0, streak: 0 };
      const rk = getRankInfo(cs.rate);
      const ttl = getTitleForStats(cs);
      const rSum = getRankedSummary();
      const total = cs.wins + cs.losses;
      const wr = total > 0 ? Math.round((cs.wins / total) * 100) : 0;
      const stTxt = cs.streak >= 2 ? ` / 🔥${cs.streak}連勝` : '';
      el.innerHTML = `<div style="color:#9ba3be;font-size:11px;margin-bottom:2px">あなたの記録（${escHtml(cName)}）</div>
        <div><b>${escHtml(NET.myName)}</b>：レート <b style="color:#fff;font-size:14px">${cs.rate}</b><span class="rank-pill" style="color:${rk.col}">${rk.name}</span><span class="title-pill" style="color:${ttl.col}">称号：${ttl.name}</span></div>
        <div style="font-size:11.5px;color:#b8bfd8">${total > 0 ? `${cs.wins}勝${cs.losses}敗（勝率${wr}%） / 最高レート ${cs.maxRate}${stTxt}` : 'ランク戦未プレイ（初期レート 1500）'} ／ ランク累計 ${rSum.matches}戦</div>`;
    }

    async function refreshRankingModal() {
      document.querySelectorAll('#rankCharRow .vbtn[data-rankcid]').forEach(b => {
        b.classList.toggle('sel', Number(b.dataset.rankcid) === rankViewCid);
      });
      renderRankMyCard(rankViewCid);
      const listEl = $('rankList');
      const base = getServerApiBase();
      if (!base) {
        listEl.innerHTML = '<div style="font-size:12px;color:#8d94ad;padding:12px 4px">ランキングはオンラインサーバー接続時（Render等）に閲覧できます。</div>';
        return;
      }
      listEl.innerHTML = '<div style="font-size:12px;color:#ffd34d;padding:12px 4px">ランキングを読み込み中...</div>';
      try {
        const res = await fetch(`${base}/api/ranking?cid=${rankViewCid}&pid=${encodeURIComponent(PLAYER_AUTH.pid)}`, { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (!data || !data.ok) throw new Error('bad response');
        if (data.myProfile && data.myProfile.chars) {
          applyMyCharRates(data.myProfile.chars);
          renderRankMyCard(rankViewCid);
        }
        const rows = Array.isArray(data.list) ? data.list : [];
        if (!rows.length) {
          listEl.innerHTML = `<div style="font-size:12px;color:#8d94ad;padding:12px 4px">${escHtml(CHARS[rankViewCid].name)}のランク戦記録はまだありません。最初のランカーになりましょう！</div>`;
          return;
        }
        listEl.innerHTML = `<table class="rank-table">
          <thead><tr><th>#</th><th>プレイヤー</th><th>階級</th><th>レート</th><th>戦績</th></tr></thead>
          <tbody>${rows.map(r => {
            const rk = getRankInfo(r.rate);
            const ttl = getTitleForStats(r);
            const medal = r.rank === 1 ? '🥇' : r.rank === 2 ? '🥈' : r.rank === 3 ? '🥉' : r.rank;
            const st = r.streak >= 2 ? ` <span style="color:#ff8787;font-size:10.5px">🔥${r.streak}</span>` : '';
            return `<tr class="${r.isSelf ? 'me' : ''}">
              <td><b>${medal}</b></td>
              <td><b>${escHtml(r.name)}</b>${r.isSelf ? ' <span style="color:#ffd34d;font-size:10px">(あなた)</span>' : ''}${st}<br><span class="title-pill" style="color:${ttl.col};margin-left:0">${ttl.name}</span></td>
              <td><span class="rank-pill" style="color:${rk.col};margin-left:0">${rk.name}</span></td>
              <td><b>${r.rate}</b></td>
              <td style="color:#b8bfd8">${r.wins}勝${r.losses}敗</td>
            </tr>`;
          }).join('')}</tbody>
        </table>`;
      } catch (e) {
        listEl.innerHTML = '<div style="font-size:12px;color:#ff8787;padding:12px 4px">ランキングの取得に失敗しました（サーバー起動中またはオフラインの可能性があります）。</div>';
      }
    }

    function openRankingModal() {
      for (const id of ['tb', 'trn', 'ml', 'cl', 'fbModal']) $(id).classList.remove('open');
      rankViewCid = NET.myCid;
      $('rankModal').classList.add('open');
      refreshRankingModal();
    }

    $('bRankBtn').addEventListener('pointerdown', e => { e.stopPropagation(); openRankingModal(); });
    $('bRankMenu').addEventListener('pointerdown', openRankingModal);
    $('tOpenRank').addEventListener('pointerdown', openRankingModal);
    $('oOpenRankBtn').addEventListener('pointerdown', openRankingModal);
    $('rankCloseBtn').addEventListener('pointerdown', () => $('rankModal').classList.remove('open'));
    $('rankReloadBtn').addEventListener('pointerdown', refreshRankingModal);
    document.querySelectorAll('#rankCharRow .vbtn[data-rankcid]').forEach(b => {
      b.addEventListener('pointerdown', () => {
        rankViewCid = Number(b.dataset.rankcid);
        refreshRankingModal();
      });
    });

    $('copyTransferBtn').addEventListener('pointerdown', async () => {
      syncTransferCodeUI();
      const code = $('myTransferCode').value;
      const st = $('transferStatus');
      try {
        await navigator.clipboard.writeText(code);
        st.style.color = '#38d9a9';
        st.textContent = '📋 引き継ぎコードをコピーしました！別端末で貼り付けてください。';
      } catch (e) {
        st.style.color = '#ffd34d';
        st.textContent = '上のコードを選択して手動コピーしてください。';
      }
    });

    $('importTransferBtn').addEventListener('pointerdown', async () => {
      const raw = ($('importTransferInp').value || '').trim();
      const st = $('transferStatus');
      const parts = raw.split(':');
      if (parts.length !== 2 || !/^[a-zA-Z0-9_-]{8,32}$/.test(parts[0]) || !/^[a-zA-Z0-9_-]{12,64}$/.test(parts[1])) {
        st.style.color = '#ff6b6b';
        st.textContent = '引き継ぎコードの形式が正しくありません（例: xxxxxxxxxxxxxxxx:yyyy...）。';
        return;
      }
      const [newPid, newSec] = parts;
      const base = getServerApiBase();
      if (base) {
        st.style.color = '#ffd34d';
        st.textContent = 'サーバーで確認中...';
        try {
          const res = await fetch(`${base}/api/profile?pid=${encodeURIComponent(newPid)}&sec=${encodeURIComponent(newSec)}`, { cache: 'no-store' });
          const data = await res.json();
          if (!res.ok || !data || !data.ok) {
            st.style.color = '#ff6b6b';
            st.textContent = (data && data.msg) || '引き継ぎコードの認証に失敗しました。';
            return;
          }
          if (data.chars) applyMyCharRates(data.chars);
          if (data.name && !oNameInp.value.trim()) {
            oNameInp.value = data.name;
            NET.myName = data.name;
            try { localStorage.setItem('fgt2d_player_name', data.name); } catch (e) { }
          }
        } catch (e) { }
      }
      PLAYER_AUTH.pid = newPid;
      PLAYER_AUTH.sec = newSec;
      try {
        localStorage.setItem('fgt2d_pid', newPid);
        localStorage.setItem('fgt2d_psec', newSec);
      } catch (e) { }
      $('importTransferInp').value = '';
      syncTransferCodeUI();
      if (NET.inLobby && NET.ws && NET.ws.readyState === 1) {
        NET.ws.send(JSON.stringify({ t: 'lobby_join', name: NET.myName, cid: NET.myCid, pid: PLAYER_AUTH.pid, sec: PLAYER_AUTH.sec }));
      }
      st.style.color = '#38d9a9';
      st.textContent = '✅ レートデータを引き継ぎました！';
    });

    syncTransferCodeUI();
    renderMyCharRateUI();


    /* ======================= v5.1.0: ログイン中一覧 / ランダムランクマッチ / チャット ======================= */
    const CHAT_LOGS = [];
    let chatUnread = 0;
    let chatToastTimer = null;

    function getMyPresenceStatus() {
      if (NET.active) return 'playing';
      if (NET.spectate) return 'spectating';
      if (NET.inRankQueue) return 'queue';
      if (NET.inLobby) return 'waiting';
      return 'training';
    }
    function sendPresenceUpdate() {
      if (NET.ws && NET.ws.readyState === 1 && NET.mode === 'ws') {
        try {
          NET.ws.send(JSON.stringify({
            t: 'presence_update',
            name: NET.myName,
            cid: NET.myCid,
            status: getMyPresenceStatus()
          }));
        } catch (e) { }
      }
    }
    function connectPresenceSilently() {
      if (NET.active || NET.spectate || LOCAL_VS.active) return;
      if (NET.ws && (NET.ws.readyState === 0 || NET.ws.readyState === 1)) return;
      const wsUrl = getPreferredWsUrl();
      if (!wsUrl) return;
      NET._pendingConnectAction = 'presence';
      connectViaWsQuick(wsUrl, false);
    }

    function formatPresenceStatus(st) {
      if (st === 'playing') return '<span class="st-pill play">⚔ 対戦中</span>';
      if (st === 'queue') return '<span class="st-pill queue">🎲 ランク検索中</span>';
      if (st === 'waiting') return '<span class="st-pill wait">🏠 ロビー待機</span>';
      if (st === 'spectating') return '<span class="st-pill trn">👁 観戦中</span>';
      return '<span class="st-pill trn">🥊 トレモ中</span>';
    }

    function renderOnlineUsersUI() {
      const users = NET.onlineUsers || [];
      const n = users.length;
      const topBtn = $('bOnlineUsersBtn');
      if (topBtn) {
        topBtn.textContent = NET.presenceConnected ? `🟢 オンライン(${n})` : '🟢 オンライン';
      }
      const cntEl = $('onlineTotalCnt');
      if (cntEl) cntEl.textContent = String(n);
      const chatStat = $('chatOnlineStat');
      if (chatStat) chatStat.textContent = NET.presenceConnected ? `🟢 ${n}人オンライン` : '⚪ オフライン';

      // ロビーモーダル内のコンパクト一覧
      const sumTxt = $('oOnlineCountTxt');
      const miniEl = $('oOnlineMiniList');
      if (sumTxt) {
        sumTxt.textContent = NET.presenceConnected
          ? `🟢 ログイン中ユーザー：${n}人`
          : '⚪ ログイン中ユーザー：未接続（サーバー接続で表示）';
      }
      if (miniEl) {
        if (!NET.presenceConnected) {
          miniEl.textContent = 'ロビー入室またはサーバーURL設定でオンライン一覧が表示されます。';
        } else if (!n) {
          miniEl.textContent = '現在オンラインのプレイヤーを取得中...';
        } else {
          miniEl.innerHTML = users.slice(0, 12).map(u => {
            const isSelf = u.id === NET.selfId;
            const stIcon = u.status === 'playing' ? '⚔' : u.status === 'queue' ? '🎲' : u.status === 'waiting' ? '🏠' : '🥊';
            return `<span style="display:inline-block;margin:2px 6px 2px 0;color:${isSelf ? '#ffd34d' : '#eceef6'}">${stIcon} ${escHtml(u.name || '名無し')}${isSelf ? '(あなた)' : ''}</span>`;
          }).join('') + (n > 12 ? ` ほか${n - 12}人` : '');
        }
      }

      // モーダル内の詳細一覧
      const listEl = $('onlineUserList');
      if (!listEl) return;
      if (!NET.presenceConnected) {
        listEl.innerHTML = '<div style="font-size:12px;color:#8d94ad;padding:12px;text-align:center">サーバーに接続されていません。「🔄 更新」または対戦ロビーから接続してください。</div>';
        return;
      }
      if (!n) {
        listEl.innerHTML = '<div style="font-size:12px;color:#8d94ad;padding:12px;text-align:center">オンラインユーザー情報を取得中...</div>';
        return;
      }
      listEl.innerHTML = users.map(u => {
        const isSelf = u.id === NET.selfId;
        const cName = (CHARS[u.cid] && CHARS[u.cid].name) || '弾キャラ';
        const rVal = Number(u.rate) || 1500;
        const rk = getRankInfo(rVal);
        const ttl = getTitleForStats(u);
        let actBtn = formatPresenceStatus(u.status);
        if (!isSelf && u.status === 'playing' && u.matchId) {
          actBtn += ` <button class="vbtn" data-onl-spec="${u.matchId}" style="margin-left:4px;border-color:#4aa3ff;color:#6fe3ff">👁 観戦</button>`;
        }
        return `<div class="lobby-item${isSelf ? ' self' : ''}" style="flex-wrap:wrap">
          <div>
            <b>${escHtml(u.name || '名無し')}</b>${isSelf ? '<span style="color:#ffd34d;font-size:11px;margin-left:4px">(あなた)</span>' : ''}
            <span class="lobby-badge">${cName}</span>
            <span class="rank-pill" style="color:${rk.col}">${rk.name} ${rVal}</span>
            <span class="title-pill" style="color:${ttl.col}">${ttl.name}</span>
          </div>
          <div style="display:flex;align-items:center;gap:4px">${actBtn}</div>
        </div>`;
      }).join('');

      listEl.querySelectorAll('button[data-onl-spec]').forEach(b => {
        b.addEventListener('pointerdown', () => {
          const mid = Number(b.dataset.onlSpec);
          if (NET.ws && NET.ws.readyState === 1) {
            $('onlineModal').classList.remove('open');
            NET.ws.send(JSON.stringify({ t: 'lobby_spectate', matchId: mid }));
            updateModeUI('観戦に接続中...');
          }
        });
      });
    }

    function openOnlineUsersModal() {
      for (const id of ['tb', 'trn', 'ml', 'cl', 'fbModal', 'rankModal', 'chatModal']) $(id).classList.remove('open');
      $('onlineModal').classList.add('open');
      if (!NET.presenceConnected) connectPresenceSilently();
      renderOnlineUsersUI();
    }

    // ---- ランダムランクマッチ（待ち時間トレーニングモード） ----
    function formatMmSs(sec) {
      const m = Math.floor(sec / 60), s = sec % 60;
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }
    function renderQueueBar() {
      const bar = $('queueBar'), info = $('queueInfo');
      if (!bar || !info) return;
      if (!NET.inRankQueue) { bar.classList.remove('open'); return; }
      bar.classList.add('open');
      const sec = Math.max(0, Math.floor((Date.now() - (NET.rankQueueSince || Date.now())) / 1000));
      const cName = (CHARS[NET.myCid] && CHARS[NET.myCid].name) || '弾キャラ';
      const rVal = (MY_CHAR_RATES[NET.myCid] && MY_CHAR_RATES[NET.myCid].rate) || 1500;
      const cntTxt = NET.rankQueueCount > 0 ? ` / 待機:${NET.rankQueueCount}人` : '';
      info.textContent = `🎲 ランダムランク検索中 [${cName} R:${rVal}] ${formatMmSs(sec)}${cntTxt}`;
    }
    function enterRankQueueOnOpenWs() {
      if (!NET.ws || NET.ws.readyState !== 1) return;
      NET.inLobby = 0;
      NET.inRankQueue = 1;
      NET.rankQueueSince = Date.now();
      NET.rankQueueCount = Math.max(1, NET.rankQueueCount || 1);
      NET.ws.send(JSON.stringify({
        t: 'rank_queue_join',
        name: NET.myName,
        cid: NET.myCid,
        pid: PLAYER_AUTH.pid,
        sec: PLAYER_AUTH.sec,
        ver: GAME_VER
      }));
      sendPresenceUpdate();
      if (NET.rankQueueTimer) clearInterval(NET.rankQueueTimer);
      NET.rankQueueTimer = setInterval(renderQueueBar, 1000);
      renderQueueBar();
      renderLobbyList();
      renderOnlineUsersUI();
      // 待ち時間中はそのままトレーニングモードで練習可能にする
      $('onl').classList.remove('open');
      $('onlineModal').classList.remove('open');
      $('trn').classList.remove('open');
      cSel[0] = NET.myCid; setChars(); resetTrainingPos(1);
      pop(P, '🎲 ランダムランク検索開始！（練習しながら待機）');
      updateModeUI('🎲 ランダムランクマッチ検索中...（待ち時間中はトレーニングモードで練習できます）');
    }
    function startRandomRankQueue() {
      if (NET.active) return;
      const wsUrl = getPreferredWsUrl();
      if (!wsUrl) {
        updateModeUI('ランダムランクマッチにはWebSocketサーバーURLの設定が必要です（詳細から入力）');
        openOnlineModal();
        return;
      }
      if (NET.ws && NET.ws.readyState === 1 && NET.mode === 'ws') {
        enterRankQueueOnOpenWs();
      } else {
        NET._pendingConnectAction = 'rank_queue';
        connectViaWsQuick(wsUrl, false);
      }
    }
    function stopRankQueueUI(silent) {
      NET.inRankQueue = 0;
      NET.rankQueueCount = 0;
      if (NET.rankQueueTimer) { clearInterval(NET.rankQueueTimer); NET.rankQueueTimer = null; }
      renderQueueBar();
      if (!silent) {
        sendPresenceUpdate();
        renderOnlineUsersUI();
        pop(P, 'マッチングをキャンセルしました');
        updateModeUI('ランダムランクマッチの待機をキャンセルしました');
      }
    }
    function cancelRandomRankQueue() {
      if (NET.inRankQueue && NET.ws && NET.ws.readyState === 1) {
        try { NET.ws.send(JSON.stringify({ t: 'rank_queue_leave' })); } catch (e) { }
      }
      stopRankQueueUI(0);
    }

    // ---- オンラインチャット機能 ----
    function fmtChatTime(ts) {
      try {
        const d = new Date(ts || Date.now());
        return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      } catch (e) { return ''; }
    }
    function updateChatBadge() {
      const b = $('chatBadge');
      if (!b) return;
      if (chatUnread > 0) {
        b.style.display = 'inline-block';
        b.textContent = chatUnread > 99 ? '99+' : String(chatUnread);
      } else {
        b.style.display = 'none';
      }
    }
    function showChatToast(m) {
      if ($('chatModal').classList.contains('open') || NET.active || LOCAL_VS.active) return;
      const el = $('chatToast');
      if (!el) return;
      el.innerHTML = `<span style="color:#6fe3ff;font-weight:bold">💬 ${escHtml(m.name || '名無し')}</span>：${escHtml(m.text || '')}`;
      el.classList.add('open');
      if (chatToastTimer) clearTimeout(chatToastTimer);
      chatToastTimer = setTimeout(() => el.classList.remove('open'), 3600);
    }
    function renderChatLog() {
      const box = $('chatLog');
      if (!box) return;
      if (!CHAT_LOGS.length) {
        box.innerHTML = '<div style="font-size:12px;color:#8d94ad;text-align:center;margin:auto">まだメッセージはありません。挨拶や対戦募集を送ってみましょう！</div>';
        return;
      }
      box.innerHTML = CHAT_LOGS.map(m => {
        if (m.sys) {
          return `<div class="chat-msg sys">${escHtml(m.text)} <span style="opacity:.65;font-size:10px">${fmtChatTime(m.ts)}</span></div>`;
        }
        const isMe = (m.pid && m.pid === PLAYER_AUTH.pid) || (m.selfId && m.selfId === NET.selfId);
        const cName = (CHARS[m.cid] && CHARS[m.cid].name) || '';
        const rk = getRankInfo(m.rate || 1500);
        return `<div class="chat-msg${isMe ? ' me' : ''}">
          <div class="chat-meta">
            <b style="color:${isMe ? '#ffd34d' : '#eceef6'}">${escHtml(m.name || '名無し')}</b>
            ${cName ? `<span class="lobby-badge" style="margin-left:0">${cName}</span>` : ''}
            ${m.rate ? `<span class="rank-pill" style="margin-left:0;color:${rk.col}">${rk.name} ${m.rate}</span>` : ''}
            <span style="margin-left:auto">${fmtChatTime(m.ts)}</span>
          </div>
          <div>${escHtml(m.text || '')}</div>
        </div>`;
      }).join('');
      box.scrollTop = box.scrollHeight;
    }
    function receiveChatMessage(m) {
      CHAT_LOGS.push(m);
      if (CHAT_LOGS.length > 80) CHAT_LOGS.shift();
      renderChatLog();
      const isMe = (m.pid && m.pid === PLAYER_AUTH.pid) || (m.selfId && m.selfId === NET.selfId);
      if (!$('chatModal').classList.contains('open') && !isMe) {
        chatUnread++;
        updateChatBadge();
        showChatToast(m);
        se('chg');
      }
    }
    function sendChatMessage(rawText) {
      const text = String(rawText || '').trim().slice(0, 140);
      if (!text) return;
      const myRate = (MY_CHAR_RATES[NET.myCid] && MY_CHAR_RATES[NET.myCid].rate) || 1500;
      if (NET.ws && NET.ws.readyState === 1 && NET.mode === 'ws') {
        NET.ws.send(JSON.stringify({
          t: 'chat_send',
          name: NET.myName,
          cid: NET.myCid,
          rate: myRate,
          pid: PLAYER_AUTH.pid,
          text
        }));
      } else {
        receiveChatMessage({
          name: NET.myName,
          cid: NET.myCid,
          rate: myRate,
          pid: PLAYER_AUTH.pid,
          text,
          ts: Date.now()
        });
        const hint = $('chatHint');
        if (hint) hint.textContent = '※オフラインのため自分の画面のみに表示しています（オンライン接続で全員に届きます）';
      }
      const inp = $('chatInp');
      if (inp) inp.value = '';
    }
    function openChatModal() {
      for (const id of ['tb', 'trn', 'ml', 'cl', 'fbModal', 'rankModal', 'onlineModal']) $(id).classList.remove('open');
      $('chatToast').classList.remove('open');
      $('chatModal').classList.add('open');
      chatUnread = 0;
      updateChatBadge();
      if (!NET.presenceConnected) connectPresenceSilently();
      const hint = $('chatHint');
      if (hint) {
        hint.textContent = NET.presenceConnected
          ? 'オンライン全員とリアルタイムに会話できます（最大140文字）'
          : 'サーバーに接続するとオンライン全員とリアルタイムに会話できます';
      }
      renderOnlineUsersUI();
      renderChatLog();
    }

    $('bOnlineUsersBtn').addEventListener('pointerdown', e => { e.stopPropagation(); openOnlineUsersModal(); });
    $('bOnlineMenu').addEventListener('pointerdown', openOnlineUsersModal);
    $('oOpenOnlineModalBtn').addEventListener('pointerdown', openOnlineUsersModal);
    $('onlineCloseBtn').addEventListener('pointerdown', () => $('onlineModal').classList.remove('open'));
    $('onlineStartRandBtn').addEventListener('pointerdown', startRandomRankQueue);
    $('onlineOpenLobbyBtn').addEventListener('pointerdown', () => { $('onlineModal').classList.remove('open'); openOnlineModal(); });
    $('onlineOpenChatBtn').addEventListener('pointerdown', openChatModal);
    $('onlineReconnectBtn').addEventListener('pointerdown', () => {
      if (NET.ws && NET.ws.readyState === 1) sendPresenceUpdate();
      else connectPresenceSilently();
      renderOnlineUsersUI();
    });

    $('btnRandomRank').addEventListener('pointerdown', startRandomRankQueue);
    $('btnQueueCancel').addEventListener('pointerdown', e => { e.stopPropagation(); cancelRandomRankQueue(); });

    $('bChatBtn').addEventListener('pointerdown', e => { e.stopPropagation(); openChatModal(); });
    $('bChatMenu').addEventListener('pointerdown', openChatModal);
    $('oOpenChatBtn').addEventListener('pointerdown', openChatModal);
    $('chatToast').addEventListener('pointerdown', openChatModal);
    $('chatCloseBtn').addEventListener('pointerdown', () => $('chatModal').classList.remove('open'));
    $('chatSendBtn').addEventListener('pointerdown', () => sendChatMessage($('chatInp').value));
    $('chatInp').addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        sendChatMessage($('chatInp').value);
      }
    });
    document.querySelectorAll('#chatStampRow .vbtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => sendChatMessage(btn.dataset.stamp));
    });

    /* ======================= iOS：画面拡大の防止 ======================= */
    (function antiZoom() {
      const stop = e => e.preventDefault();
      ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, stop, { passive: false }));
      document.addEventListener('touchmove', e => {
        if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault();
      }, { passive: false });
      let lastEnd = 0;
      document.addEventListener('touchend', e => {
        const now = Date.now();
        const inField = e.target && e.target.closest && e.target.closest('input,textarea,select');
        if (now - lastEnd < 350 && !inField) e.preventDefault();   // ダブルタップ拡大の無効化
        lastEnd = now;
      }, { passive: false });
      document.addEventListener('dblclick', stop, { passive: false });
      document.addEventListener('contextmenu', e => { if (!(e.target.closest && e.target.closest('input,textarea'))) e.preventDefault() });
      const meta = document.querySelector('meta[name=viewport]');
      const BASE = 'width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
      function resetZoom() {
        if (!meta) return;
        meta.setAttribute('content', BASE.replace('maximum-scale=1', 'maximum-scale=1.0001'));
        setTimeout(() => meta.setAttribute('content', BASE), 120);
        try { window.scrollTo(0, 0) } catch (e) { }
      }
      if (window.visualViewport) {
        visualViewport.addEventListener('resize', () => { if (visualViewport.scale > 1.02) resetZoom() });
      }
      addEventListener('orientationchange', () => setTimeout(resetZoom, 300));
      $('bzoom').addEventListener('pointerdown', () => { resetZoom(); $('tb').classList.remove('open') });
    })();

    /* ======================= スマホ：横画面を既定にする ======================= */
    (function landscapeDefault() {
      const coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;
      if (!coarse) return;
      let skip = false;
      try { skip = sessionStorage.getItem('fgt2d_portrait_ok') === '1' } catch (e) { }
      if (!skip) document.body.classList.add('needland');
      $('rotSkip').addEventListener('pointerdown', () => {
        document.body.classList.remove('needland');
        try { sessionStorage.setItem('fgt2d_portrait_ok', '1') } catch (e) { }
      });
      // 対応ブラウザ(主にAndroid Chrome)では最初のタッチで全画面＋横固定
      function lockLandscape() {
        try {
          const lock = () => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { }) };
          const el = document.documentElement;
          if (/Android/i.test(navigator.userAgent) && el.requestFullscreen && !document.fullscreenElement) {
            el.requestFullscreen().then(lock).catch(lock);
          } else lock();
        } catch (e) { }
      }
      addEventListener('pointerdown', lockLandscape, { once: true });
    })();

