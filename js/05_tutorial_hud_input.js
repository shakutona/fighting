    /* =========================================================================
       初心者向けインタラクティブ・チュートリアル（操作方法＋格闘ゲームの読み合い）
       ========================================================================= */
    const TUT_LESSONS = [
      {
        id: 'move_guard',
        title: 'Lesson 1/12：前歩きとガードの基本',
        cid: 0, ecid: 1,
        steps: [
          {
            goal: '① 相手に向かって「→（前）」に歩き、ゲージを 0.4本 以上溜めよう！',
            tip: '読み合い：このゲームは「前歩き」するだけでゲージが増えます。守るだけでなく前に出る勇気が有利を生みます。',
            need: 1, mode: 'idle', pGauge: 0, eGauge: 0, pX: 140, eX: 500
          },
          {
            goal: '② 相手が攻めてきます！「←（後ろ）」または「↙（しゃがみ後ろ）」で 2回ガード しよう！',
            tip: '読み合い：立ちガード(←)は中段・ジャンプ攻撃を防ぎ、しゃがみガード(↙)は下段を防ぎます。基本は↙が安全！',
            need: 2, mode: 'attack_mid', pGauge: 1, eGauge: 0, pX: 250, eX: 350
          }
        ]
      },
      {
        id: 'high_low',
        title: 'Lesson 2/12：中段と下段の2択（崩しの読み合い）',
        cid: 0, ecid: 1,
        steps: [
          {
            goal: '① 相手はしゃがみガードを固めています。「→ + P（中段）」を当てて崩そう！',
            tip: '読み合い：しゃがみガードばかりする相手には「→+P（中段）」が刺さります。発生前のオレンジ光が目印！',
            need: 1, mode: 'guard_crouch', pGauge: 1, eGauge: 0, pX: 270, eX: 350
          },
          {
            goal: '② 今度は相手が立ちガードしています。「↓ + K（下段）」で足元を払おう！',
            tip: '読み合い：中段を見せて相手を立たせたら「↓+K（下段）」が通ります。中段と下段の揺さぶりが攻めの基本！',
            need: 1, mode: 'guard_stand', pGauge: 1, eGauge: 0, pX: 265, eX: 355
          }
        ]
      },
      {
        id: 'throw_gb',
        title: 'Lesson 3/12：投げとガードブレイク（鉄壁ガード破壊）',
        cid: 1, ecid: 0,
        steps: [
          {
            goal: '① 完璧にガードする相手に近づき、「投げ」（または P+K）で崩そう！',
            tip: '読み合い：中下段を全部ガードしてくる相手には「投げ」が有効！逆に投げを読んだら同じ瞬間に投げで「投げ抜け」可能。',
            need: 1, mode: 'guard_all', pGauge: 1, eGauge: 2, pX: 280, eX: 345
          },
          {
            goal: '② ガード中の相手に「→ + S（ガードブレイク）」をガードさせて破壊しよう！',
            tip: '読み合い：GB(0.25本)は2発までアーマーで耐えつつガード破壊＆相手ゲージ-1！直撃なら1000ダメージ＋長ダウン！',
            need: 1, mode: 'guard_all', pGauge: 2, eGauge: 2, pX: 265, eX: 355
          }
        ]
      },
      {
        id: 'antiair',
        title: 'Lesson 4/12：対空の読み合い（飛び込みを落とす）',
        cid: 0, ecid: 1,
        steps: [
          {
            goal: 'ジャンプ攻撃で飛び込んでくる相手を「→ + SP（対空技）」で 2回 撃ち落とそう！',
            tip: '読み合い：→+SPには「対空無敵」があり空中の打撃に一方的に勝ちます。飛びを落とせば相手は地上戦を強いられます！',
            need: 2, mode: 'jump_in', pGauge: 2, eGauge: 0, pX: 220, eX: 390
          }
        ]
      },
      {
        id: 'cancel_ex',
        title: 'Lesson 5/12：小技キャンセルとEX技（火力アップ）',
        cid: 3, ecid: 1,
        steps: [
          {
            goal: '① 密着から「↓ + P」を当て、すぐ「→ + SP」か「← + SP」へキャンセルして 2技コンボ を決めよう！',
            tip: 'コツ：P技が当たった瞬間にSPを押すと隙を消して必殺技が出ます（コンボ補正は技数ごとに-20%）。',
            need: 1, mode: 'idle', pGauge: 2, eGauge: 0, pX: 285, eX: 345
          },
          {
            goal: '② P技（↓+P や 5P）を当てた直後に「EXボタン（方向+EX）」で EXキャンセル を決めよう！',
            tip: '読み合い：ゲージ1本で通常技から強力なEX技へ！倒し切りや大ダメージを狙う時の必須テクです。',
            need: 1, mode: 'idle', pGauge: 4, eGauge: 0, pX: 285, eX: 345
          }
        ]
      },
      {
        id: 'defense',
        title: 'Lesson 6/12：守りの切り札（バクステ＆無敵切り返し）',
        cid: 0, ecid: 1,
        steps: [
          {
            goal: '① 「← を2回素早く入力（← ←）」してバックステップを出そう！',
            tip: '読み合い：バクステの出始め1〜4Fは完全無敵！相手の投げや打撃をかわす読み合いに使えます。',
            need: 1, mode: 'idle', pGauge: 2, eGauge: 0, pX: 280, eX: 370
          },
          {
            goal: '② 相手の攻撃をガード（←）している間に「← + S（無敵切り返し）」を発動しよう！',
            tip: '読み合い：ゲージ1本で完全無敵の切り返し！ダメージは0ですが確定反撃がなく、攻めを安全にリセットできます。',
            need: 1, mode: 'pressure', pGauge: 2, eGauge: 0, pX: 260, eX: 340
          }
        ]
      },
      {
        id: 'punish_super',
        title: 'Lesson 7/12：パニッシュ（確反）と超必殺技',
        cid: 1, ecid: 0,
        steps: [
          {
            goal: '① 相手が大技を空振りします！動きが止まった後隙に攻撃を当てて「パニッシュ」を決めよう！',
            tip: '読み合い：技の後隙に当てると「パニッシュ」となりダメージ1.2倍＆硬直+2F！相手の大振りを誘って狩ろう。',
            need: 1, mode: 'whiff_heavy', pGauge: 4, eGauge: 0, pX: 220, eX: 390
          },
          {
            goal: '② ゲージ満タン！「超必殺技」ボタン（または EX+SP）で大逆転の一撃を当てよう！',
            tip: '読み合い：超必殺技は4本消費の一発逆転技（コンボ中でも最低保証50%）。ここぞの場面で決めよう！',
            need: 1, mode: 'idle', pGauge: 4, eGauge: 0, pX: 255, eX: 375
          }
        ]
      },
      {
        id: 'gb_adv',
        title: 'Lesson 8/12：GB応用（キャンセルGB＆GB返し）',
        cid: 0, ecid: 1,
        steps: [
          {
            goal: '① 相手にP技（↓+P や 5P）をガードさせ、すぐ「→ + S」へキャンセルしてガードブレイクを決めよう！',
            tip: '読み合い：P技からキャンセルでGBを出すと相手が反応しにくく、ガードを割って一気にゲージも奪えます！',
            need: 1, mode: 'guard_all', pGauge: 2, eGauge: 2, pX: 270, eX: 350
          },
          {
            goal: '② 相手がGB（→+S）を撃ってきます！こちらも「→ + S」を合わせてアーマーで耐える「GB返し」を決めよう！',
            tip: '読み合い：相手のGBが見えたら自分のGBで受け止めれば、アーマーで耐えてそのままパニッシュ反撃（1200ダメ）が確定します！',
            need: 1, mode: 'gb_attack', pGauge: 2, eGauge: 4, pX: 255, eX: 365
          }
        ]
      },
      {
        id: 'tech_jump',
        title: 'Lesson 9/12：投げ抜けとジャンプ攻め（中段飛び込み）',
        cid: 0, ecid: 1,
        steps: [
          {
            goal: '① 相手が密着して投げてきます！掴まれた瞬間に「投げ」（または P+K）を押して投げ抜けしよう！',
            tip: '読み合い：通常投げは掴まれた直後に10Fの投げ抜け猶予があります。相手の投げを読んだら落ち着いて抜けよう！',
            need: 1, mode: 'throw_try', pGauge: 1, eGauge: 0, pX: 275, eX: 340
          },
          {
            goal: '② しゃがみガードで固まる相手に「↗ジャンプ → 空中で P か K」を当てて崩そう！',
            tip: '読み合い：ジャンプ攻撃はすべて中段＆下半身無敵！しゃがみガードを崩しつつそのまま地上コンボへ繋げます。',
            need: 1, mode: 'guard_crouch', pGauge: 1, eGauge: 0, pX: 220, eX: 380
          }
        ]
      },
      {
        id: 'charge_stock',
        title: 'Lesson 10/12：タメ技と特殊キャラのストック戦術',
        cid: 0, ecid: 1,
        steps: [
          {
            goal: '① 弾キャラで「SP」を長押し（30F最大タメ）し、最強強度の「メガ・キャノン」を相手に当てよう！',
            tip: '読み合い：メガ・キャノンは弾強度3で相手の飛び道具をかき消して進み、ガードされても大幅有利＋削りダメージ！',
            need: 1, mode: 'idle', cid: 0, ecid: 1, pGauge: 1, eGauge: 0, pX: 190, eX: 430
          },
          {
            goal: '② 特殊キャラで近づき「↓ + SP（エナジーソウ）」か「↓ + EX」を決めてブーメランストックを増やそう！',
            tip: '読み合い：コマ投げヒットでゲージ強奪と同時に弾ストックが増加（通常+1 / EXは一気にMAX4）！背面の弾数を意識しよう。',
            need: 1, mode: 'guard_all', cid: 2, ecid: 0, pGauge: 2, eGauge: 2, pStock: 0, pX: 270, eX: 350
          }
        ]
      },
      {
        id: 'shura_tech',
        title: 'Lesson 11/12：修羅キャラ実践（コマンド技＆旋風脚追撃）',
        cid: 3, ecid: 1,
        steps: [
          {
            goal: '① 波動(↓↘→+P)・昇龍(→↓↘+P)・竜巻(↓↙←+K)のいずれかをコマンド入力で出そう！',
            tip: 'コツ：8角スティックの角に沿って回すとコマンドが出やすくなります！コマンド入力版は威力が1.2倍にアップ！',
            need: 1, mode: 'idle', pGauge: 2, eGauge: 0, pX: 230, eX: 390
          },
          {
            goal: '② 「← + SP（旋風脚）」で相手をきりもみ浮かせにし、落下中へ追撃して 2技コンボ を決めよう！',
            tip: '読み合い：旋風脚は少し宙に浮きながら前進（下段すかし＆下半身弾無敵）。ヒット後は2Pや昇焔拳で追撃できます！',
            need: 1, mode: 'idle', pGauge: 2, eGauge: 0, pX: 245, eX: 375
          }
        ]
      },
      {
        id: 'combo_spar',
        title: 'Lesson 12/12：連打キャンセル＆実戦スパーリング',
        cid: 1, ecid: 0,
        steps: [
          {
            goal: '① 肉弾キャラで密着から「↓+P 連打」または「↓+K → ←+P」の連打キャンセルで 2技コンボ を決めよう！',
            tip: 'コツ：小技(2P)はヒット/ガード時に連打するだけで連続発動！肉弾の2Kは後ろPへ繋いでさらに必殺技キャンセル可能！',
            need: 1, mode: 'idle', pGauge: 2, eGauge: 0, pX: 285, eX: 345
          },
          {
            goal: '② 卒業試験！弱CPUを相手に、これまで学んだ技で合計 3000 ダメージを与えよう！',
            tip: '実戦ポイント：中下段・投げ・対空・キャンセル・GBを織り交ぜて攻めよう！これでオンライン対戦の準備はバッチリ！',
            need: 3000, mode: 'cpu_weak', pGauge: 2, eGauge: 1, pX: 200, eX: 440
          }
        ]
      }
    ];

    const TUT = {
      active: 0, lessonIdx: 0, stepIdx: 0, count: 0, clearT: 0, timer: 0, flag: 0,
      cleared: {}
    };
    try {
      const tc = JSON.parse(localStorage.getItem('fgt2d_tut_clear') || 'null');
      if (tc && typeof tc === 'object') TUT.cleared = tc;
    } catch (e) { }
    function saveTutClear() {
      try { localStorage.setItem('fgt2d_tut_clear', JSON.stringify(TUT.cleared)); } catch (e) { }
    }
    function currentTutStep() {
      const l = TUT_LESSONS[TUT.lessonIdx];
      return l ? l.steps[TUT.stepIdx] : null;
    }
    function renderTutBar() {
      const bar = $('tutBar');
      if (!bar) return;
      if (!TUT.active) { bar.classList.remove('open'); return; }
      const l = TUT_LESSONS[TUT.lessonIdx], st = currentTutStep();
      bar.classList.add('open');
      bar.classList.toggle('clear', TUT.clearT > 0);
      $('tutTitle').textContent = '📘 ' + l.title;
      $('tutProg').textContent = TUT.clearT > 0 ? '✅ CLEAR!' : `${TUT.count} / ${st.need}`;
      $('tutGoal').textContent = TUT.clearT > 0 ? '🎉 ナイス！次のステップへ進みます...' : st.goal;
      $('tutTip').textContent = st.tip;
    }
    function setupTutStep() {
      const l = TUT_LESSONS[TUT.lessonIdx], st = currentTutStep();
      if (!l || !st) return;
      TUT.count = 0; TUT.clearT = 0; TUT.timer = 0; TUT.flag = 0;
      const pCid = st.cid !== undefined ? st.cid : l.cid;
      const eCid = st.ecid !== undefined ? st.ecid : l.ecid;
      cSel = [pCid, eCid];
      setChars();
      for (const q of [P, E]) {
        const mh = CHARS[q.cid].maxHp || 10000;
        Object.assign(q, {
          hp: mh, rhp: mh, maxHp: mh, s: 'i', t: 0, dnMax: 50, supCd: 0, y: 0, vy: 0, vx: 0, cmb: 0, fb: 0, cr: 0, airUsed: 0, airFbUsed: 0, n: '',
          stock: q.cid === 2 ? 2 : 0, boomLv: 0, thWin: 0, thTarget: null, chaosQ: 0, chaosT: 0, chaosIdx: 0, chaosSid: 0,
          popT: 0, cd: 0, dn: 0, cs: 0, cmbSids: [], twT: 0, twSid: 0, spinHits: 0, spinKd: 0, spinStun: 0, exGlow: 0,
          armLeft: 0, armFlash: 0, cmdBonus: 0, justWoke: 0, dirHist: [], shunSeq: [], pend: [],
          pullAnimT: 0, pullAnimMax: 12, pulledT: 0, pulledMax: 10, pulledFromX: 0, pulledToX: 0,
          crossDive: 0, crossDir: 1
        });
      }
      if (st.pStock !== undefined) P.stock = st.pStock;
      P.x = st.pX; E.x = st.eX;
      P.f = 1; E.f = -1;
      P.g = st.pGauge; E.g = st.eGauge;
      fbs = []; sparks = []; msg = ''; ph = 0; cutT = 0; goT = 0; HS = 0; pnT = 0;
      resetFM();
      renderTutBar();
    }
    function startTutorial(lessonIdx = 0) {
      if (NET.active || LOCAL_VS.active) return;
      TUT.active = 1;
      TUT.lessonIdx = Math.max(0, Math.min(TUT_LESSONS.length - 1, lessonIdx));
      TUT.stepIdx = 0;
      TRN.recState = 0; TRN.ctrl2P = 0;
      $('tutModal').classList.remove('open');
      $('trn').classList.remove('open');
      $('tb').classList.remove('open');
      setupTutStep();
      updateModeUI();
      pop(P, 'チュートリアル開始！');
    }
    function stopTutorial(silent) {
      if (!TUT.active) return;
      TUT.active = 0;
      TUT.clearT = 0;
      renderTutBar();
      if (!silent) {
        resetTrainingPos(1);
        updateModeUI();
      }
    }
    function advanceTutProgress(delta = 1) {
      const st = currentTutStep();
      if (!st || TUT.clearT > 0) return;
      TUT.count = Math.min(st.need, TUT.count + delta);
      se('chg');
      if (TUT.count >= st.need) {
        TUT.clearT = 75;
        pop(P, 'CLEAR!!');
        se('fight');
      } else {
        pop(P, `OK! (${TUT.count}/${st.need})`);
      }
      renderTutBar();
    }
    function onTutEvent(evt, d) {
      if (!TUT.active || NET.active || LOCAL_VS.active || TUT.clearT > 0) return;
      const l = TUT_LESSONS[TUT.lessonIdx], st = currentTutStep();
      if (!l || !st) return;
      if (l.id === 'move_guard' && TUT.stepIdx === 1 && evt === 'guard' && d.o === P) {
        advanceTutProgress();
      } else if (l.id === 'high_low' && TUT.stepIdx === 0 && evt === 'hit' && d.p === P && d.m && d.m.h === 'm' && !d.m.air) {
        advanceTutProgress();
      } else if (l.id === 'high_low' && TUT.stepIdx === 1 && evt === 'hit' && d.p === P && d.m && d.m.h === 'l') {
        advanceTutProgress();
      } else if (l.id === 'throw_gb' && TUT.stepIdx === 0 && evt === 'throw' && d.p === P) {
        advanceTutProgress();
      } else if (l.id === 'throw_gb' && TUT.stepIdx === 1 && evt === 'gb' && d.p === P) {
        advanceTutProgress();
      } else if (l.id === 'antiair' && TUT.stepIdx === 0 && evt === 'hit' && d.p === P && d.wasAir && d.m && (d.m.up || d.m.aaInv || d.m.antiAir)) {
        advanceTutProgress();
      } else if (l.id === 'cancel_ex' && TUT.stepIdx === 0 && evt === 'hit' && d.p === P && d.cmb >= 2 && d.m && ['NS', 'FS', 'DS', 'BS', 'FB'].includes(d.m.k)) {
        advanceTutProgress();
      } else if (l.id === 'cancel_ex' && TUT.stepIdx === 1 && evt === 'ex_cancel' && d.p === P) {
        advanceTutProgress();
      } else if (l.id === 'defense' && TUT.stepIdx === 0 && evt === 'bstep' && d.p === P) {
        advanceTutProgress();
      } else if (l.id === 'defense' && TUT.stepIdx === 1 && evt === 'rev' && d.p === P) {
        advanceTutProgress();
      } else if (l.id === 'punish_super' && TUT.stepIdx === 0 && evt === 'hit' && d.p === P && d.pun) {
        advanceTutProgress();
      } else if (l.id === 'punish_super' && TUT.stepIdx === 1 && evt === 'hit' && d.p === P && d.m && (d.m.k === 'SUP' || (d.fbSpec && d.fbSpec.beam))) {
        advanceTutProgress();
      } else if (l.id === 'gb_adv' && TUT.stepIdx === 0 && evt === 'gb' && d.p === P && d.fromCancel) {
        advanceTutProgress();
      } else if (l.id === 'gb_adv' && TUT.stepIdx === 1 && evt === 'gb_counter' && d.o === P) {
        advanceTutProgress();
      } else if (l.id === 'tech_jump' && TUT.stepIdx === 0 && evt === 'tech' && d.p === P) {
        advanceTutProgress();
      } else if (l.id === 'tech_jump' && TUT.stepIdx === 1 && evt === 'hit' && d.p === P && d.m && d.m.air) {
        advanceTutProgress();
      } else if (l.id === 'charge_stock' && TUT.stepIdx === 0 && evt === 'hit' && d.p === P && d.fbSpec === FBS.z_mega) {
        advanceTutProgress();
      } else if (l.id === 'charge_stock' && TUT.stepIdx === 1 && evt === 'throw' && d.p === P && d.m && (d.m.hitStockAdd || d.m.hitStockMax)) {
        advanceTutProgress();
      } else if (l.id === 'shura_tech' && TUT.stepIdx === 0 && evt === 'cmd_special' && d.p === P) {
        advanceTutProgress();
      } else if (l.id === 'shura_tech' && TUT.stepIdx === 1 && evt === 'hit' && d.p === P) {
        if (d.m && d.m.spinLaunch) TUT.flag = 1;
        else if (TUT.flag && d.cmb >= 2) advanceTutProgress();
      } else if (l.id === 'combo_spar' && TUT.stepIdx === 0) {
        if (evt === 'rapid' && d.p === P) TUT.flag = 1;
        else if (evt === 'hit' && d.p === P && TUT.flag && d.cmb >= 2) advanceTutProgress();
      } else if (l.id === 'combo_spar' && TUT.stepIdx === 1) {
        if (evt === 'hit' && d.p === P && d.dm > 0) advanceTutProgress(d.dm);
        else if (evt === 'throw_dmg' && d.p === P && d.dmg > 0) advanceTutProgress(d.dmg);
      }
    }
    function tutorialDummyAI(c, p, i) {
      i.l = i.r = i.u = i.d = 0; i.pr = {}; i.h = {};
      const l = TUT_LESSONS[TUT.lessonIdx], st = currentTutStep();
      if (!l || !st) return;

      if (c.s === 'i' && TUT.flag) TUT.flag = 0;

      // Step 1-1: 前歩きゲージチェック
      if (l.id === 'move_guard' && TUT.stepIdx === 0 && TUT.clearT === 0 && p.g >= 0.4) {
        advanceTutProgress();
      }
      // ゲージ不足で詰まないよう必要最低限を補充
      if (st.pGauge >= 2 && p.g < 1.2 && p.s === 'i') p.g = st.pGauge;
      if (l.id === 'punish_super' && TUT.stepIdx === 1 && p.g < 4 && p.s === 'i') { p.g = 4; p.supCd = 0; }
      if ((l.id === 'throw_gb' || l.id === 'gb_adv') && c.g < 1.5 && c.s === 'i') c.g = 3;

      if (TUT.clearT > 0) {
        TUT.clearT--;
        if (TUT.clearT === 0) {
          if (TUT.stepIdx + 1 < l.steps.length) {
            TUT.stepIdx++;
            setupTutStep();
          } else {
            TUT.cleared[l.id] = 1;
            saveTutClear();
            if (TUT.lessonIdx + 1 < TUT_LESSONS.length) {
              TUT.lessonIdx++;
              TUT.stepIdx = 0;
              setupTutStep();
            } else {
              pop(P, '全チュートリアル制覇！');
              stopTutorial(0);
              openTutModal();
            }
          }
        }
        return;
      }

      TUT.timer++;
      const dist = Math.abs(p.x - c.x);
      const fw = c.f > 0 ? 'r' : 'l', bk = c.f > 0 ? 'l' : 'r';

      if (st.mode === 'idle') return;
      if (st.mode === 'guard_crouch') { i[bk] = 1; i.d = 1; return; }
      if (st.mode === 'guard_stand') { i[bk] = 1; i.d = 0; return; }
      if (st.mode === 'guard_all') { applyDummyGuard(c, p, i); return; }
      if (st.mode === 'attack_mid') {
        if (dist > 105) { i[fw] = 1; return; }
        if (c.s === 'i' && TUT.timer % 55 === 0) i.pr.P = 1;
        return;
      }
      if (st.mode === 'jump_in') {
        if (c.s === 'air' && c.vy > 0 && !c.airUsed) { i.pr.K = 1; return; }
        if (c.s === 'i') {
          if (dist > 195) { i[fw] = 1; return; }
          if (dist < 115) { i[bk] = 1; return; }
          if (TUT.timer % 58 === 0) { i.u = 1; i[fw] = 1; }
        }
        return;
      }
      if (st.mode === 'pressure') {
        if (dist > 95) { i[fw] = 1; return; }
        if (c.s === 'i' && TUT.timer % 32 === 0) { i.pr.K = 1; }
        return;
      }
      if (st.mode === 'whiff_heavy') {
        if (dist < 115) { i[bk] = 1; return; }
        if (dist > 165) { i[fw] = 1; return; }
        if (c.s === 'i' && TUT.timer % 68 === 0) { i.pr.P = 1; }
        return;
      }
      if (st.mode === 'gb_attack') {
        if (c.s === 'i') {
          if (dist > 120) { i[fw] = 1; return; }
          if (TUT.timer % 75 === 0) { i[fw] = 1; i.pr.SYS = 1; }
        }
        return;
      }
      if (st.mode === 'throw_try') {
        if (c.s === 'i') {
          if (dist > 64) { i[fw] = 1; return; }
          if (TUT.timer % 54 === 0) { i.pr.T = 1; }
        }
        return;
      }
      if (st.mode === 'cpu_weak') {
        cpuLogic(c, p, i, 2);
        return;
      }
    }

    function lb(x, y, a, l, b, m) {
      const jx = x + Math.sin(R(a)) * l, jy = y + Math.cos(R(a)) * l;
      X.moveTo(x, y); X.lineTo(jx, jy); X.lineTo(jx + Math.sin(R(b)) * m, jy + Math.cos(R(b)) * m);
    }

    function body(p) {
      const y = G + p.y, h = p.cr ? 56 : 88, s = p.s;
      const po = getPose(p);
      const piv = po.pivY !== undefined ? po.pivY : 42;

      X.save(); X.translate(p.x, y); X.scale(p.f, 1); X.lineCap = 'round'; X.lineJoin = 'round';
      X.fillStyle = 'rgba(0,0,0,.35)'; X.beginPath(); X.ellipse(0, -p.y, s === 'dn' && p.t > 15 ? 38 : 24, 5, 0, 0, 7); X.fill();
      const sp = SPRITES[p.cid];
      const armorEndVis = p.m ? (p.m.armorEnd || p.m.s) : 0;
      const armorActive = (p.s === 'atk' && p.m && p.armLeft > 0 && p.fr >= (p.m.armorStart || TUNE.gbArmorStart) && p.fr < armorEndVis);
      if (p.armFlash > 0 || armorActive) {
        const isFl = p.armFlash > 0;
        const grdA = X.createRadialGradient(0, -45, 6, 0, -45, isFl ? 60 : 48);
        grdA.addColorStop(0, isFl ? 'rgba(255,255,255,0.58)' : 'rgba(255,211,77,0.34)');
        grdA.addColorStop(0.65, isFl ? 'rgba(255,211,77,0.32)' : 'rgba(255,159,67,0.16)');
        grdA.addColorStop(1, 'rgba(255,159,67,0)');
        X.fillStyle = grdA;
        X.beginPath(); X.arc(0, -45, isFl ? 60 : 48, 0, 7); X.fill();
      }
      if (p.s === 'atk' && p.m && (p.m.strikeInv || p.m.ghost)) {
        X.globalAlpha = 0.48;
      }
      if (p.s === 'atk' && p.m && p.m.parry && p.fr >= p.m.parryStart && p.fr <= p.m.parryEnd) {
        X.save();
        const pa = 0.55 + 0.35 * Math.sin(FR * 0.45);
        X.strokeStyle = `rgba(56,217,169,${pa.toFixed(2)})`;
        X.lineWidth = 2.6;
        X.beginPath(); X.arc(4, -46, 30 + Math.sin(FR * 0.4) * 3, 0, 7); X.stroke();
        X.strokeStyle = `rgba(255,226,80,${(pa * 0.7).toFixed(2)})`;
        X.lineWidth = 1.4;
        X.beginPath(); X.arc(4, -46, 22, -1.3, 1.3); X.stroke();
        X.restore();
      }
      if (p.s === 'atk' && p.m && p.m.parry && p.fr > p.m.parryEnd) {
        const rf = p.fr - p.m.parryEnd;
        const rTot = Math.max(1, (p.m.t || 72) - p.m.parryEnd);
        X.save();
        if (rf <= 10) {
          // 当て身受付終了の瞬間：青いリングが砕け散る演出
          const bk = rf / 10;
          X.strokeStyle = `rgba(140,220,255,${(0.75 * (1 - bk)).toFixed(2)})`;
          X.lineWidth = 2;
          for (let si = 0; si < 5; si++) {
            const ang = si * 1.25 + 0.3;
            const r0 = 28 + bk * 18;
            X.beginPath();
            X.arc(4, -46, r0, ang, ang + 0.45);
            X.stroke();
          }
        }
        if (rf < rTot - 6) {
          // 硬直中：無防備な汗粒＆よろめき線
          const pulse = 0.45 + 0.45 * Math.sin(FR * 0.38);
          X.fillStyle = `rgba(111,227,255,${pulse.toFixed(2)})`;
          const dropY = -66 + ((rf * 2) % 14);
          X.beginPath(); X.ellipse(26, dropY, 2.2, 4.2, 0.3, 0, 7); X.fill();
          X.strokeStyle = `rgba(255,107,107,${(0.35 + 0.3 * pulse).toFixed(2)})`;
          X.lineWidth = 1.8;
          X.beginPath();
          X.arc(10, -76, 8, -2.5, -0.6);
          X.stroke();
        }
        X.restore();
      }
      if (p.s === 'atk' && p.m && p.m.toggleDash) {
        X.save();
        const dirS = p.w < 0 ? 1 : -1;
        X.strokeStyle = p.m.armor ? 'rgba(255,226,80,0.65)' : 'rgba(56,217,169,0.58)';
        X.lineWidth = 2;
        for (let wi = 0; wi < 4; wi++) {
          const wy = -18 - wi * 16;
          const wl = 18 + ((FR * 7 + wi * 13) % 24);
          X.beginPath();
          X.moveTo(dirS * 12, wy);
          X.lineTo(dirS * (12 + wl), wy);
          X.stroke();
        }
        X.restore();
      }
      if (p.evoT > 0) {
        X.save();
        const pulse = 0.5 + 0.5 * Math.sin(FR * 0.24);
        const grd = X.createRadialGradient(0, -46, 6, 0, -46, 56);
        grd.addColorStop(0, `rgba(0,229,255,${(0.36 + 0.14 * pulse).toFixed(3)})`);
        grd.addColorStop(0.62, 'rgba(192,122,255,0.18)');
        grd.addColorStop(1, 'rgba(0,229,255,0)');
        X.fillStyle = grd;
        X.beginPath(); X.arc(0, -46, 56, 0, 7); X.fill();
        // 周囲を旋回するDNA二重らせんエネルギー粒子
        for (let hi = 0; hi < 8; hi++) {
          const yy = -6 - hi * 11;
          const ph = FR * 0.16 + hi * 0.72;
          const x1 = Math.sin(ph) * 21, x2 = -Math.sin(ph) * 21;
          X.strokeStyle = 'rgba(0,229,255,0.32)';
          X.lineWidth = 1.2;
          X.beginPath(); X.moveTo(x1, yy); X.lineTo(x2, yy); X.stroke();
          X.fillStyle = '#00e5ff';
          X.beginPath(); X.arc(x1, yy, 2.0, 0, 7); X.fill();
          X.fillStyle = '#ff77e9';
          X.beginPath(); X.arc(x2, yy, 1.8, 0, 7); X.fill();
        }
        X.restore();
      }
      if (p.exGlow > 0) {
        const ga = Math.min(1, p.exGlow / 12);
        const grd = X.createRadialGradient(0, -45, 6, 0, -45, 58);
        grd.addColorStop(0, `rgba(255,235,120,${(0.48 * ga).toFixed(3)})`);
        grd.addColorStop(0.55, `rgba(111,227,255,${(0.30 * ga).toFixed(3)})`);
        grd.addColorStop(1, 'rgba(111,227,255,0)');
        X.fillStyle = grd;
        X.beginPath(); X.arc(0, -45, 58, 0, 7); X.fill();
        if (!sp) {
          X.shadowColor = '#ffe250';
          X.shadowBlur = 14 * ga;
        }
      }
      if (po.tilt) {
        X.translate(0, -piv);
        X.rotate(po.tilt);
        X.translate(0, piv);
      }

      const sx = po.ln, sy = po.sy, hy = po.hy;
      drawTricksterStockOrbs(X, p, po, false);
      if (sp) {
        const mainImg = s === 'hs' ? sp.hit : s === 'gb' ? sp.gb : sp.base;
        const backImg = s === 'hs' ? sp.hit : s === 'gb' ? sp.gb : sp.dark;
        const legB = limbPts(0, hy, po.lB[0], 19 + po.extB * .45, po.lB[1], 19 + po.extB * .55);
        const legF = limbPts(0, hy, po.lF[0], 19 + po.extK * .45, po.lF[1], 19 + po.extK * .55);
        const armB = limbPts(sx, sy + 3, po.aB[0], 15, po.aB[1], 15);
        const armF = limbPts(sx, sy + 3, po.aF[0], 15 + po.extF * .45, po.aF[1], 15 + po.extF * .55);
        const headCell = ((s === 'hs' || s === 'dn' || s === 'gb' || s === 'spin' || s === 'thDef') && sp.hasHeadDmg)
          ? SPRITE_ATLAS.headDmg
          : ((s === 'atk' || s === 'thAtk' || s === 'ch') && sp.hasHeadAtk)
            ? SPRITE_ATLAS.headAtk
            : SPRITE_ATLAS.head;

        drawLimbSprite(backImg, SPRITE_ATLAS.armUp, sx, sy + 3, armB.j.x, armB.j.y);
        drawLimbSprite(backImg, SPRITE_ATLAS.armLo, armB.j.x, armB.j.y, armB.e.x, armB.e.y);
        drawLimbSprite(backImg, SPRITE_ATLAS.legUp, 0, hy, legB.j.x, legB.j.y);
        drawLimbSprite(backImg, SPRITE_ATLAS.legLo, legB.j.x, legB.j.y, legB.e.x, legB.e.y);
        drawTorsoSprite(mainImg, SPRITE_ATLAS.torso, 0, hy, sx, sy);
        drawLimbSprite(mainImg, SPRITE_ATLAS.legUp, 0, hy, legF.j.x, legF.j.y);
        drawLimbSprite(mainImg, SPRITE_ATLAS.legLo, legF.j.x, legF.j.y, legF.e.x, legF.e.y);
        drawHeadSprite(mainImg, headCell, sx * 1.2 + 2, sy - 12, Math.atan2(sx, 30) * 0.35);
        drawLimbSprite(mainImg, SPRITE_ATLAS.armUp, sx, sy + 3, armF.j.x, armF.j.y);
        drawLimbSprite(mainImg, SPRITE_ATLAS.armLo, armF.j.x, armF.j.y, armF.e.x, armF.e.y);
      } else {
        const vis = getFighterVis(p);
        const col = (s === 'hs' || p.armFlash > 0) ? '#fff' : s === 'gb' ? '#ff7a45' : vis.color;
        drawFighterGraphic(X, p, po, vis, col, false);
      }
      if (s === 'bs') {
        X.strokeStyle = p.cr ? '#5ce1e6' : '#6fe3ff'; X.lineWidth = 3;
        X.beginPath(); X.arc(18, sy + 8, 34, -1.1, 1.1); X.stroke();
      }
      if (s === 'gb') { X.strokeStyle = '#ff5d5d'; X.lineWidth = 3; X.beginPath(); X.moveTo(14, sy - 18); X.lineTo(24, sy + 6); X.lineTo(12, sy + 26); X.stroke() }
      X.restore();

      if (showHb() && s !== 'dn') {
        X.save();
        X.fillStyle = '#fff';
        X.beginPath(); X.arc(po.handF.x, po.handF.y, 2.8, 0, 7); X.fill();
        X.beginPath(); X.arc(po.footF.x, po.footF.y, 2.8, 0, 7); X.fill();
        X.restore();
      }

      if (p.thWin > 0 || s === 'thAtk') {
        X.save();
        X.strokeStyle = '#50ff8c'; X.lineWidth = 2;
        X.beginPath(); X.arc(p.x + p.f * 18, G + p.y - 46, 16 + Math.sin(FR * .6) * 4, 0, 7); X.stroke();
        X.restore();
      }

      const toVisPt = (pt) => {
        if (!po.tilt) return pt;
        const lx = (pt.x - p.x) * p.f, ly = pt.y - y;
        const dy = ly + piv;
        const cs = Math.cos(po.tilt), sn = Math.sin(po.tilt);
        const rx = lx * cs - dy * sn;
        const ry = lx * sn + dy * cs - piv;
        return { x: p.x + p.f * rx, y: y + ry };
      };

      const drawKameCharge = (cx, cy, col, w, isBeam) => {
        const coreR = (isBeam ? 8 : 5.5) + (isBeam ? 11 : 7.5) * w;
        const ringR = (isBeam ? 13 : 8) + (isBeam ? 24 : 16) * (1 - w);
        // 外周の柔らかい気のオーラ
        const grd = X.createRadialGradient(cx, cy, 2, cx, cy, coreR * 2.5);
        grd.addColorStop(0, '#ffffff');
        grd.addColorStop(0.38, col);
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        X.fillStyle = grd; X.globalAlpha = 0.45 + 0.4 * w;
        X.beginPath(); X.arc(cx, cy, coreR * 2.5, 0, 7); X.fill();
        // かめはめ波特有の放射スパイク閃光（長短8本が回転・脈動）
        const rot = FR * 0.28;
        for (let k = 0; k < 8; k++) {
          const ang = rot + k * (Math.PI / 4);
          const isLong = (k % 2 === 0);
          const spikeLen = coreR + (isLong ? (11 + 12 * w) : (6 + 6 * w));
          const halfBase = isLong ? 2.4 : 1.5;
          const px = -Math.sin(ang) * halfBase, py = Math.cos(ang) * halfBase;
          X.fillStyle = isLong ? '#fff' : col;
          X.globalAlpha = (isLong ? 0.85 : 0.72) * (0.45 + 0.55 * w);
          X.beginPath();
          X.moveTo(cx + px, cy + py);
          X.lineTo(cx + Math.cos(ang) * spikeLen, cy + Math.sin(ang) * spikeLen);
          X.lineTo(cx - px, cy - py);
          X.closePath();
          X.fill();
        }
        // 収束リング
        X.strokeStyle = '#fff'; X.lineWidth = isBeam ? 2.2 : 1.6; X.globalAlpha = 0.6 + 0.4 * w;
        X.beginPath(); X.arc(cx, cy, ringR, 0, 7); X.stroke();
        // 凝縮された気の球体コア
        X.fillStyle = col; X.globalAlpha = 0.8 + 0.2 * w;
        X.beginPath(); X.arc(cx, cy, coreR, 0, 7); X.fill();
        X.fillStyle = '#fff'; X.globalAlpha = 0.95;
        X.beginPath(); X.arc(cx, cy, coreR * 0.54, 0, 7); X.fill();
      };

      if (s === 'atk' && po.isWindup && p.m) {
        const m = p.m, w = po.wup;
        const isKick = m.k.includes('K') || m.k === 'BS' || m.k === 'XB';
        const focus = toVisPt(isKick ? po.footF : po.handF);
        X.save();
        if (m.highDive && p.fr <= (m.diveHold || 12)) {
          // 頂点タメまではプレス・コマ投げ共通の風オーラ（色で見分けられない）
          X.strokeStyle = 'rgba(111,227,255,.85)'; X.lineWidth = 2;
          X.beginPath(); X.arc(p.x, G + p.y - 42, 16 + 10 * (1 - w), 0, 7); X.stroke();
        } else if (m.gb) {
          X.strokeStyle = '#ff9f43'; X.lineWidth = 2.5;
          X.beginPath(); X.arc(focus.x, focus.y, 6 + 10 * (1 - w), 0, 7); X.stroke();
          X.fillStyle = 'rgba(255,159,67,.45)';
          X.beginPath(); X.arc(focus.x, focus.y, 5 + 3 * w, 0, 7); X.fill();
        } else if (m.up) {
          X.strokeStyle = '#6fe3ff'; X.lineWidth = 2;
          X.beginPath(); X.arc(p.x, G - 6, 12 + 10 * (1 - w), Math.PI, 0); X.stroke();
        } else if (m.th) {
          X.strokeStyle = '#50ff8c'; X.lineWidth = 2;
          X.beginPath(); X.arc(focus.x, focus.y, 5 + 8 * (1 - w), 0, 7); X.stroke();
        } else if (m.fb) {
          // 各種飛び道具の発生前テレグラフ（かめはめ波の腰溜め閃光／振りかぶりブーメラン）
          const fbD = FBS[m.fb];
          const col = (fbD && fbD.col) || p.c;
          const hF = toVisPt(po.handF), hB = toVisPt(po.handB);
          if (fbD && fbD.boom) {
            // ブーメラン：振りかぶった手に回転するブーメラン本体＋収束リングを表示
            X.save();
            X.translate(hF.x, hF.y);
            X.rotate(-p.f * (0.6 + w * 2.2));
            X.strokeStyle = col; X.lineWidth = 4.2; X.lineCap = 'round';
            X.beginPath(); X.moveTo(-10, -7); X.lineTo(6, 0); X.lineTo(-10, 7); X.stroke();
            X.strokeStyle = '#fff'; X.lineWidth = 1.6;
            X.beginPath(); X.moveTo(-8, -5); X.lineTo(4, 0); X.lineTo(-8, 5); X.stroke();
            X.restore();
            X.strokeStyle = col; X.lineWidth = 2; X.globalAlpha = 0.5 + 0.45 * w;
            X.beginPath(); X.arc(hF.x, hF.y, 8 + 14 * (1 - w), 0, 7); X.stroke();
          } else {
            // 弾キャラ・修羅キャラ：腰の横で上下に向けた両掌の中央にかめはめ波の気弾＆放射スパイク！
            const cx = (hF.x + hB.x) * 0.5, cy = (hF.y + hB.y) * 0.5;
            drawKameCharge(cx, cy, col, w, !!(fbD && fbD.beam));
            // 空中斜め下弾は発射方向を示す短い斜めラインを追加
            if (fbD && fbD.vy > 0) {
              const len = 18 + 16 * w;
              const spdLen = Math.hypot(fbD.spd || 6, fbD.vy || 5) || 1;
              const dx = p.f * ((fbD.spd || 6) / spdLen) * len;
              const dy = ((fbD.vy || 5) / spdLen) * len;
              X.strokeStyle = col; X.lineWidth = 2.2; X.globalAlpha = 0.75 * w;
              X.beginPath(); X.moveTo(cx, cy); X.lineTo(cx + dx, cy + dy); X.stroke();
            }
          }
        } else if (m.stockAdd || m.stockMax || m.chaos || m.k === 'SUP') {
          const col = m.k === 'SUP' ? '#ff77e9' : p.c;
          X.fillStyle = col; X.globalAlpha = .45 + .35 * w;
          X.beginPath(); X.arc(focus.x, focus.y, 4 + 9 * w, 0, 7); X.fill();
          X.strokeStyle = '#fff'; X.lineWidth = 1.5;
          X.beginPath(); X.arc(focus.x, focus.y, 4 + 13 * (1 - w), 0, 7); X.stroke();
        } else if (m.h === 'm') {
          X.fillStyle = '#ffb347'; X.globalAlpha = .85;
          X.beginPath(); X.arc(focus.x, focus.y, 5 + 3 * w, 0, 7); X.fill();
          X.strokeStyle = '#fff'; X.lineWidth = 1.5;
          X.beginPath(); X.arc(focus.x, focus.y, 8 + 6 * (1 - w), 0, 7); X.stroke();
        } else if (m.h === 'l') {
          X.fillStyle = '#5ce1e6'; X.globalAlpha = .85;
          X.beginPath(); X.arc(focus.x, focus.y, 5 + 3 * w, 0, 7); X.fill();
          X.strokeStyle = '#fff'; X.lineWidth = 1.5;
          X.beginPath(); X.arc(focus.x, focus.y, 8 + 6 * (1 - w), 0, 7); X.stroke();
        } else {
          X.strokeStyle = 'rgba(255,255,255,.75)'; X.lineWidth = 2;
          X.beginPath(); X.arc(focus.x, focus.y, 4 + 7 * (1 - w), 0, 7); X.stroke();
        }
        X.restore();
      } else if (s === 'atk' && !po.isWindup && p.m && p.m.fb && p.fr <= p.m.s + 6) {
        // 弾発射直後の両掌衝撃波リング＆噴射フレア（かめはめ波の「波ァーッ！」の放出感を強調）
        const fbD = FBS[p.m.fb];
        const col = (fbD && fbD.col) || p.c;
        const u = Math.max(0, Math.min(1, (p.fr - p.m.s) / 6));
        const hF = toVisPt(po.handF), hB = toVisPt(po.handB);
        const mx = (fbD && fbD.boom) ? hF.x : (hF.x + hB.x) * 0.5;
        const my = (fbD && fbD.boom) ? hF.y : (hF.y + hB.y) * 0.5;
        const fireAng = (fbD && fbD.vy > 0) ? Math.atan2(fbD.vy, p.f * (fbD.spd || 6)) : (p.f > 0 ? 0 : Math.PI);
        X.save();
        X.translate(mx, my);
        X.rotate(fireAng);
        if (fbD && fbD.boom) {
          X.strokeStyle = col; X.lineWidth = 2.4 * (1 - u * 0.5); X.globalAlpha = (1 - u) * 0.85;
          X.beginPath(); X.arc(0, 0, 8 + u * 20, 0, 7); X.stroke();
        } else {
          // 掌の前に広がる縦楕円の衝撃波リング＋前方への噴射フラッシュ
          X.strokeStyle = '#fff'; X.lineWidth = 2.6 * (1 - u * 0.4); X.globalAlpha = (1 - u) * 0.9;
          X.beginPath(); X.ellipse(4 + u * 6, 0, 5 + u * 7, 13 + u * 18, 0, 0, 7); X.stroke();
          X.strokeStyle = col; X.lineWidth = 2.2; X.globalAlpha = (1 - u) * 0.8;
          X.beginPath(); X.ellipse(2 + u * 4, 0, 4 + u * 5, 10 + u * 14, 0, 0, 7); X.stroke();
          X.fillStyle = '#fff'; X.globalAlpha = (1 - u) * 0.7;
          X.beginPath(); X.ellipse(6 + u * 10, 0, 10 * (1 - u * 0.5), 6 * (1 - u * 0.5), 0, 0, 7); X.fill();
        }
        X.restore();
      }

      if (s === 'ch') {
        const chSrc = getMoveSrcCid(p, p.m);
        if (chSrc === 0 || chSrc === 3) {
          const a = toVisPt(po.handF), b = toVisPt(po.handB);
          const chCol = p.cf >= 30 ? (chSrc === 3 ? '#ff4d4d' : '#ffe250') : (chSrc === 3 ? '#ff922b' : '#6fe3ff');
          X.save();
          drawKameCharge((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, chCol, Math.min(1, 0.25 + p.cf / 30), p.cf >= 30);
          X.restore();
        } else {
          const chPt = chSrc === 2 ? toVisPt(po.handF) : { x: p.x + p.f * 14, y: y - 50 };
          X.save();
          X.fillStyle = p.cf >= 30 ? 'rgba(255,230,80,.72)' : 'rgba(120,200,255,.45)';
          X.beginPath(); X.arc(chPt.x, chPt.y, 7 + Math.min(p.cf, 30) * .55, 0, 7); X.fill();
          if (p.cf >= 30) {
            X.strokeStyle = '#fff'; X.lineWidth = 2;
            X.beginPath(); X.arc(chPt.x, chPt.y, 16 + Math.sin(FR * .5) * 4, 0, 7); X.stroke();
          }
          X.restore();
        }
      }

      const labelY = s === 'dn' && p.t > 15 ? y - 34 : y - h - 14;
      const dispName = (s === 'atk' && p.m && p.m.highDive && p.fr <= (p.m.diveHold || 12)) ? 'ハイジャンプ！' : p.n;
      X.fillStyle = '#fff'; X.font = '11px system-ui'; X.textAlign = 'center';
      X.fillText(dispName, p.x, labelY);
      if (p.popT > 0) {
        X.fillStyle = '#ffe250'; X.font = 'bold 13px system-ui';
        X.fillText(p.pop, p.x, labelY - 16 - (48 - p.popT) * .3);
      }
    }

    const showHb = () => HB_VIS && !NET.active && !NET.spectate && !LOCAL_VS.active;
    function drawBoxes(p) {
      if (!showHb()) return;
      const fullInv = isInv(p, 0) && isInv(p, 1);
      const projInvOnly = !fullInv && isInv(p, 1);
      const aaInvOnly = !fullInv && p.s === 'atk' && p.m.aaInv && p.fr <= p.m.aaInv;
      const aaPartActive = p.s === 'atk' && p.m.aaPartInv && p.fr <= p.m.aaPartInv;   // 頭・腕だけ対空無敵
      const legProjActive = p.s === 'atk' && p.m.legProjInv && p.fr <= p.m.legProjInv; // 下半身だけ弾無敵

      if (p.s !== 'dn' && p.s !== 'thAtk' && p.s !== 'thDef') {
        const pb = getPushbox(p);
        X.save();
        X.strokeStyle = 'rgba(255,255,255,.32)';
        X.lineWidth = 1;
        X.setLineDash([3, 3]);
        X.strokeRect(pb.x1, pb.y1, pb.x2 - pb.x1, pb.y2 - pb.y1);
        X.restore();
      }

      const dBoxes = getHurtboxes(p);
      X.save();
      for (const b of dBoxes) {
        if (fullInv) {
          X.fillStyle = 'rgba(160,170,195,.08)';
          X.strokeStyle = 'rgba(180,190,210,.45)';
          X.setLineDash([3, 3]);
        } else if (projInvOnly) {
          X.fillStyle = 'rgba(192,122,255,.16)';
          X.strokeStyle = '#d49eff';
          X.setLineDash([4, 2]);
        } else if (aaInvOnly) {
          X.fillStyle = 'rgba(92,225,230,.16)';
          X.strokeStyle = '#5ce1e6';
          X.setLineDash([4, 2]);
        } else if (aaPartActive && HB.aaPartInvParts.includes(b.part)) {
          X.fillStyle = 'rgba(92,225,230,.16)';
          X.strokeStyle = '#5ce1e6';
          X.setLineDash([4, 2]);
        } else if (legProjActive && HB.legProjInvParts.includes(b.part)) {
          X.fillStyle = 'rgba(192,122,255,.16)';
          X.strokeStyle = '#d49eff';
          X.setLineDash([4, 2]);
        } else {
          X.setLineDash([]);
          if (b.part === 'head') {
            X.fillStyle = 'rgba(80,210,255,.24)';
            X.strokeStyle = '#6fe3ff';
          } else if (b.part === 'torso' || b.part === 'body') {
            X.fillStyle = 'rgba(60,145,255,.22)';
            X.strokeStyle = '#4aa3ff';
          } else if (b.part === 'linger') {
            X.fillStyle = 'rgba(255,212,59,.22)';
            X.strokeStyle = '#ffd43b';
            X.setLineDash([4, 2]);
          } else {
            X.fillStyle = 'rgba(77,224,160,.18)';
            X.strokeStyle = '#4de0a0';
          }
        }
        X.lineWidth = 1.3;
        X.fillRect(b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1);
        X.strokeRect(b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1);
      }
      X.restore();

      const m = p.m;
      const inHit1 = p.s === 'atk' && m && m.d !== undefined && p.fr >= m.s && p.fr < m.s + m.a;
      const inHit2 = p.s === 'atk' && m && m.hit2 && p.fr >= m.hit2.s && p.fr < m.hit2.s + m.hit2.a;
      if (inHit1 || inHit2) {
        const hBoxes = getHitboxes(p, inHit2 ? Object.assign({}, m, m.hit2) : m);
        X.save();
        for (const b of hBoxes) {
          const isTh = b.kind === 'throw';
          X.fillStyle = isTh ? 'rgba(80,255,140,.34)' : m.gb ? 'rgba(255,140,60,.38)' : 'rgba(255,65,90,.36)';
          X.strokeStyle = isTh ? '#50ff8c' : m.gb ? '#ff9f43' : '#ff415a';
          X.lineWidth = 1.8;
          X.fillRect(b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1);
          X.strokeRect(b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1);
        }
        X.restore();
      }
    }

    function drawFrameMeter() {
      if (!FM_VIS || NET.active || NET.spectate || LOCAL_VS.active) return;
      const bx = 10, by = 286, bw = W - 20, bh = 62;
      X.save();
      X.fillStyle = 'rgba(11,14,22,.94)';
      X.fillRect(bx, by, bw, bh);
      X.strokeStyle = '#3f4760'; X.lineWidth = 1.2;
      X.strokeRect(bx, by, bw, bh);

      // SF6風 ヘッダー情報（発生 / 硬直差 / 全体 / 技名）
      const startF = FM.lastData ? FM.lastData.s : '-';
      const totalF = (FM.lastData && FM.lastData.t) ? FM.lastData.t : '-';
      const advVal = FM.adv;
      const advStr = advVal === null ? '--' : ((advVal > 0 ? '+' : '') + advVal + 'F');
      const advCol = advVal === null ? '#9ba3be' : (advVal > 0 ? '#00e676' : advVal < 0 ? '#ff4d6d' : '#ffd43b');

      X.font = 'bold 10px system-ui'; X.textAlign = 'left';
      X.fillStyle = '#9ba3be'; X.fillText('発生', bx + 8, by + 12);
      X.fillStyle = '#00e676'; X.fillText(startF + 'F', bx + 32, by + 12);
      X.fillStyle = '#9ba3be'; X.fillText('硬直差', bx + 66, by + 12);
      X.fillStyle = advCol; X.font = 'bold 11.5px system-ui'; X.fillText(advStr, bx + 102, by + 12.5);
      X.font = 'bold 10px system-ui';
      X.fillStyle = '#9ba3be'; X.fillText('全体', bx + 142, by + 12);
      X.fillStyle = '#eceef6'; X.fillText(totalF + 'F', bx + 166, by + 12);
      X.fillStyle = '#6fe3ff'; X.fillText(FM.lastMove || '待機中', bx + 204, by + 12);

      // 凡例（右寄せ・SF6準拠カラー）
      const leg = [['#00e676', '発生'], ['#ff3b6b', '持続'], ['#2998ff', '硬直'], ['#ffd43b', '被硬直'], ['#ffffff', '無敵'], ['#ff922b', 'アーマー']];
      let lx = bx + bw - 252;
      X.font = '9px system-ui'; X.textAlign = 'left';
      for (const [col, txt] of leg) {
        X.fillStyle = col; X.fillRect(lx, by + 5, 6, 6);
        X.fillStyle = '#b8bfd8'; X.fillText(txt, lx + 8, by + 11.5);
        lx += txt.length * 8.5 + 14;
      }

      // SF6風 60Fグリッド（1P/2P 2段＋連続区間フレーム数表示）
      const gx = bx + 36, gw = bw - 44, gy1 = by + 18, gy2 = by + 35, ch = 13;
      const cw = gw / FM.max;
      X.font = 'bold 9.5px system-ui'; X.textAlign = 'left';
      X.fillStyle = P.c; X.fillText('1P', bx + 6, gy1 + 10);
      X.fillStyle = E.c; X.fillText('2P', bx + 6, gy2 + 10);

      const colMap = { start: '#00e676', act: '#ff3b6b', rec: '#2998ff', stun: '#ffd43b', grab: '#38d9a9', mov: '#5c6680', idle: '#1b1f2e' };
      const drawRow = (arr, gy) => {
        for (let k = 0; k < FM.max; k++) {
          const cx = gx + k * cw;
          const cell = arr[k] || { t: 'idle', inv: 0, arm: 0 };
          X.fillStyle = colMap[cell.t] || '#1b1f2e';
          X.fillRect(cx + 0.5, gy, Math.max(1, cw - 1.2), ch);
          if (cell.inv > 0) {
            X.fillStyle = cell.inv === 3 ? '#ffffff' : '#d49eff';
            X.fillRect(cx + 0.5, gy, Math.max(1, cw - 1.2), 2.5);
          }
          if (cell.arm > 0) {
            X.fillStyle = '#ff922b';
            X.fillRect(cx + 0.5, gy + ch - 2.5, Math.max(1, cw - 1.2), 2.5);
          }
        }
        // SF6の特徴：連続する同一状態ブロックの中にフレーム数を描画
        let runStart = 0;
        while (runStart < arr.length) {
          const t0 = arr[runStart].t;
          let runEnd = runStart + 1;
          while (runEnd < arr.length && arr[runEnd].t === t0) runEnd++;
          const len = runEnd - runStart;
          if (t0 !== 'idle' && t0 !== 'mov' && len >= 2) {
            const rx = gx + runStart * cw + (len * cw) * 0.5;
            X.fillStyle = (t0 === 'stun' || t0 === 'start') ? '#0b0e16' : '#ffffff';
            X.font = 'bold 9px monospace';
            X.textAlign = 'center';
            X.fillText(String(len), rx, gy + 9.5);
          }
          runStart = runEnd;
        }
      };
      drawRow(FM.p, gy1);
      drawRow(FM.e, gy2);

      // 10Fごとの目盛り線と数字
      X.font = '8.5px monospace'; X.textAlign = 'center';
      for (let k = 10; k <= FM.max; k += 10) {
        const mx = gx + k * cw;
        X.fillStyle = 'rgba(255,255,255,.28)';
        X.fillRect(mx - 0.5, gy1, 1, ch * 2 + 4);
        X.fillStyle = '#8d94ad';
        X.fillText(String(k), mx - 2, by + bh - 3);
      }
      X.restore();
    }

    function drawTrainingHUD() {
      if (NET.active || LOCAL_VS.active) return;

      if (TRN.keyLog && KEY_LOG.length) {
        X.save();
        const kx = 12, ky0 = 108;
        for (let idx = 0; idx < Math.min(10, KEY_LOG.length); idx++) {
          const item = KEY_LOG[idx];
          const y = ky0 + idx * 16;
          X.fillStyle = 'rgba(15,18,28,.72)';
          X.fillRect(kx, y - 11, 106, 14);
          X.font = 'bold 10.5px monospace';
          X.textAlign = 'left';
          X.fillStyle = '#6fe3ff';
          X.fillText(item.dir, kx + 4, y);
          X.fillStyle = '#ffd34d';
          X.fillText(item.btns.join('+'), kx + 20, y);
          X.textAlign = 'right';
          X.fillStyle = '#b8bfd8';
          X.fillText(item.frames + 'F', kx + 102, y);
        }
        X.restore();
      }

      if (TRN.infoHud) {
        X.save();
        const bx = W - 176, by = 58, bw = 164, bh = 50;
        X.fillStyle = 'rgba(15,18,28,.78)';
        X.fillRect(bx, by, bw, bh);
        X.strokeStyle = '#3c4257'; X.lineWidth = 1;
        X.strokeRect(bx, by, bw, bh);
        const dist = Math.max(0, Math.round(Math.abs(E.x - P.x) - CW));
        X.font = 'bold 10.5px system-ui';
        X.textAlign = 'left'; X.fillStyle = '#b8bfd8';
        X.fillText('単発ダメージ', bx + 7, by + 14);
        X.fillText('最大コンボ', bx + 7, by + 29);
        X.fillText('補正 / 距離', bx + 7, by + 44);

        X.textAlign = 'right';
        X.fillStyle = '#eceef6';
        X.fillText(TRN.lastDmg + '', bx + bw - 7, by + 14);
        X.fillStyle = '#ffd34d';
        X.fillText(TRN.maxComboDmg + '', bx + bw - 7, by + 29);
        X.fillStyle = '#6fe3ff';
        X.fillText(TRN.lastScale + '% / ' + dist + 'px', bx + bw - 7, by + 44);
        X.restore();
      }

      if (TRN.recState === 1) {
        X.save();
        X.fillStyle = 'rgba(190,30,50,.85)';
        X.fillRect(W / 2 - 115, 44, 230, 22);
        X.fillStyle = '#fff'; X.font = 'bold 11.5px system-ui'; X.textAlign = 'center';
        X.fillText('● REC中 (2P操作) ' + TRN.recData.length + '/360F', W / 2, 59);
        X.restore();
      } else if (TRN.recState === 2) {
        X.save();
        X.fillStyle = 'rgba(23,115,90,.85)';
        X.fillRect(W / 2 - 95, 44, 190, 22);
        X.fillStyle = '#fff'; X.font = 'bold 11.5px system-ui'; X.textAlign = 'center';
        X.fillText('▶ 録画再生中 (' + TRN.recIdx + '/' + TRN.recData.length + 'F)', W / 2, 59);
        X.restore();
      } else if (TRN.ctrl2P) {
        X.save();
        X.fillStyle = 'rgba(90,50,140,.85)';
        X.fillRect(W / 2 - 80, 44, 160, 22);
        X.fillStyle = '#fff'; X.font = 'bold 11.5px system-ui'; X.textAlign = 'center';
        X.fillText('🎮 2P操作モード中', W / 2, 59);
        X.restore();
      }
    }

    function draw() {
      X.fillStyle = '#0d0e14'; X.fillRect(0, 0, W, 360);
      const isMatch = NET.active || LOCAL_VS.active || NET.spectate;

      // 超必殺発動・演出ロック技ヒット時のカメラワーク（ズームイン）
      const isSuperZoom = (cutT > 0 && cutTxt && cutSide > 0);
      const wallAaAtk = (P.s === 'thAtk' && P.thType === 'wallAa') ? P : (E.s === 'thAtk' && E.thType === 'wallAa') ? E : null;
      const diveGrabAtk = (P.s === 'thAtk' && P.thType === 'diveGrab') ? P : (E.s === 'thAtk' && E.thType === 'diveGrab') ? E : null;
      const tempestAtk = (P.s === 'thAtk' && P.thType === 'tempest') ? P : (E.s === 'thAtk' && E.thType === 'tempest') ? E : null;
      const shunAtk = (P.s === 'thAtk' && P.thType === 'shun') ? P : (E.s === 'thAtk' && E.thType === 'shun') ? E : null;
      const breakerAtk = (P.s === 'thAtk' && P.thType === 'breaker') ? P : (E.s === 'thAtk' && E.thType === 'breaker') ? E : null;
      const guillotineAtk = (P.s === 'thAtk' && P.thType === 'guillotine') ? P : (E.s === 'thAtk' && E.thType === 'guillotine') ? E : null;
      const nicChargeAtk = (P.s === 'atk' && P.cid === 0 && P.m && P.m.k === 'SUP' && P.fr < P.m.s) ? P
        : (E.s === 'atk' && E.cid === 0 && E.m && E.m.k === 'SUP' && E.fr < E.m.s) ? E : null;
      let wallZoomK = 0;
      X.save();
      if (SHK > 0) {
        const amp = Math.min(SHK, 14) * 0.7;
        X.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
      }
      if (isSuperZoom) {
        const target = cutSide === 1 ? P : E;
        const cutMax = cutCid === 2 ? 92 : cutCid === 0 ? 46 : (TUNE.superCutFrames || 64);
        const prog = Math.max(0, Math.min(1, 1 - cutT / cutMax));
        const zoomAmt = prog < 0.15 ? (prog / 0.15) : prog > 0.86 ? ((1 - prog) / 0.14) : 1;
        const slowPush = (prog >= 0.15 && prog <= 0.86) ? ((prog - 0.15) / 0.71) * 0.18 : 0;
        const baseZ = cutCid === 2 ? 1.45 : 0.56;
        const z = 1 + (baseZ + slowPush) * Math.max(0, Math.min(1, zoomAmt));
        const fx = Math.max(100, Math.min(W - 100, target.x));
        const fy = Math.max(75, Math.min(G - 20, G + target.y - (cutCid === 2 ? 66 : 46)));
        X.translate(W / 2, 175);
        X.scale(z, z);
        X.translate(-fx, -fy);
      } else if (nicChargeAtk) {
        // ニコラスSA3スロー溜め中：掲げたキャノン腕へカメラがじわりとズームイン
        const ck = nicChargeAtk.fr / Math.max(1, nicChargeAtk.m.s);
        const z = 1.0 + 0.42 * Math.sin(Math.min(1, ck * 1.15) * (Math.PI * 0.5));
        const fx = Math.max(115, Math.min(W - 115, nicChargeAtk.x));
        const fy = Math.max(85, Math.min(G - 24, G + nicChargeAtk.y - 62));
        X.translate(W / 2, 176);
        X.scale(z, z);
        X.translate(-lerpVal(W / 2, fx, z - 1), -lerpVal(180, fy, z - 1));
      } else if (wallAaAtk) {
        const wfr = wallAaAtk.fr || 0;
        if (wfr <= 8) wallZoomK = 0.25 + 0.75 * (wfr / 8);
        else if (wfr <= 22) wallZoomK = 1;
        else if (wfr <= 36) wallZoomK = Math.max(0, 1 - (wfr - 22) / 14);
        else wallZoomK = 0;

        const z = lerpVal(1.0, 1.62, wallZoomK);
        const dir = wallAaAtk.thDir || wallAaAtk.f || 1;
        const focusX = Math.max(95, Math.min(W - 95, wallAaAtk.x + dir * 18));
        const focusY = Math.max(70, Math.min(G - 28, G + wallAaAtk.y - 46));
        const fx = lerpVal(W / 2, focusX, wallZoomK);
        const fy = lerpVal(180, focusY, wallZoomK);
        const tx = W / 2;
        const ty = lerpVal(180, 176, wallZoomK);
        X.translate(tx, ty);
        X.scale(z, z);
        X.translate(-fx, -fy);
      } else if (diveGrabAtk) {
        const dfr = diveGrabAtk.fr || 0;
        if (dfr <= 8) wallZoomK = dfr / 8;
        else if (dfr <= 26) wallZoomK = 1;
        else if (dfr <= 38) wallZoomK = Math.max(0, 1 - (dfr - 26) / 12);
        else wallZoomK = 0;
        const z = lerpVal(1.0, 1.56, wallZoomK);
        const focusX = Math.max(95, Math.min(W - 95, diveGrabAtk.x + (diveGrabAtk.thDir || 1) * 14));
        const focusY = Math.max(68, Math.min(G - 22, G + diveGrabAtk.y - 36));
        X.translate(W / 2, lerpVal(180, 176, wallZoomK));
        X.scale(z, z);
        X.translate(-lerpVal(W / 2, focusX, wallZoomK), -lerpVal(180, focusY, wallZoomK));
      } else if (tempestAtk || shunAtk || breakerAtk || guillotineAtk) {
        const lockA = tempestAtk || shunAtk || breakerAtk || guillotineAtk;
        const lfr = lockA.fr || 0;
        const tgt = lockA.thTarget;
        let maxZ = 1.38, focusX = W / 2, focusY = G - 48;
        if (breakerAtk) {
          maxZ = (lfr >= 130) ? 1.18 : (lfr >= 29 && lfr <= 79) ? 1.42 : 1.36;
          focusX = (lfr >= 29 && lfr <= 124 && tgt) ? tgt.x : (tgt ? (lockA.x * 0.4 + tgt.x * 0.6) : lockA.x);
          focusY = G + ((tgt ? tgt.y : 0) * 0.35) - 48;
        } else if (tempestAtk) {
          maxZ = (lfr >= 37 && lfr <= 134) ? 1.12 : 1.42;
          focusX = tgt ? (lockA.x * 0.5 + tgt.x * 0.5) : lockA.x;
          focusY = G + ((tgt ? tgt.y : 0) * 0.3) - 44;
        } else if (guillotineAtk) {
          maxZ = (lfr <= 66) ? 1.54 : 1.34;
          focusX = tgt ? (lfr <= 66 ? (lockA.x * 0.45 + tgt.x * 0.55) : tgt.x - (lockA.thDir || 1) * 16) : lockA.x;
          focusY = G - (lfr <= 66 ? 48 : 54);
        } else {
          maxZ = 1.40;
          focusX = tgt ? (lockA.x * 0.5 + tgt.x * 0.5) : lockA.x;
          focusY = G - 46;
        }
        if (lfr <= 8) wallZoomK = lfr / 8;
        else if (lfr <= 166) wallZoomK = 1;
        else wallZoomK = Math.max(0, 1 - (lfr - 166) / 14);
        const z = lerpVal(1.0, maxZ, wallZoomK);
        const clampedX = Math.max(105, Math.min(W - 105, focusX));
        const clampedY = Math.max(74, Math.min(G - 22, focusY));
        X.translate(W / 2, lerpVal(180, 176, wallZoomK));
        X.scale(z, z);
        X.translate(-lerpVal(W / 2, clampedX, wallZoomK), -lerpVal(180, clampedY, wallZoomK));
      }

      if (typeof drawStoryStageBg === 'function' && !drawStoryStageBg()) {
        X.fillStyle = '#232738'; X.fillRect(-W, G, W * 3, 360 - G + 200);
        X.strokeStyle = 'rgba(255,255,255,.045)'; X.lineWidth = 1;
        for (let gy = G - 20; gy >= 120; gy -= 20) {
          X.beginPath(); X.moveTo(-W, gy); X.lineTo(W * 2, gy); X.stroke();
        }
        if (!NET.active && !LOCAL_VS.active) {
          X.strokeStyle = 'rgba(255,255,255,.03)';
          for (let gx = 80; gx < W; gx += 80) {
            X.beginPath(); X.moveTo(gx, 120); X.lineTo(gx, G); X.stroke();
          }
        }
      }

      // ★SA3専用ステージ背景転換（ロベル別画面の激突鉄壁 ／ メリル断頭台の暗黒大聖堂 ／ ニコラス溜め暗転）
      if (nicChargeAtk) {
        const ck = Math.min(1, nicChargeAtk.fr / Math.max(1, nicChargeAtk.m.s * 0.5));
        X.fillStyle = `rgba(4, 10, 26, ${(0.56 * ck).toFixed(3)})`;
        X.fillRect(-W, -200, W * 3, 800);
      } else if (breakerAtk && breakerAtk.fr >= 28) {
        const bfr = breakerAtk.fr;
        const bDir = breakerAtk.thDir || 1;
        const wallX = bDir > 0 ? W - 26 : 26;
        X.save();
        // 別画面：暗赤色の重工業外壁エリア
        const bgB = X.createLinearGradient(0, 0, 0, G);
        bgB.addColorStop(0, '#140b0e');
        bgB.addColorStop(0.65, '#261419');
        bgB.addColorStop(1, '#361b1e');
        X.fillStyle = bgB;
        X.fillRect(-W, -180, W * 3, G + 180);
        X.fillStyle = '#1b171c';
        X.fillRect(-W, G, W * 3, 260);
        // 激突用の重厚な鉄骨コンクリート壁
        const wx0 = bDir > 0 ? wallX : -140;
        const ww0 = bDir > 0 ? 180 : (wallX + 140);
        X.fillStyle = '#2d3142';
        X.fillRect(wx0, -120, ww0, G + 120);
        X.strokeStyle = '#4f5d75'; X.lineWidth = 2;
        X.beginPath(); X.moveTo(wallX, -120); X.lineTo(wallX, G); X.stroke();
        if (bfr >= 97) {
          // 97F〜：相手が顔面殴りで壁に激突した蜘蛛の巣状の亀裂！
          const impY = G - 54;
          X.strokeStyle = '#0b0d14'; X.lineWidth = 2.4;
          for (let ci = 0; ci < 7; ci++) {
            const ang = -1.3 + ci * 0.43;
            const len = 18 + (ci % 3) * 14;
            X.beginPath();
            X.moveTo(wallX, impY);
            X.lineTo(wallX + bDir * Math.cos(ang) * len, impY + Math.sin(ang) * len);
            X.stroke();
          }
        }
        X.restore();
      } else if (guillotineAtk && guillotineAtk.fr >= 67) {
        // 別画面：処刑場の荘厳な暗黒大聖堂背景
        X.save();
        const bgM = X.createLinearGradient(0, 0, 0, G);
        bgM.addColorStop(0, '#0a0714');
        bgM.addColorStop(0.7, '#1c1026');
        bgM.addColorStop(1, '#291533');
        X.fillStyle = bgM;
        X.fillRect(-W, -180, W * 3, G + 180);
        X.fillStyle = '#140f1d';
        X.fillRect(-W, G, W * 3, 260);
        X.restore();
      }

      // 空気遠近法（地面付近の霞）と接地影
      const fogG = X.createLinearGradient(0, G - 90, 0, G);
      fogG.addColorStop(0, 'rgba(12,14,22,0)');
      fogG.addColorStop(1, 'rgba(12,14,22,0.24)');
      X.fillStyle = fogG;
      X.fillRect(0, G - 90, W, 90);
      for (const q of [P, E]) {
        const sc = Math.max(0.45, 1 + q.y / 180);
        const al = Math.max(0.16, 0.48 + q.y / 260);
        X.save();
        X.fillStyle = `rgba(0,0,0,${al.toFixed(2)})`;
        X.beginPath();
        X.ellipse(q.x, G + 2, 24 * sc, 5.5 * sc, 0, 0, Math.PI * 2);
        X.fill();
        X.restore();
      }

      if (E.s === 'thAtk') { body(P); body(E) }
      else { body(E); body(P) }
      if (NET.active || LOCAL_VS.active) {
        const drawMarker = (q, label, col) => {
          const my = G + q.y - (q.cr ? 72 : 104) + Math.sin(FR * 0.18) * 2;
          X.save();
          X.font = 'bold 10px system-ui';
          X.textAlign = 'center';
          X.fillStyle = col;
          X.strokeStyle = '#000';
          X.lineWidth = 2.5;
          X.strokeText(label, q.x, my - 6);
          X.fillText(label, q.x, my - 6);
          X.beginPath();
          X.moveTo(q.x - 4, my - 3);
          X.lineTo(q.x + 4, my - 3);
          X.lineTo(q.x, my + 2);
          X.closePath();
          X.fill();
          X.restore();
        };
        if (NET.active) {
          drawMarker(NET.side === 1 ? P : E, 'YOU', '#6fe3ff');
        } else if (LOCAL_VS.active) {
          drawMarker(P, '1P', '#4aa3ff');
          drawMarker(E, LOCAL_VS.vsCpu ? 'CPU' : '2P', LOCAL_VS.vsCpu ? '#ff922b' : '#ff6b6b');
        }
      }
      drawBoxes(P); drawBoxes(E);

      for (const b of fbs) {
        const d = FBS[b.kind];
        if (b.wait > 0) {
          X.save();
          X.strokeStyle = d.col; X.lineWidth = 2;
          X.beginPath(); X.arc(b.x, G + b.y, d.rad + b.wait * .7, 0, 7); X.stroke();
          X.fillStyle = d.col; X.globalAlpha = .65;
          X.beginPath(); X.arc(b.x, G + b.y, d.rad * (1 - b.wait / 30), 0, 7); X.fill();
          X.restore();
          continue;
        }
        X.fillStyle = d.col;
        if (d.beam) {
          const mx = b.o.x + b.dir * 20;
          const bx = b.dir > 0 ? mx : 0, bw = b.dir > 0 ? W - mx : mx;
          const cy = G - 50;
          const pulse = Math.sin(FR * 0.9) * 4;
          X.save();
          // 地面へのプラズマ反射＆焦土スパーク（ギガ・ブラスター強化演出）
          const floorGrd = X.createLinearGradient(0, G - 8, 0, G + 18);
          floorGrd.addColorStop(0, 'rgba(111,227,255,0.52)');
          floorGrd.addColorStop(1, 'rgba(74,163,255,0)');
          X.fillStyle = floorGrd;
          X.fillRect(bx, G - 6, bw, 22);
          // 砲口前の高密度タナヴェ・コア収束ドーム
          const domeGrd = X.createRadialGradient(mx, cy, 4, mx, cy, 42 + pulse);
          domeGrd.addColorStop(0, 'rgba(255,255,255,0.98)');
          domeGrd.addColorStop(0.45, 'rgba(111,227,255,0.85)');
          domeGrd.addColorStop(1, 'rgba(51,120,240,0)');
          X.fillStyle = domeGrd;
          X.beginPath(); X.arc(mx, cy, 42 + pulse, 0, 7); X.fill();
          // 外側プラズマオーラ
          const bGrd = X.createLinearGradient(0, cy - 38, 0, cy + 38);
          bGrd.addColorStop(0, 'rgba(74,163,255,0)');
          bGrd.addColorStop(0.22, 'rgba(51,120,240,0.82)');
          bGrd.addColorStop(0.5, 'rgba(160,248,255,0.98)');
          bGrd.addColorStop(0.78, 'rgba(51,120,240,0.82)');
          bGrd.addColorStop(1, 'rgba(74,163,255,0)');
          X.fillStyle = bGrd;
          X.fillRect(bx, cy - 34 - pulse * 0.7, bw, 68 + pulse * 1.4);
          // レーザー本体コア
          X.fillStyle = '#6fe3ff';
          X.fillRect(bx, cy - 20 - pulse * 0.35, bw, 40 + pulse * 0.7);
          X.fillStyle = '#ffffff';
          X.fillRect(bx, cy - 10 - pulse * 0.18, bw, 20 + pulse * 0.36);
          // 発射口の多重衝撃波リング
          for (let ri = 0; ri < 5; ri++) {
            const rOff = ((FR * 12 + ri * 32) % Math.max(120, bw));
            X.strokeStyle = ri % 2 === 0 ? '#ffffff' : (ri === 1 ? '#ffd34d' : '#6fe3ff');
            X.lineWidth = 2.6;
            X.beginPath();
            X.ellipse(mx + b.dir * rOff, cy, 7 + ri * 2, 28 + pulse * 0.9, 0, 0, 7);
            X.stroke();
          }
          // 螺旋プラズマ稲妻ライン
          X.strokeStyle = '#ffffff'; X.lineWidth = 1.8;
          for (let ei = 0; ei < 3; ei++) {
            X.beginPath();
            for (let sx = 0; sx <= bw; sx += 24) {
              const px = bx + sx;
              const py = cy + Math.sin(sx * 0.05 - FR * 0.75 * b.dir + ei * 2.1) * (16 + pulse * 0.3);
              if (sx === 0) X.moveTo(px, py); else X.lineTo(px, py);
            }
            X.stroke();
          }
          X.restore();
          if (showHb()) {
            X.strokeStyle = '#ff415a'; X.lineWidth = 2;
            X.strokeRect(bx, G - 68, bw, 36);
          }
        } else if (d.boom) {
          const sp = b.o ? SPRITES[b.o.cid] : null;
          const isEx = b.kind.includes('ex') || b.kind.includes('chg');
          const pCell = sp ? ((isEx && sp.hasProjEx) ? SPRITE_ATLAS.projEx : sp.hasProj ? SPRITE_ATLAS.proj : null) : null;
          if (pCell) {
            X.save(); X.translate(b.x, G + b.y); X.rotate(FR * .28);
            const sc = (d.rad * 2.4) / pCell.w;
            X.scale(sc, sc);
            X.drawImage(sp.base, pCell.x, pCell.y, pCell.w, pCell.h, -pCell.px, -pCell.py, pCell.w, pCell.h);
            X.restore();
          } else {
            PixelFighter.drawBoom(X, b.x, G + b.y, d.rad, d.col, isEx, FR * 0.28);
          }
          if (showHb()) {
            X.strokeStyle = '#ff415a'; X.lineWidth = 1.5;
            X.beginPath(); X.arc(b.x, G + b.y, d.rad, 0, 7); X.stroke();
          }
        } else {
          const sp = b.o ? SPRITES[b.o.cid] : null;
          const isEx = b.kind.includes('ex') || b.kind.includes('mega') || b.kind.includes('flame');
          const pCell = sp ? ((isEx && sp.hasProjEx) ? SPRITE_ATLAS.projEx : sp.hasProj ? SPRITE_ATLAS.proj : null) : null;
          if (pCell) {
            X.save(); X.translate(b.x, G + b.y);
            const sc = (d.rad * 2.6) / pCell.w;
            X.scale((b.dir < 0 ? -1 : 1) * sc, sc);
            X.drawImage(sp.base, pCell.x, pCell.y, pCell.w, pCell.h, -pCell.px, -pCell.py, pCell.w, pCell.h);
            X.restore();
          } else {
            PixelFighter.drawFireball(X, b.x, G + b.y, d.rad, d.col, b.dir || 1, isEx);
          }
          if (showHb()) {
            X.strokeStyle = '#ff415a'; X.lineWidth = 1.5;
            X.beginPath(); X.arc(b.x, G + b.y, d.rad, 0, 7); X.stroke();
          }
        }
      }

      // 弾キャラ対空ヒット演出：エネルギー溜め → 砲撃ブラスト衝撃波 → 壁激突フラッシュ
      if (wallAaAtk) {
        const wfr = wallAaAtk.fr || 0;
        const wdir = wallAaAtk.thDir || wallAaAtk.f || 1;
        const wpo = getPose(wallAaAtk);
        X.save();
        if (wfr >= 13 && wfr <= 18) {
          const ck = (wfr - 12) / 6;
          const hx = wpo.handF.x, hy = wpo.handF.y;
          const grd = X.createRadialGradient(hx, hy, 2, hx, hy, 14 + 14 * ck);
          grd.addColorStop(0, 'rgba(255,255,255,0.95)');
          grd.addColorStop(0.45, 'rgba(111,227,255,0.75)');
          grd.addColorStop(1, 'rgba(74,163,255,0)');
          X.fillStyle = grd;
          X.beginPath(); X.arc(hx, hy, 14 + 14 * ck, 0, 7); X.fill();
          X.strokeStyle = '#ffffff'; X.lineWidth = 2;
          X.beginPath(); X.arc(hx, hy, 26 * (1 - ck) + 6, 0, 7); X.stroke();
        } else if (wfr >= 19 && wfr <= 26) {
          const bk = (wfr - 19) / 7;
          const hx = wpo.handF.x, hy = wpo.handF.y;
          const len = 34 + bk * 115;
          X.globalAlpha = Math.max(0, 1 - bk * 0.92);
          X.fillStyle = 'rgba(111,227,255,0.55)';
          X.beginPath();
          X.moveTo(hx, hy - 7);
          X.lineTo(hx + wdir * len, hy - 26 - bk * 12);
          X.lineTo(hx + wdir * len, hy + 26 + bk * 12);
          X.lineTo(hx, hy + 7);
          X.closePath();
          X.fill();
          X.fillStyle = '#ffffff';
          X.beginPath();
          X.moveTo(hx, hy - 3);
          X.lineTo(hx + wdir * (len * 0.88), hy - 11);
          X.lineTo(hx + wdir * (len * 0.88), hy + 11);
          X.lineTo(hx, hy + 3);
          X.closePath();
          X.fill();
          X.strokeStyle = '#ffd34d'; X.lineWidth = 2.6;
          X.beginPath();
          X.ellipse(hx + wdir * (18 + bk * 26), hy, 7 + bk * 8, 22 + bk * 26, 0, 0, 7);
          X.stroke();
        }
        if (wfr >= 32 && wfr <= 40) {
          const wk = (wfr - 32) / 8;
          const wx = wdir > 0 ? W - 14 : 14;
          X.globalAlpha = Math.max(0, 1 - wk);
          X.strokeStyle = '#ffd34d'; X.lineWidth = 4;
          X.beginPath(); X.arc(wx, G - 54, 16 + wk * 56, 0, 7); X.stroke();
          X.strokeStyle = '#6fe3ff'; X.lineWidth = 2.5;
          X.beginPath(); X.arc(wx, G - 54, 8 + wk * 38, 0, 7); X.stroke();
        }
        X.restore();
      }

      // 疾風キャラ専用エフェクト：フリッカー衝撃波 / 引き寄せライン / ベガ風ダブルニー残像 / 当て身広範囲衝撃波
      for (const q of [P, E]) {
        const opp = (q === P) ? E : P;
        // 1) フリッカー：腕を伸ばさず、拳先からリーチ先端までの鋭い衝撃波ブレードで長さを表現
        if (q.s === 'atk' && q.m && q.m.flicker && q.fr >= q.m.s && q.fr < q.m.s + q.m.a + 5 && q.pullAnimT <= 0) {
          const qpo = getPose(q);
          const xStart = qpo.handF.x;
          const xTip = q.x + q.f * (CW + q.m.r * CW);
          const wy = qpo.handF.y;
          const isMag = !!q.m.pullTo;
          const fade = Math.max(0, 1 - Math.max(0, q.fr - (q.m.s + q.m.a - 1)) / 6);
          X.save();
          X.globalAlpha = fade;
          const grad = X.createLinearGradient(xStart, wy, xTip, wy);
          grad.addColorStop(0, isMag ? 'rgba(255,226,80,0.95)' : 'rgba(56,217,169,0.95)');
          grad.addColorStop(0.55, isMag ? 'rgba(56,217,169,0.85)' : 'rgba(111,227,255,0.8)');
          grad.addColorStop(1, 'rgba(255,255,255,0.95)');
          X.fillStyle = grad;
          X.beginPath();
          X.moveTo(xStart, wy - (isMag ? 10 : 7));
          X.lineTo(xTip, wy);
          X.lineTo(xStart, wy + (isMag ? 10 : 7));
          X.closePath();
          X.fill();
          X.strokeStyle = '#ffffff';
          X.lineWidth = isMag ? 2.4 : 1.6;
          X.beginPath();
          X.moveTo(xStart, wy); X.lineTo(xTip, wy);
          X.moveTo(xStart + q.f * 12, wy - 6); X.lineTo(xTip - q.f * 14, wy - 2);
          X.moveTo(xStart + q.f * 12, wy + 6); X.lineTo(xTip - q.f * 14, wy + 2);
          X.stroke();
          X.strokeStyle = isMag ? '#ffe250' : '#38d9a9';
          X.lineWidth = 2.2;
          X.beginPath();
          X.ellipse(xTip - q.f * 8, wy, 4, isMag ? 14 : 10, 0, 0, 7);
          X.stroke();
          X.restore();
        }
        // 2) 引き寄せ中：後ろへ引き切る拳と相手をつなぐエネルギー引っ張りライン
        if (q.pullAnimT > 0 && opp.pulledT > 0) {
          const qpo = getPose(q);
          const alpha = Math.min(1, opp.pulledT / Math.max(1, opp.pulledMax) + 0.25);
          const hx = qpo.handF.x, hy = qpo.handF.y;
          const ox = opp.x, oy = G + opp.y - 46;
          X.save();
          X.globalAlpha = alpha;
          X.strokeStyle = '#38d9a9'; X.lineWidth = 4.5;
          X.beginPath(); X.moveTo(hx, hy); X.lineTo(ox, oy); X.stroke();
          X.strokeStyle = '#ffe250'; X.lineWidth = 2;
          X.beginPath(); X.moveTo(hx, hy); X.lineTo(ox, oy); X.stroke();
          X.strokeStyle = '#ffffff'; X.lineWidth = 1.8;
          X.beginPath(); X.arc(ox, oy, 14 + Math.sin(FR * 0.7) * 4, 0, 7); X.stroke();
          X.restore();
        }
        // 3) ベガ風ダブルニー残像オーラ
        if (q.s === 'atk' && q.m && q.m.doubleKnee && q.fr >= 5 && q.fr <= 24) {
          const isExK = q.m.k === 'XB';
          X.save();
          for (let gi = 1; gi <= 3; gi++) {
            const gx = q.x - q.f * gi * 13;
            const gy = G + q.y - 30;
            X.globalAlpha = Math.max(0.08, 0.42 - gi * 0.1);
            X.strokeStyle = isExK ? (gi === 1 ? '#ffe250' : '#38d9a9') : '#38d9a9';
            X.lineWidth = 5 - gi;
            X.beginPath();
            X.moveTo(gx - q.f * 16, gy + 4);
            X.lineTo(gx + q.f * 20, gy - 4);
            X.stroke();
          }
          X.restore();
        }
        // 4) 当て身成立時の広範囲カウンター衝撃波
        if (q.s === 'atk' && q.m && q.m.revWave && q.fr <= 16) {
          const wk = q.fr / 16;
          const cx = q.x, cy = G + q.y - 46;
          X.save();
          X.globalAlpha = Math.max(0, 1 - wk * 0.88);
          X.strokeStyle = '#38d9a9'; X.lineWidth = 5 * (1 - wk * 0.5);
          X.beginPath(); X.arc(cx, cy, 22 + wk * 105, 0, 7); X.stroke();
          X.strokeStyle = '#ffe250'; X.lineWidth = 2.6;
          X.beginPath(); X.arc(cx, cy, 12 + wk * 76, 0, 7); X.stroke();
          X.restore();
        }
        // 4b) ノクス（カオス・ジェネレーター）展開中の異空間召喚魔法陣＆魂の鎖エフェクト
        if (q.chaosQ > 0) {
          X.save();
          const sigX = opp.x, sigY = G - 4;
          X.translate(sigX, sigY);
          X.strokeStyle = '#c07aff'; X.lineWidth = 2.2;
          X.beginPath(); X.ellipse(0, 0, 44 + Math.sin(FR * 0.25) * 5, 11, 0, 0, 7); X.stroke();
          X.strokeStyle = '#ff6be6'; X.lineWidth = 1.6;
          X.beginPath(); X.ellipse(0, 0, 28, 7, 0, FR * 0.15, FR * 0.15 + 4.8); X.stroke();
          // 頭上の異界ゲート亀裂
          for (let gi = 0; gi < Math.min(3, q.chaosQ); gi++) {
            const rx = (gi - 1) * 32 + Math.sin(FR * 0.12 + gi) * 8;
            const ry = -112 - (gi % 2) * 16;
            X.fillStyle = 'rgba(24,12,48,0.82)';
            X.beginPath(); X.ellipse(rx, ry, 13, 5, 0.3, 0, 7); X.fill();
            X.strokeStyle = '#ff6be6'; X.lineWidth = 1.6;
            X.beginPath(); X.ellipse(rx, ry, 13, 5, 0.3, 0, 7); X.stroke();
          }
          X.restore();
        }
        // 4c) メリル（聖斧キャラ・および模倣中のミメシス）専用エフェクト：大斧斬撃アーク ＆ 祈り（ヒーリング）聖光柱
        if ((q.cid === 5 || q.cid === NEO_CID) && q.s === 'atk' && q.m) {
          const isNeoMimic = q.cid === NEO_CID;
          const mainArcCol = isNeoMimic ? '#00e5ff' : '#f2c94c';
          if (q.m.heal && q.fr >= 8 && q.fr <= q.m.t - 6) {
            const hk = Math.sin(Math.min(1, (q.fr - 8) / Math.max(1, q.m.t - 16)) * Math.PI);
            const isExH = q.act === 'XD';
            X.save();
            const pGrd = X.createLinearGradient(q.x, G - 185, q.x, G);
            pGrd.addColorStop(0, 'rgba(255,249,219,0)');
            pGrd.addColorStop(0.55, isNeoMimic ? `rgba(0,229,255,${(0.32 * hk).toFixed(3)})` : `rgba(242,201,76,${(0.32 * hk).toFixed(3)})`);
            pGrd.addColorStop(1, `rgba(255,249,219,${(0.55 * hk).toFixed(3)})`);
            X.fillStyle = pGrd;
            const pw = (isExH ? 38 : 26) + Math.sin(FR * 0.35) * 4;
            X.fillRect(q.x - pw, G - 180, pw * 2, 180);
            X.strokeStyle = isNeoMimic ? '#a5f3fc' : '#fff3bf'; X.lineWidth = 2;
            X.globalAlpha = 0.85 * hk;
            X.beginPath(); X.ellipse(q.x, G - 3, pw * 1.25, 8, 0, 0, 7); X.stroke();
            for (let ci = 0; ci < (isExH ? 6 : 4); ci++) {
              const ph = ((FR * 0.045 + ci * 0.22) % 1);
              const cx0 = q.x + Math.sin(FR * 0.12 + ci * 1.9) * (pw * 0.8);
              const cy0 = G - 10 - ph * 135;
              X.strokeStyle = ci % 2 === 0 ? '#ffffff' : mainArcCol;
              X.lineWidth = 2;
              X.beginPath();
              X.moveTo(cx0 - 4, cy0); X.lineTo(cx0 + 4, cy0);
              X.moveTo(cx0, cy0 - 4); X.lineTo(cx0, cy0 + 5);
              X.stroke();
            }
            X.restore();
          } else if (q.m.axeAtk && q.fr >= Math.max(1, q.m.s - 2) && q.fr <= q.m.s + (q.m.a || 4) + 5) {
            const ak = (q.fr - (q.m.s - 2)) / Math.max(1, (q.m.a || 4) + 7);
            const reachPx = CW + (q.m.r || 1.6) * CW;
            const cy = G + q.y - (q.m.h === 'l' ? 22 : 48);
            X.save();
            X.translate(q.x + q.f * 10, cy);
            if (q.f < 0) X.scale(-1, 1);
            X.globalAlpha = Math.max(0, Math.sin(Math.min(1, ak) * Math.PI) * 0.92);
            const astart = q.m.aaInv ? -1.45 : q.m.h === 'm' ? -1.25 : -0.65;
            const aend   = q.m.aaInv ? -0.15 : q.m.h === 'm' ?  0.55 :  0.62;
            X.strokeStyle = mainArcCol;
            X.lineWidth = 11 * (1 - ak * 0.35);
            X.beginPath(); X.arc(0, 0, reachPx * 0.86, astart, aend); X.stroke();
            X.strokeStyle = '#ffffff';
            X.lineWidth = 4.5 * (1 - ak * 0.35);
            X.beginPath(); X.arc(0, 0, reachPx * 0.90, astart + 0.08, aend); X.stroke();
            X.restore();
          }
        }
        // 4c) ニコラスSA3スローモーション中：天に掲げた手に超高密度プラズマ球を収束！
        if (q.cid === 0 && q.s === 'atk' && q.m && q.m.k === 'SUP' && q.fr < q.m.s) {
          const ck = q.fr / Math.max(1, q.m.s);
          const cx0 = q.x - q.f * 3, cy0 = G + q.y - 106;
          const orbR = 8 + ck * 28 + Math.sin(FR * 0.8) * 2;
          X.save();
          // 周囲から手元へ吸い込まれるエネルギースパイラル粒子
          for (let pi = 0; pi < 12; pi++) {
            const ph = ((FR * 0.04 + pi / 12) % 1);
            const dist = (1 - ph) * 115;
            const ang = pi * (Math.PI / 6) + ph * 2.6;
            const px0 = cx0 + Math.cos(ang) * dist, py0 = cy0 + Math.sin(ang) * dist;
            X.fillStyle = pi % 2 === 0 ? '#64ebff' : '#ffffff';
            X.beginPath(); X.arc(px0, py0, 1.8 + ph * 2.2, 0, 7); X.fill();
          }
          const pg = X.createRadialGradient(cx0, cy0, 2, cx0, cy0, orbR * 1.6);
          pg.addColorStop(0, '#ffffff');
          pg.addColorStop(0.4, 'rgba(100,235,255,0.92)');
          pg.addColorStop(0.75, 'rgba(51,120,240,0.45)');
          pg.addColorStop(1, 'rgba(51,120,240,0)');
          X.fillStyle = pg;
          X.beginPath(); X.arc(cx0, cy0, orbR * 1.6, 0, 7); X.fill();
          X.strokeStyle = '#ffffff'; X.lineWidth = 2;
          X.beginPath(); X.ellipse(cx0, cy0, orbR * 1.25, orbR * 0.42, FR * 0.12, 0, 7); X.stroke();
          X.strokeStyle = '#64ebff'; X.lineWidth = 1.6;
          X.beginPath(); X.ellipse(cx0, cy0, orbR * 1.25, orbR * 0.42, -FR * 0.15 + 1.1, 0, 7); X.stroke();
          X.restore();
        }
        // 5) SA3シネマティックロック演出（約3秒＝180F：ロベル ／ ジン(セツナ) ／ ゼファー(アベリル) ／ メリル）
        if (q.s === 'thAtk' && q.thType === 'breaker') {
          const bfr = q.fr || 0;
          const dir = q.thDir || q.f || 1;
          const tgt = q.thTarget || opp;
          const tx = tgt.x, ty = G + tgt.y - 48;
          X.save();
          if (bfr >= 22 && bfr <= 32) {
            // 吹き飛ばし後の画面切り替え斜めワイプ！
            const wk = (bfr - 22) / 10;
            const wx = lerpVal(-W * 0.6, W * 1.4, wk);
            X.fillStyle = '#07060a';
            X.beginPath();
            X.moveTo(wx - 140, -120); X.lineTo(wx + 90, -120);
            X.lineTo(wx + 20, G + 120); X.lineTo(wx - 210, G + 120);
            X.closePath(); X.fill();
          } else if (bfr >= 32 && bfr < 68) {
            // キョロキョロ見回す相手の頭上に「？」「汗」マーク
            X.font = 'bold 18px system-ui';
            X.textAlign = 'center';
            X.strokeStyle = '#000'; X.lineWidth = 4;
            X.fillStyle = '#ffe066';
            const qOff = Math.sin(bfr * 0.35) * 8;
            X.strokeText('？', tx + qOff, G - 98);
            X.fillText('？', tx + qOff, G - 98);
          } else if (bfr >= 68 && bfr <= 79) {
            // ロベルが真後ろに立った瞬間の「！！」警告マーク
            X.font = '900 21px system-ui';
            X.textAlign = 'center';
            X.strokeStyle = '#000'; X.lineWidth = 4;
            X.fillStyle = '#ff4d4d';
            X.strokeText('！！', tx, G - 100);
            X.fillText('！！', tx, G - 100);
          } else if (bfr >= 80 && bfr <= 96) {
            // 背後顔面殴りの紅蓮拳圧コーン
            X.strokeStyle = '#ff6b35'; X.lineWidth = 3.5;
            X.beginPath(); X.moveTo(q.x + dir * 18, G - 60); X.lineTo(tx, ty - 8); X.stroke();
          } else if (bfr >= 135 && bfr < 162) {
            // スープレックス落下軌道の紅蓮炎トレイル
            X.strokeStyle = 'rgba(255,107,53,0.75)'; X.lineWidth = 6;
            X.beginPath(); X.arc(tx, ty + 16, 26, 0, 7); X.stroke();
          } else if (bfr >= 162) {
            // 162F〜：スープレックス叩きつけ大爆発！！
            const vk = Math.min(1, (bfr - 162) / 14);
            const fade = Math.max(0, 1 - Math.max(0, bfr - 168) / 13);
            X.globalAlpha = fade;
            const exR = 26 + vk * 115;
            const exG = X.createRadialGradient(tx, G - 12, 6, tx, G - 18, exR);
            exG.addColorStop(0, '#ffffff');
            exG.addColorStop(0.32, '#ffe066');
            exG.addColorStop(0.66, 'rgba(255,77,45,0.92)');
            exG.addColorStop(1, 'rgba(180,20,10,0)');
            X.fillStyle = exG;
            X.beginPath(); X.arc(tx, G - 10, exR, Math.PI, Math.PI * 2); X.fill();
            X.fillRect(tx - exR * 0.55, 10, exR * 1.1, G - 10);
            X.strokeStyle = '#ffd34d'; X.lineWidth = 4;
            X.beginPath(); X.ellipse(tx, G - 2, 32 + vk * 110, 12 + vk * 14, 0, 0, 7); X.stroke();
          }
          X.restore();
        } else if (q.s === 'thAtk' && q.thType === 'shun') {
          // ジン(セツナ)SA3：豪鬼『瞬獄殺』完全オマージュ（完全暗転→十五連撃閃光→白閃→仁王立ちの背に真紅の『天』！）
          const sfr = q.fr || 0;
          const tgt = q.thTarget || opp;
          const tx = tgt.x, ty = G - 48;
          X.save();
          if (sfr >= 12 && sfr <= 140) {
            const hitPhase = (sfr - 22);
            const isFlashFrame = sfr >= 22 && sfr <= 136 && (hitPhase % 8 === 0 || hitPhase % 8 === 1);
            // 画面全体を漆黒の闇で覆い尽くす（打撃瞬間のみ白紅ストロボが走る）
            X.fillStyle = isFlashFrame ? 'rgba(255,245,245,0.22)' : 'rgba(2,2,5,0.97)';
            X.fillRect(-W, -220, W * 3, 840);
            if (sfr >= 20) {
              const strikeIdx = Math.floor(Math.max(0, sfr - 22) / 8);
              const sx0 = tx + (((strikeIdx * 37) % 52) - 26);
              const sy0 = ty + (((strikeIdx * 29) % 56) - 24);
              const burstK = ((sfr - 22) % 8) / 8;
              if (burstK >= 0 && burstK < 0.75) {
                const br = 12 + burstK * 52;
                const bg = X.createRadialGradient(sx0, sy0, 2, sx0, sy0, br);
                bg.addColorStop(0, '#ffffff');
                bg.addColorStop(0.45, 'rgba(255,55,45,0.92)');
                bg.addColorStop(1, 'rgba(255,30,30,0)');
                X.fillStyle = bg;
                X.beginPath(); X.arc(sx0, sy0, br, 0, 7); X.fill();
                X.strokeStyle = '#ffffff'; X.lineWidth = 2.6;
                for (let ri = 0; ri < 6; ri++) {
                  const a = ri * (Math.PI / 3) + strikeIdx * 0.5;
                  X.beginPath();
                  X.moveTo(sx0 + Math.cos(a) * 6, sy0 + Math.sin(a) * 6);
                  X.lineTo(sx0 + Math.cos(a) * (br * 1.25), sy0 + Math.sin(a) * (br * 1.25));
                  X.stroke();
                }
              }
            }
          } else if (sfr > 140) {
            // 141F〜：白閃からの決着！背を向け仁王立ちするセツナの背中と背景に真紅の『天』が燃え上がる！
            if (sfr <= 152) {
              const wf = 1 - (sfr - 141) / 11;
              X.fillStyle = `rgba(255,255,255,${(wf * 0.92).toFixed(3)})`;
              X.fillRect(-W, -220, W * 3, 840);
            }
            const fade = sfr > 170 ? Math.max(0, 1 - (sfr - 170) / 10) : 1;
            X.globalAlpha = fade;
            // 背景に浮かぶ巨大な紅蓮の『天』
            X.font = '900 138px serif';
            X.textAlign = 'center';
            X.fillStyle = 'rgba(235, 28, 28, 0.34)';
            X.fillText('滅', q.x, G - 48);
            // セツナの背中に輝く真紅の発光『天』印
            X.shadowColor = '#ff2a2a';
            X.shadowBlur = 14;
            X.font = '900 22px serif';
            X.strokeStyle = '#2b0505'; X.lineWidth = 3.5;
            X.strokeText('滅', q.x, G - 50);
            X.fillStyle = '#ff4733';
            X.fillText('滅', q.x, G - 50);
            X.shadowBlur = 0;
          }
          X.restore();
        } else if (q.s === 'thAtk' && q.thType === 'tempest') {
          // ゼファー(アベリル)SA3：フリッカーで首締め → ステージ引きずり回し → 豪快投げ飛ばし雷撃フィニッシュ！
          const tfr = q.fr || 0;
          const tgt = q.thTarget || opp;
          const tx = tgt.x, ty = G + tgt.y;
          X.save();
          if (tfr <= 142) {
            // アベリルの手元から相手の首輪へピンと張った翠緑×黄金のフリッカーエネルギー鞭！
            const handX = tfr <= 36 ? (q.x + q.f * 20) : (q.x - q.f * 16);
            const handY = G + q.y - (tfr <= 36 ? 56 : 44);
            const neckX = tx, neckY = ty - (tfr <= 36 ? 62 : 16);
            X.strokeStyle = '#38d9a9'; X.lineWidth = 3.6;
            X.beginPath();
            X.moveTo(handX, handY);
            const midX = (handX + neckX) * 0.5, midY = (handY + neckY) * 0.5 + Math.sin(tfr * 0.9) * 5;
            X.quadraticCurveTo(midX, midY, neckX, neckY);
            X.stroke();
            X.strokeStyle = '#ffe047'; X.lineWidth = 1.6;
            X.stroke();
            // 首に巻き付いた電撃チョークリング
            X.strokeStyle = '#ffe047'; X.lineWidth = 2.6;
            X.beginPath(); X.ellipse(neckX, neckY, 7, 3.5, tfr <= 36 ? 0 : 1.3, 0, 7); X.stroke();
            if (tfr > 36 && tfr <= 134) {
              // 引きずり回し中の音速ソニックコーン＆砂煙ライン
              for (let wi = 0; wi < 4; wi++) {
                const wy = G - 12 - wi * 16;
                X.strokeStyle = wi % 2 === 0 ? 'rgba(56,217,169,0.7)' : 'rgba(255,224,71,0.7)';
                X.lineWidth = 2.2;
                X.beginPath();
                X.moveTo(q.x + q.f * 18, wy);
                X.lineTo(q.x - q.f * 48, wy - 4);
                X.stroke();
              }
            }
          }
          if (tfr >= 158) {
            // 投げ飛ばし着弾時の黄金雷撃＆ソニック爆発！
            const lk = Math.max(0, 1 - (tfr - 158) / 20);
            X.globalAlpha = lk;
            X.strokeStyle = '#ffe047'; X.lineWidth = 5.5;
            X.beginPath();
            X.moveTo(tx - 10, G - 220); X.lineTo(tx + 16, G - 140); X.lineTo(tx - 12, G - 82); X.lineTo(tx + 10, G - 34); X.lineTo(tx, G);
            X.stroke();
            X.strokeStyle = '#ffffff'; X.lineWidth = 2.4; X.stroke();
            X.strokeStyle = '#38d9a9'; X.lineWidth = 3.5;
            X.beginPath(); X.ellipse(tx, G - 3, 24 + (1 - lk) * 90, 10 + (1 - lk) * 10, 0, 0, 7); X.stroke();
          }
          X.restore();
        } else if (q.s === 'thAtk' && q.thType === 'guillotine') {
          // メリルSA3：1..66F 聖書タコ殴り → 67..151F 謎ギロチン拘束＆ジタバタもがき → 128F〜『断 罪』二文字 → 152F〜首チョンパ一閃！！
          const gfr = q.fr || 0;
          const dir = q.thDir || q.f || 1;
          const tgt = q.thTarget || opp;
          const tx = tgt.x;
          X.save();
          if (gfr <= 66) {
            // 聖書タコ殴り中の深紅×黄金残像アーク
            const sw = Math.sin(gfr * 0.92);
            X.strokeStyle = Math.abs(sw) > 0.5 ? '#f2c94c' : '#c92a42';
            X.lineWidth = 4.2;
            X.beginPath();
            X.arc(q.x + dir * 20, G - 54, 24, dir > 0 ? -1.1 : 2.0, dir > 0 ? 1.1 : 4.2);
            X.stroke();
          } else {
            // 67Fカット切替フラッシュ
            if (gfr <= 72) {
              X.fillStyle = `rgba(255,255,255,${((73 - gfr) / 6 * 0.75).toFixed(3)})`;
              X.fillRect(-W, -200, W * 3, 800);
            }
            const gTop = G - 172;
            const stockY = G - 38;
            // 大聖堂の処刑スポットライト
            const sGrd = X.createLinearGradient(tx, -60, tx, G);
            sGrd.addColorStop(0, 'rgba(220,38,68,0.42)');
            sGrd.addColorStop(0.6, 'rgba(242,201,76,0.22)');
            sGrd.addColorStop(1, 'rgba(242,201,76,0.04)');
            X.fillStyle = sGrd;
            X.beginPath();
            X.moveTo(tx - 64, -60); X.lineTo(tx + 64, -60);
            X.lineTo(tx + 42, G); X.lineTo(tx - 42, G);
            X.closePath(); X.fill();

            // 黒鉄と黄金のギロチン（断頭台）本体
            X.fillStyle = '#181c2e';
            X.fillRect(tx - 26, gTop, 7, G - gTop);
            X.fillRect(tx + 19, gTop, 7, G - gTop);
            X.strokeStyle = '#f2c94c'; X.lineWidth = 1.8;
            X.strokeRect(tx - 26, gTop, 7, G - gTop);
            X.strokeRect(tx + 19, gTop, 7, G - gTop);
            X.fillStyle = '#232840';
            X.fillRect(tx - 34, gTop - 11, 68, 13);
            X.strokeRect(tx - 34, gTop - 11, 68, 13);
            // 首枷（ストック）
            X.fillStyle = '#3b2316';
            X.fillRect(tx - 24, stockY - 7, 48, 12);
            X.strokeStyle = '#f2c94c';
            X.strokeRect(tx - 24, stockY - 7, 48, 12);

            // 68..144F：拘束されてジタバタもがく相手の焦り汗マーク！
            if (gfr < 144) {
              const swSide = (Math.floor(gfr / 6) % 2 === 0) ? 1 : -1;
              X.fillStyle = '#6fe3ff';
              X.beginPath(); X.ellipse(tx + dir * 16 + swSide * 6, stockY - 18 - (gfr % 9), 2.4, 4.5, 0.3 * swSide, 0, 7); X.fill();
              X.beginPath(); X.ellipse(tx + dir * 24 - swSide * 4, stockY - 12 - ((gfr + 4) % 9), 2.0, 3.8, -0.3 * swSide, 0, 7); X.fill();
            }

            // 頭上の巨大斜めギロチン刃（145..152Fで超高速落下！）
            let bladeY = gTop + 6;
            if (gfr >= 145 && gfr < 152) {
              const dk = (gfr - 145) / 7;
              bladeY = gTop + 6 + dk * dk * (stockY - 14 - (gTop + 6));
            } else if (gfr >= 152) {
              bladeY = stockY - 8;
            }
            X.fillStyle = '#e8eef7';
            X.strokeStyle = '#ffffff'; X.lineWidth = 1.8;
            X.beginPath();
            X.moveTo(tx - 18, bladeY);
            X.lineTo(tx + 18, bladeY);
            X.lineTo(tx + 18, bladeY + 26);
            X.lineTo(tx - 18, bladeY + 14);
            X.closePath();
            X.fill(); X.stroke();

            // 152F〜：首チョンパ！！ 漆黒×真紅シルエット画面を真っ二つに断ち割る一閃スラッシュ！
            if (gfr >= 152) {
              const ik = Math.min(1, (gfr - 152) / 26);
              const silAlpha = gfr < 170 ? 0.94 : Math.max(0, 0.94 * (1 - (gfr - 170) / 10));
              X.fillStyle = `rgba(6, 2, 6, ${silAlpha.toFixed(3)})`;
              X.fillRect(-W, -200, W * 3, 800);
              // 真紅の断罪スラッシュ帯＆白銀の斬撃線（首の高さを一閃で横断！）
              X.strokeStyle = `rgba(225, 20, 55, ${Math.max(0, 1 - ik * 0.5).toFixed(3)})`;
              X.lineWidth = Math.max(1.5, 16 * (1 - ik * 0.75));
              X.beginPath();
              X.moveTo(tx - 290, stockY + 18);
              X.lineTo(tx + 290, stockY - 22);
              X.stroke();
              X.strokeStyle = '#ffffff';
              X.lineWidth = Math.max(1, 4.5 * (1 - ik * 0.6));
              X.beginPath();
              X.moveTo(tx - 290, stockY + 18);
              X.lineTo(tx + 290, stockY - 22);
              X.stroke();
            }

            // 128F〜：画面左右に叩きつけられる『断』『罪』の巨大二文字！！
            if (gfr >= 128) {
              const kPop = gfr < 134 ? (1.45 - 0.45 * ((gfr - 128) / 6)) : 1.0;
              const kFade = gfr > 172 ? Math.max(0, 1 - (gfr - 172) / 8) : 1;
              X.save();
              X.globalAlpha = kFade;
              X.font = '900 74px serif';
              X.textAlign = 'center';
              X.shadowColor = '#ff1e42';
              X.shadowBlur = 18;
              // 『断』（左）
              X.save();
              X.translate(tx - 92, G - 76);
              X.scale(kPop, kPop);
              X.strokeStyle = '#1a0408'; X.lineWidth = 7;
              X.strokeText('断', 0, 0);
              X.fillStyle = gfr >= 152 ? '#ff2a4b' : '#f2c94c';
              X.fillText('断', 0, 0);
              X.restore();
              // 『罪』（右・4F遅れでドーン！）
              if (gfr >= 132) {
                const kPop2 = gfr < 138 ? (1.45 - 0.45 * ((gfr - 132) / 6)) : 1.0;
                X.save();
                X.translate(tx + 92, G - 76);
                X.scale(kPop2, kPop2);
                X.strokeStyle = '#1a0408'; X.lineWidth = 7;
                X.strokeText('罪', 0, 0);
                X.fillStyle = gfr >= 152 ? '#ff2a4b' : '#f2c94c';
                X.fillText('罪', 0, 0);
                X.restore();
              }
              X.restore();
            }
          }
          X.restore();
        }
      }

      // ヒット・ガード・相殺スパーク＆砂埃パーティクル描画
      for (const s of sparks) {
        if (s.vx !== undefined) {
          const k = Math.max(0, Math.min(1, s.t / 24));
          X.save();
          X.globalAlpha = k * 0.85;
          X.fillStyle = s.c || s.col || '#fff';
          X.beginPath();
          X.arc(s.x, s.y, (s.sz || 3.5) * (0.5 + k * 0.5), 0, Math.PI * 2);
          X.fill();
          X.restore();
          continue;
        }
        const k = Math.max(0, Math.min(1, s.t / 12));
        const r = (1 - k) * 22 + 5;
        X.save();
        X.globalAlpha = k;
        X.strokeStyle = s.col || '#fff';
        X.lineWidth = 2.6;
        X.beginPath(); X.arc(s.x, s.y, r, 0, Math.PI * 2); X.stroke();
        X.fillStyle = '#fff';
        X.globalAlpha = k * 0.55;
        X.beginPath(); X.arc(s.x, s.y, r * 0.35, 0, Math.PI * 2); X.fill();
        X.globalAlpha = k;
        for (let ri = 0; ri < 4; ri++) {
          const a = ri * (Math.PI / 2) + (1 - k) * 0.7;
          X.beginPath();
          X.moveTo(s.x + Math.cos(a) * (r * 0.4), s.y + Math.sin(a) * (r * 0.4));
          X.lineTo(s.x + Math.cos(a) * (r + 10), s.y + Math.sin(a) * (r + 10));
          X.stroke();
        }
        X.restore();
      }

      X.restore(); // カメラズーム解除

      // 暗転＆全6キャラ別・世界観特化超必殺カットイン演出（v6.0.0 アップグレード）
      if (cutT > 0) {
        X.save();
        if (!cutTxt) {
          const a = Math.min(0.55, (cutT / 20) * 0.55);
          X.fillStyle = `rgba(6,8,16,${a.toFixed(3)})`;
          X.fillRect(0, 0, W, 360);
          const target = cutSide === 2 ? E : P;
          const rg = X.createRadialGradient(target.x, G + target.y - 46, 4, target.x, G + target.y - 46, 84);
          rg.addColorStop(0, cutCol === '#38d9a9' ? 'rgba(56,217,169,0.45)' : 'rgba(255,255,255,0.38)');
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          X.fillStyle = rg;
          X.fillRect(0, 0, W, 360);
        } else {
          const cutMax = cutCid === 2 ? 92 : cutCid === 0 ? 46 : (TUNE.superCutFrames || 64);
          const prog = Math.max(0, Math.min(1, 1 - cutT / cutMax));
          const target = cutSide === 2 ? E : P;
          const tx = target.x, ty = G + target.y - 46;
          const cInfo = CHARS[cutCid] || CHARS[0];
          const cImg = null; // ご要望により超必殺発動時は立ち絵を表示しない（エフェクトのみ）
          const exitFade = prog > 0.84 ? Math.max(0, (1 - prog) / 0.16) : 1;
          X.fillStyle = `rgba(4,6,14,${(0.84 * exitFade).toFixed(3)})`;
          X.fillRect(0, 0, W, 360);

          const spotG = X.createRadialGradient(tx, ty, 6, tx, ty, 128);
          spotG.addColorStop(0, rgbaStr(cutCol || cInfo.col, 0.42));
          spotG.addColorStop(0.6, rgbaStr(cutCol || cInfo.col, 0.12));
          spotG.addColorStop(1, 'rgba(0,0,0,0)');
          X.fillStyle = spotG;
          X.fillRect(0, 0, W, 360);

          if (cImg && cutCid === 2) {
            // ★ノクスSA3専用：顔を画面いっぱいにドアップ ＋ 手前で印を結ぶ（九字・禁術結印演出）！
            X.save();
            X.globalAlpha = exitFade;
            const enterK = Math.min(1, prog / 0.12);
            const zoom = 1.0 + prog * 0.12;
            const iw = cImg.naturalWidth, ih = cImg.naturalHeight;
            // ノクスの顔・魔眼・冷笑を中心に特大ドアップ切り出し
            const cropW = iw * 0.42, cropH = cropW * (260 / 560);
            const sx = iw * 0.28, sy = ih * 0.12;
            X.save();
            X.translate(W / 2, 168);
            X.scale(zoom, zoom);
            const prevSm = X.imageSmoothingEnabled;
            X.imageSmoothingEnabled = false;
            X.drawImage(cImg, sx, sy, cropW, cropH, -280, -130, 560, 260);
            X.imageSmoothingEnabled = prevSm;
            X.strokeStyle = '#c07aff'; X.lineWidth = 2.5;
            X.strokeRect(-280, -130, 560, 260);
            X.restore();

            // 顔ドアップの手前で両手を組み「印を結ぶ」ピクセルアート手甲＆回転禁術陣！
            const sealK = Math.min(1, Math.max(0, (prog - 0.10) / 0.18));
            const spread = (1 - sealK) * 90;
            const hy0 = 248 + (1 - enterK) * 30;
            X.save();
            X.translate(W / 2, hy0);
            // 印の中心から溢れる紫紅の六芒星結印リング
            if (sealK > 0.5) {
              X.save();
              X.rotate(prog * 3.6);
              const sr = 44 + Math.sin(prog * 22) * 4;
              X.strokeStyle = '#ff6be6'; X.lineWidth = 2.4;
              X.beginPath(); X.arc(0, -16, sr, 0, 7); X.stroke();
              X.strokeStyle = '#c07aff'; X.lineWidth = 1.8;
              for (let ti = 0; ti < 2; ti++) {
                X.beginPath();
                for (let vi = 0; vi <= 3; vi++) {
                  const a = ti * Math.PI + (vi % 3) * (Math.PI * 2 / 3);
                  const rx = Math.cos(a) * (sr * 0.92), ry = -16 + Math.sin(a) * (sr * 0.92);
                  if (vi === 0) X.moveTo(rx, ry); else X.lineTo(rx, ry);
                }
                X.stroke();
              }
              X.restore();
            }
            // 左右から合わさる黒バンテージ＆指抜きグローブの「印結び（刀印・内縛印）」ドットシルエット
            const drawMudraHand = (sDir) => {
              X.save();
              X.translate(sDir * spread, 0);
              X.scale(sDir, 1);
              // 黒グローブ掌・手首
              X.fillStyle = '#171029';
              X.fillRect(2, -16, 30, 42);
              X.fillStyle = '#2e224a';
              X.fillRect(4, -12, 24, 34);
              // 立てた人差し指・中指（印の剣指）
              X.fillStyle = '#f2cfb6';
              X.fillRect(2, -52, 8, 38);
              X.fillStyle = '#d9ae91';
              X.fillRect(10, -48, 7, 34);
              // 折り曲げた薬指・小指の交差ナックル
              X.fillStyle = '#e4bca0';
              X.fillRect(-6, -14, 14, 9);
              X.fillRect(-5, -3, 13, 9);
              X.strokeStyle = '#090612'; X.lineWidth = 2;
              X.strokeRect(2, -52, 8, 38);
              X.restore();
            };
            drawMudraHand(-1);
            drawMudraHand(1);
            if (sealK >= 0.98 && prog < 0.36) {
              // 印が完成した瞬間の紫電フラッシュ！
              X.fillStyle = 'rgba(255,119,233,0.45)';
              X.beginPath(); X.arc(0, -24, 58 * (0.38 - prog) * 4, 0, 7); X.fill();
            }
            X.restore();
            X.restore();
          } else if (cImg) {
            // 他5キャラ：技名テキスト無しのスト6風ダイナミックSA3カットイン
            X.save();
            X.globalAlpha = exitFade;
            X.strokeStyle = rgbaStr(cutCol || cInfo.col || '#ffd34d', 0.30);
            X.lineWidth = 1.6;
            for (let sl = 0; sl < 16; sl++) {
              const ang = sl * (Math.PI * 2 / 16) + prog * 0.4;
              const r1 = 120 + (sl % 3) * 20;
              const r2 = 410;
              X.beginPath();
              X.moveTo(W / 2 + Math.cos(ang) * r1, 180 + Math.sin(ang) * r1);
              X.lineTo(W / 2 + Math.cos(ang) * r2, 180 + Math.sin(ang) * r2);
              X.stroke();
            }

            const enterK = Math.min(1, prog / 0.12);
            const easeOut = 1 - Math.pow(1 - enterK, 3);
            const dirSign = cutSide === 2 ? 1 : -1;
            const slideX = (1 - easeOut) * dirSign * 110;
            const zoom = (prog < 0.12 ? (1.12 - 0.12 * easeOut) : (1.0 + (prog - 0.12) * 0.05));
            const cw = 528, ch = 297;

            X.save();
            X.translate(W / 2 + slideX, 180);
            X.scale(zoom, zoom);
            X.shadowColor = cutCol || cInfo.col || '#ffd34d';
            X.shadowBlur = 24;
            X.fillStyle = '#070912';
            X.fillRect(-cw / 2 - 2, -ch / 2 - 2, cw + 4, ch + 4);
            X.shadowBlur = 0;
            const prevSmooth = X.imageSmoothingEnabled;
            X.imageSmoothingEnabled = false;
            X.drawImage(cImg, -cw / 2, -ch / 2, cw, ch);
            X.imageSmoothingEnabled = prevSmooth;
            X.strokeStyle = cutCol || cInfo.col || '#ffd34d';
            X.lineWidth = 2;
            X.strokeRect(-cw / 2 - 1, -ch / 2 - 1, cw + 2, ch + 2);
            X.restore();

            if (prog < 0.09) {
              X.fillStyle = `rgba(255,250,220,${((1 - prog / 0.09) * 0.45).toFixed(3)})`;
              X.fillRect(0, 0, W, 360);
            }
            X.restore();
          } else {
            // 画像未読込時のフォールバック演出
            X.save();
            if (cutCid === 2) {
            // 弾キャラ：エネルギーを一点に集束させるタメ演出
            for (let oi = 0; oi < 8; oi++) {
              const ang = oi * (Math.PI / 4) + prog * 3.2;
              const dist = Math.max(4, (1 - prog) * 76);
              X.fillStyle = oi % 2 === 0 ? '#74efff' : '#ffffff';
              X.beginPath();
              X.arc(tx + Math.cos(ang) * dist, ty + Math.sin(ang) * dist, 3 + prog * 3, 0, Math.PI * 2);
              X.fill();
            }
            X.strokeStyle = 'rgba(116,239,255,0.75)';
            X.lineWidth = 2.2;
            X.beginPath();
            X.arc(tx, ty, 10 + (1 - prog) * 38, 0, Math.PI * 2);
            X.stroke();
          } else if (cutCid === 0) {
            // 道着キャラ：立ち昇る気の柱
            X.fillStyle = 'rgba(111,227,255,0.28)';
            for (let pi = -1; pi <= 1; pi++) {
              const h = 40 + prog * 110;
              X.fillRect(tx + pi * 18 - 5, ty + 35 - h, 10, h);
            }
          } else if (cutCid === 1) {
            // グラップラー：重厚な衝撃波リング
            X.strokeStyle = 'rgba(255,110,90,0.65)';
            X.lineWidth = 3;
            X.beginPath();
            X.arc(tx, ty + 18, 14 + prog * 54, 0, Math.PI * 2);
            X.stroke();
          } else if (cutCid === 3) {
            // 疾風キャラ：高速の斬撃・風閃ライン
            X.strokeStyle = 'rgba(110,255,220,0.7)';
            X.lineWidth = 2;
            for (let si = 0; si < 5; si++) {
              const sy = ty - 34 + si * 16;
              X.beginPath();
              X.moveTo(tx - 60 + prog * 40, sy);
              X.lineTo(tx + 60 + prog * 40, sy - 10);
              X.stroke();
            }
          } else if (cutCid === 4) {
            // 肉弾キャラ：噴き上がるマグマ火花
            for (let fi = 0; fi < 10; fi++) {
              const fx = tx + Math.sin(fi * 1.9 + prog * 4) * 34;
              const fy = ty + 32 - ((prog * 95 + fi * 13) % 90);
              X.fillStyle = fi % 2 === 0 ? '#ff6b35' : '#ffd34d';
              X.beginPath();
              X.arc(fx, fy, 3.2, 0, Math.PI * 2);
              X.fill();
            }
          } else if (cutCid === 5) {
            // 聖斧キャラ：聖なる十字の光条
            X.fillStyle = 'rgba(255,226,80,0.26)';
            X.fillRect(tx - 6, ty - 70 * prog, 12, 140 * prog);
            X.fillRect(tx - 55 * prog, ty - 6, 110 * prog, 12);
          } else if (cutCid === 6) {
            // ネオ・サピエンス：細胞再構築ショックウェーブ
            X.strokeStyle = 'rgba(0,229,255,0.8)';
            X.lineWidth = 2.6;
            X.beginPath(); X.arc(tx, ty, 12 + prog * 72, 0, Math.PI * 2); X.stroke();
          }
          X.restore();

          // 高速集中スピードライン（全キャラ共通のアーケード迫力ベース）
          X.strokeStyle = rgbaStr(cutCol || '#ffd34d', 0.25);
          X.lineWidth = 1.6;
          for (let sl = 0; sl < 14; sl++) {
            const ang = sl * (Math.PI * 2 / 14) + prog * 0.35;
            const r1 = 58 + (sl % 3) * 18;
            const r2 = 390;
            X.beginPath();
            X.moveTo(tx + Math.cos(ang) * r1, ty + Math.sin(ang) * r1);
            X.lineTo(tx + Math.cos(ang) * r2, ty + Math.sin(ang) * r2);
            X.stroke();
          }

          if (cutCid === 0) {
            // 0: ニコラス『ギガ・ブラスター』— 政府軌道衛星ロックオンHUD＆タナヴェ・コア出力臨界
            X.strokeStyle = '#64ebff'; X.lineWidth = 2.2;
            const rr = 34 + Math.sin(prog * 14) * 4;
            X.beginPath(); X.arc(tx, ty, rr, 0, 7); X.stroke();
            X.strokeStyle = '#ffd34d'; X.lineWidth = 1.8;
            X.beginPath(); X.arc(tx, ty, rr + 19, prog * 6, prog * 6 + 4.4); X.stroke();
            X.beginPath(); X.arc(tx, ty, rr + 32, -prog * 5, -prog * 5 + 3.6); X.stroke();
            // 六角形タクティカルグリッド枠＆照準クロスヘア
            X.strokeStyle = 'rgba(100,235,255,0.65)'; X.lineWidth = 1.4;
            X.beginPath();
            X.moveTo(tx - rr - 38, ty); X.lineTo(tx + rr + 38, ty);
            X.moveTo(tx, 0); X.lineTo(tx, 360);
            for (let hi = 0; hi <= 6; hi++) {
              const ha = hi * (Math.PI / 3) + prog * 1.2;
              const hx = tx + Math.cos(ha) * (rr + 46), hy = ty + Math.sin(ha) * (rr + 46);
              if (hi === 0) X.moveTo(hx, hy); else X.lineTo(hx, hy);
            }
            X.stroke();
            X.fillStyle = '#64ebff'; X.font = 'bold 10px monospace'; X.textAlign = 'left';
            X.fillText(`TANAVE-CORE OUTPUT: ${Math.min(999, Math.floor(120 + prog * 920))}%`, Math.min(W - 190, tx + 44), Math.max(46, ty - 42));
            X.fillText('TARGET: LOCKED [CODE-N01]', Math.min(W - 190, tx + 44), Math.max(58, ty - 29));
          } else if (cutCid === 1) {
            // 1: ロベル『ファイナル・ブレイカー』— 政府研究所の洗脳鎖を粉砕する紅蓮マグマ噴火！
            const fg = X.createLinearGradient(tx, 20, tx, G + 20);
            fg.addColorStop(0, 'rgba(255,70,30,0)');
            fg.addColorStop(0.45, 'rgba(224,56,56,0.52)');
            fg.addColorStop(1, 'rgba(255,211,77,0.78)');
            X.fillStyle = fg;
            const pw = 48 + Math.sin(prog * 24) * 12;
            X.fillRect(tx - pw, 20, pw * 2, G);
            // 引き千切れて飛び散る鋼鉄の拘束鎖リンク
            X.strokeStyle = '#e2e8f0'; X.lineWidth = 3;
            for (let ci = 0; ci < 8; ci++) {
              const ca = ci * (Math.PI / 4) + 0.3;
              const dist = 24 + prog * 135;
              const cx0 = tx + Math.cos(ca) * dist, cy0 = ty + Math.sin(ca) * dist * 0.75;
              X.save();
              X.translate(cx0, cy0); X.rotate(ca + prog * 4);
              X.strokeRect(-7, -4, 14, 8);
              X.restore();
            }
            X.strokeStyle = '#ffd34d'; X.lineWidth = 3.2;
            X.beginPath(); X.arc(tx, ty, 22 + prog * 95, 0, 7); X.stroke();
          } else if (cutCid === 2) {
            // 2: ノクス『カオス・ジェネレーター』— 深淵の皆既日食・二重六芒星魔法陣・奪った魂の幻影刃
            X.save();
            X.translate(tx, ty);
            // 頭上の漆黒エクリプス（黒い太陽と紫紅コロナ）
            X.fillStyle = '#07040f';
            X.beginPath(); X.arc(0, -64, 24, 0, 7); X.fill();
            X.strokeStyle = '#ff6be6'; X.lineWidth = 3;
            X.beginPath(); X.arc(0, -64, 26 + Math.sin(prog * 18) * 3, 0, 7); X.stroke();
            // 逆回転する二重六芒星陣
            X.rotate(prog * 3.8);
            X.strokeStyle = '#c07aff'; X.lineWidth = 2.4;
            X.beginPath(); X.arc(0, 0, 62, 0, 7); X.stroke();
            X.beginPath(); X.arc(0, 0, 44, 0, 7); X.stroke();
            X.strokeStyle = '#ff6be6'; X.lineWidth = 1.9;
            for (let tri = 0; tri < 2; tri++) {
              X.beginPath();
              for (let vi = 0; vi <= 3; vi++) {
                const a = tri * Math.PI + (vi % 3) * ((Math.PI * 2) / 3);
                const px = Math.cos(a) * 58, py = Math.sin(a) * 58;
                if (vi === 0) X.moveTo(px, py); else X.lineTo(px, py);
              }
              X.stroke();
            }
            X.restore();
          } else if (cutCid === 3) {
            // 3: セツナ『滅殺・天衝』— 紅月（ブラッドムーン）と水墨一閃＆燃え盛る修羅の「滅」印
            X.fillStyle = 'rgba(220,38,38,0.34)';
            X.beginPath(); X.arc(W / 2, 118, 64, 0, 7); X.fill();
            X.strokeStyle = 'rgba(255,150,46,0.55)'; X.lineWidth = 2.5;
            X.beginPath(); X.arc(W / 2, 118, 66, 0, 7); X.stroke();
            X.fillStyle = 'rgba(255,55,35,0.28)';
            X.font = 'bold 164px serif'; X.textAlign = 'center';
            X.fillText('滅', W / 2, 236);
            // 荒々しい水墨スラッシュ十字
            X.strokeStyle = '#ff962e'; X.lineWidth = 6;
            X.beginPath(); X.moveTo(30, 315); X.lineTo(W - 30, 54); X.stroke();
            X.strokeStyle = '#ffffff'; X.lineWidth = 2.5;
            X.beginPath(); X.moveTo(30, 315); X.lineTo(W - 30, 54); X.stroke();
            X.strokeStyle = '#ff3b3b'; X.lineWidth = 4.5;
            X.beginPath(); X.moveTo(85, 52); X.lineTo(W - 85, 310); X.stroke();
          } else if (cutCid === 4) {
            // 4: アベリル『テンペスト・ブレイク』— ガスタの黄金雷撃＆音速ソニックブーム多重衝撃円錐
            X.strokeStyle = '#38d9a9'; X.lineWidth = 2.8;
            for (let wi = 0; wi < 7; wi++) {
              const wy = 56 + wi * 38;
              const off = ((prog * 520 + wi * 95) % (W + 160)) - 80;
              X.beginPath(); X.moveTo(off - 130, wy); X.lineTo(off + 70, wy); X.stroke();
            }
            // ソニックブーム衝撃波リング
            for (let si = 0; si < 3; si++) {
              X.strokeStyle = si === 1 ? '#ffe047' : '#6fe3ff';
              X.lineWidth = 2.4;
              X.beginPath(); X.ellipse(tx, ty, 22 + si * 24 + prog * 30, 54 + si * 18, -0.25, 0, 7); X.stroke();
            }
            X.strokeStyle = '#ffe047'; X.lineWidth = 3.2;
            X.beginPath();
            X.moveTo(tx - 14, 12); X.lineTo(tx + 14, ty - 34); X.lineTo(tx - 8, ty - 14); X.lineTo(tx + 10, G);
            X.stroke();
          } else if (cutCid === 5) {
            // 5: メリル『ラスト・ジャッジメント』— セムバ大聖堂の薔薇窓ステンドグラス＆天上の黄金大十字架光臨！
            X.save();
            X.translate(tx, ty - 10);
            // 大聖堂ローズウィンドウ（回転ステンドグラス幾何学紋章）
            X.rotate(prog * 0.9);
            const rOut = 74;
            X.strokeStyle = 'rgba(242,201,76,0.78)'; X.lineWidth = 2.6;
            X.beginPath(); X.arc(0, 0, rOut, 0, 7); X.stroke();
            X.beginPath(); X.arc(0, 0, rOut * 0.66, 0, 7); X.stroke();
            const glassCols = ['rgba(242,201,76,0.26)', 'rgba(96,165,250,0.24)', 'rgba(244,63,94,0.24)', 'rgba(167,243,208,0.24)'];
            for (let pi = 0; pi < 12; pi++) {
              const a0 = pi * (Math.PI / 6), a1 = a0 + (Math.PI / 6);
              X.fillStyle = glassCols[pi % 4];
              X.beginPath();
              X.moveTo(0, 0);
              X.arc(0, 0, rOut, a0, a1);
              X.closePath();
              X.fill();
              X.strokeStyle = 'rgba(255,243,191,0.55)'; X.lineWidth = 1.3;
              X.stroke();
            }
            X.restore();
            // 天空から貫く黄金の巨大十字架と舞い落ちる光の羽根
            X.fillStyle = 'rgba(255,249,219,0.85)';
            X.fillRect(tx - 4, 0, 8, 360);
            X.fillRect(tx - 78, ty - 28, 156, 8);
            for (let fi = 0; fi < 8; fi++) {
              const fx0 = tx - 130 + fi * 37 + Math.sin(prog * 10 + fi) * 12;
              const fy0 = ((prog * 220 + fi * 43) % 320) + 20;
              X.fillStyle = '#fff9db';
              X.beginPath(); X.ellipse(fx0, fy0, 5, 2.2, 0.5 + Math.sin(fi), 0, 7); X.fill();
            }
          } else if (cutCid === 6) {
            // 6: ミメシス・クローヴ『完全進化』— 回転DNA二重らせん・生体コード覚醒・120%リミッター解除HUD！
            X.save();
            // 立ち昇る巨大DNA二重らせん
            for (let hi = 0; hi < 22; hi++) {
              const hy0 = 18 + hi * 15.5;
              const ph = prog * 7.5 + hi * 0.48;
              const x1 = tx + Math.sin(ph) * 58;
              const x2 = tx - Math.sin(ph) * 58;
              X.strokeStyle = 'rgba(0,229,255,0.45)';
              X.lineWidth = 1.8;
              X.beginPath(); X.moveTo(x1, hy0); X.lineTo(x2, hy0); X.stroke();
              X.fillStyle = '#00e5ff';
              X.beginPath(); X.arc(x1, hy0, 3.6, 0, 7); X.fill();
              X.fillStyle = '#ff77e9';
              X.beginPath(); X.arc(x2, hy0, 3.2, 0, 7); X.fill();
            }
            // 多重ヘキサゴン進化リング
            X.translate(tx, ty);
            for (let ring = 0; ring < 2; ring++) {
              X.save();
              X.rotate((ring === 0 ? 1 : -1) * prog * 2.8);
              const rad = 46 + ring * 26;
              X.strokeStyle = ring === 0 ? '#00e5ff' : '#c07aff';
              X.lineWidth = 2.2;
              X.beginPath();
              for (let vi = 0; vi <= 6; vi++) {
                const a = vi * (Math.PI / 3);
                const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
                if (vi === 0) X.moveTo(px, py); else X.lineTo(px, py);
              }
              X.stroke();
              X.restore();
            }
            X.restore();
            X.fillStyle = '#00e5ff'; X.font = 'bold 10.5px monospace'; X.textAlign = 'left';
            const hudX = Math.min(W - 215, Math.max(12, tx + 64));
            X.fillText(`NEO-SAPIENS // PERFECT EVOLUTION`, hudX, Math.max(46, ty - 44));
            X.fillText(`MIMIC LIMITER: OFF [OUTPUT ${Math.min(120, Math.floor(80 + prog * 45))}%]`, hudX, Math.max(59, ty - 30));
            X.fillText(`COMBO LIMIT: UNLOCKED (12.0 SEC)`, hudX, Math.max(72, ty - 16));
          }
          }
          // ※ご要望により超必殺技発動時の技名テキスト帯表示は廃止
        }
        X.restore();
      }

      // ======================= 上部体力バー・4分割ゲージ・ステータス HUD =======================
      X.save();
      const barW = 284, barH = 13, barY = 14;
      const p1X = 8, p2X = W - 8 - barW;
      const drawHpBar = (q, bx, isRight) => {
        const mh = q.maxHp || 10000;
        const hpRat = Math.max(0, Math.min(1, q.hp / mh));
        const rhpRat = Math.max(hpRat, Math.min(1, (q.rhp !== undefined ? q.rhp : q.hp) / mh));
        const lowHp = hpRat > 0 && hpRat < 0.3;
        const inLock = (q.s === 'hs' || q.s === 'spin' || q.s === 'thDef' || q.thWin > 0);
        const hwPx = barW * hpRat;
        const rwPx = barW * rhpRat;

        // 背景（中央側から外側へ向かって減る方式：1Pは左端基準、2Pは右端基準）
        X.fillStyle = '#1c1e2c';
        X.fillRect(bx, barY, barW, barH);

        // ダメージ残像（コンボ中は鮮やかな赤＋斜線、途切れ後は暗い赤＋斜線で減少）
        if (rwPx > hwPx + 0.3) {
          const rx = isRight ? (bx + barW - rwPx) : (bx + hwPx);
          const rw0 = rwPx - hwPx;
          X.save();
          X.beginPath();
          X.rect(rx, barY, rw0, barH);
          X.clip();
          X.fillStyle = inLock ? '#a81236' : '#5e1125';
          X.fillRect(rx, barY, rw0, barH);
          X.strokeStyle = inLock ? '#e84368' : '#9c2444';
          X.lineWidth = 2.2;
          X.beginPath();
          for (let sx = bx - barH; sx < bx + barW + barH; sx += 7) {
            X.moveTo(sx, barY + barH);
            X.lineTo(sx + barH, barY);
          }
          X.stroke();
          X.restore();
        }

        // 残り体力（通常：イエローゴールド #f8d74e ／ 30%未満：発光オレンジ）
        if (hwPx > 0) {
          const hx = isRight ? (bx + barW - hwPx) : bx;
          if (lowHp) {
            const pulse = 0.5 + 0.5 * Math.sin(FR * 0.35);
            X.save();
            X.shadowColor = '#ff7b00';
            X.shadowBlur = 6 + pulse * 5;
            X.fillStyle = pulse > 0.5 ? '#ffb41f' : '#f59f00';
            X.fillRect(hx, barY, hwPx, barH);
            X.restore();
          } else {
            X.fillStyle = '#f8d74e';
            X.fillRect(hx, barY, hwPx, barH);
          }
        }

        // 25%ごとの区切り目盛り線（3本）
        X.fillStyle = 'rgba(11,12,17,0.65)';
        for (let qi = 1; qi <= 3; qi++) {
          X.fillRect(Math.round(bx + (barW * qi) / 4), barY, 1, barH);
        }

        // 残り体力先端の白い境界線
        if (hpRat > 0 && hpRat < 0.999) {
          const edgeX = isRight ? (bx + barW - hwPx) : (bx + hwPx - 2);
          X.fillStyle = '#ffffff';
          X.fillRect(edgeX, barY, 2.2, barH);
        }

        // 外枠（30%未満時は赤い警告外枠）
        X.strokeStyle = lowHp ? '#e0314b' : '#353b52';
        X.lineWidth = lowHp ? 1.8 : 1.1;
        X.strokeRect(bx, barY, barW, barH);
      };
      drawHpBar(P, p1X, false);
      drawHpBar(E, p2X, true);

      // 中央表示（TRAINING または 制限時間＋ラウンド取得星）
      X.textAlign = 'center';
      if (isMatch) {
        const secLeft = Math.max(0, Math.ceil(T / (1000 / STEP_MS)));
        X.fillStyle = secLeft <= 10 ? '#ff5d5d' : '#ffffff';
        X.font = 'bold 17px monospace';
        X.fillText(String(secLeft).padStart(2, '0'), W / 2, 26);
        for (let ri = 0; ri < TUNE.roundsToWin; ri++) {
          X.fillStyle = ri < rw[0] ? '#ffd34d' : '#2a2f42';
          X.strokeStyle = '#8d94ad'; X.lineWidth = 1;
          X.beginPath(); X.arc(p1X + barW - 6 - ri * 11, 9, 3.5, 0, 7); X.fill(); X.stroke();
          X.fillStyle = ri < rw[1] ? '#ffd34d' : '#2a2f42';
          X.beginPath(); X.arc(p2X + 6 + ri * 11, 9, 3.5, 0, 7); X.fill(); X.stroke();
        }
      } else {
        X.fillStyle = '#45eaa7';
        X.font = 'bold 15px system-ui';
        X.fillText('TRAINING', W / 2, 26);
      }

      // 体力バー直下の4分割ゲージバー（y=31, 高さ7px, 4本満タン＆超必殺可能でピンク #f361e2）
      const gY = 31, gH = 7, gGap = 3;
      const segW = (barW - gGap * 3) / 4;
      const drawGauge = (q, gx, isRight) => {
        const supOk = canSuper(q);
        for (let gi = 0; gi < 4; gi++) {
          const segFill = Math.max(0, Math.min(1, (q.g || 0) - gi));
          const sx = isRight ? (gx + (3 - gi) * (segW + gGap)) : (gx + gi * (segW + gGap));
          X.fillStyle = '#1c1e2c';
          X.fillRect(sx, gY, segW, gH);
          if (segFill > 0) {
            X.fillStyle = supOk ? '#f361e2' : (segFill >= 1 ? '#4aa3ff' : '#2b6cb0');
            const fw = segW * segFill;
            if (isRight) X.fillRect(sx + (segW - fw), gY, fw, gH);
            else X.fillRect(sx, gY, fw, gH);
          }
        }
      };
      drawGauge(P, p1X, false);
      drawGauge(E, p2X, true);

      // ネオ・サピエンス『完全進化』発動中の残り時間ゲージバー（y=39.5, 12秒カウントダウン）
      const drawEvoBar = (q, gx, isRight) => {
        if (!q || q.evoT <= 0) return;
        const rat = Math.max(0, Math.min(1, q.evoT / NEO_EVO_FRAMES));
        const bw = barW - 20;
        const bx = isRight ? gx : (gx + 20);
        X.save();
        X.fillStyle = 'rgba(6,14,26,0.88)';
        X.fillRect(bx, 39.5, bw, 3.5);
        X.fillStyle = (FR % 8 < 4) ? '#00e5ff' : '#7df9ff';
        const fw = bw * rat;
        if (isRight) X.fillRect(bx + (bw - fw), 39.5, fw, 3.5);
        else X.fillRect(bx, 39.5, fw, 3.5);
        X.restore();
      };
      drawEvoBar(P, p1X, false);
      drawEvoBar(E, p2X, true);

      // キャラ名・ダミー状態・超必殺ステータス・特殊キャラ弾ストック＆完全進化残り秒数表示（y=50）
      const DUM_NAMES = ['立ち', 'しゃがみ', 'ジャンプ', 'CPU弱', 'CPU強', 'REC再生'];
      const trickTag = q => fighterUsesBoomStock(q) ? ` [弾${q.stock || 0}/4・Lv${q.boomLv || 0}]` : '';
      const evoTag = q => q.evoT > 0 ? ` [🧬完全進化 ${(q.evoT / 60).toFixed(1)}s]` : '';
      const supTag = q => canSuper(q)
        ? ' ★超必殺OK'
        : (q.supCd > 0 ? ` (CD:${Math.ceil(q.supCd / (1000 / STEP_MS))}s)` : '');
      const p1Base = (NET.active || NET.spectate)
        ? `${NET.p1Name}(${CHARS[P.cid].name})`
        : (typeof STORY !== 'undefined' && STORY.active)
          ? (CHARS[P.cid].fullName || CHARS[P.cid].name)
          : CHARS[P.cid].name;
      const p2Base = (NET.active || NET.spectate)
        ? `${NET.p2Name}(${CHARS[E.cid].name})`
        : (typeof STORY !== 'undefined' && STORY.active)
          ? `${CHARS[E.cid].fullName || CHARS[E.cid].name} [第${STORY.stageIdx + 1}/${STORY_ROUTES[STORY.cid].stages.length}章]`
          : LOCAL_VS.active
            ? `${CHARS[E.cid].name} [${LOCAL_VS.vsCpu ? ('CPU ' + (CPU_LV_SHORT[LOCAL_VS.cpuLv] || '')) : '2P'}]`
            : `${CHARS[E.cid].name} [${TRN.recState === 2 ? 'REC再生' : (DUM_NAMES[TRN.dummy] || '立ち')}]`;

      const drawHudMugshot = (q, mx, my, sz) => {
        const im = typeof getCutinImg === 'function' ? getCutinImg(q.cid) : null;
        if (!im) return false;
        const iw = im.naturalWidth, ih = im.naturalHeight;
        const crop = ih * 0.62;
        const sx = (iw - crop) * 0.5, sy = ih * 0.05;
        X.save();
        X.imageSmoothingEnabled = false;
        X.drawImage(im, sx, sy, crop, crop, mx, my, sz, sz);
        X.strokeStyle = canSuper(q) ? '#f361e2' : (CHARS[q.cid].col || '#8d94ad');
        X.lineWidth = 1.2;
        X.strokeRect(mx, my, sz, sz);
        X.restore();
        return true;
      };
      const hasMug1 = drawHudMugshot(P, p1X, 39, 15);
      const hasMug2 = drawHudMugshot(E, p2X + barW - 15, 39, 15);

      X.font = 'bold 11.5px system-ui';
      X.textAlign = 'left';
      X.fillStyle = P.evoT > 0 ? '#00e5ff' : canSuper(P) ? '#f38ce8' : '#d5d9eb';
      X.fillText(p1Base + trickTag(P) + evoTag(P) + supTag(P), p1X + (hasMug1 ? 19 : 2), 51);

      X.textAlign = 'right';
      X.fillStyle = E.evoT > 0 ? '#00e5ff' : canSuper(E) ? '#f38ce8' : '#d5d9eb';
      X.fillText(p2Base + trickTag(E) + evoTag(E) + supTag(E), p2X + barW - (hasMug2 ? 19 : 2), 51);

      if (NET.active) {
        X.textAlign = 'center';
        X.font = '10px monospace';
        X.fillStyle = NET.stalled ? '#ff6b6b' : '#9ba3be';
        const pingTxt = NET.rtt ? `${Math.round(NET.rtt)}ms` : '--';
        X.fillText(`PING:${pingTxt} D:${NET.delay}F RB:${NET.rbCount}`, W / 2, 50);
      }

      // 超必殺OK時の画面左上タップ案内枠（★超必殺 (EX+SP / EX+S / タップ)）
      const myFighterForSup = (NET.active && NET.side === 2)
        ? E
        : (!NET.active && !LOCAL_VS.active && (TRN.ctrl2P || TRN.recState === 1))
          ? E
          : P;
      if (canSuper(myFighterForSup) && !NET.spectate && ph === 0) {
        X.fillStyle = 'rgba(28,16,34,0.68)';
        X.fillRect(8, 59, 188, 28);
        X.strokeStyle = '#e56ee0';
        X.lineWidth = 2;
        X.strokeRect(8, 59, 188, 28);
        X.fillStyle = '#ffffff';
        X.font = 'bold 11.5px system-ui';
        X.textAlign = 'left';
        X.fillText('★超必殺 (EX+SP / EX+S / タップ)', 13, 77);
      }

      // コンボ表示（X技コンボ ／ XXXX ダメージ (パニッシュ)）
      const drawCombo = (victim, x, align) => {
        if (victim.cs > 0 && victim.dn >= 1 && victim.cd > 0) {
          X.textAlign = align;
          X.fillStyle = '#ffb347';
          X.font = 'bold 17px system-ui';
          X.fillText(`${victim.dn}技コンボ`, x, 75);
          X.fillStyle = '#ffd34d';
          X.font = 'bold 13px system-ui';
          X.fillText(`${victim.cd} ダメージ${victim.pun ? ' (パニッシュ)' : ''}`, x, 95);
        }
      };
      drawCombo(E, 8, 'left');
      drawCombo(P, W - 8, 'right');

      // 画面最下部の簡易操作ガイド
      X.textAlign = 'center';
      X.fillStyle = '#7e86a3';
      X.font = '9.5px system-ui';
      X.fillText('→+S:GB(0.25) / ←+S:切り返し(1本) / ←←:バクステ / 空中P・K:中段 / 背後弾:→ガード', W / 2, 357.5);

      // ラウンド開始カウントダウン（3, 2, 1, GO!）＆ K.O.! / TIME UP! 演出
      if (isMatch && goT > 0 && ph === 0) {
        let bTxt = '';
        if (goT > 120) bTxt = '3';
        else if (goT > 84) bTxt = '2';
        else if (goT > 48) bTxt = '1';
        else bTxt = 'GO!';
        X.textAlign = 'center';
        X.font = goT <= 48 ? 'bold 40px system-ui' : 'bold 34px system-ui';
        X.strokeStyle = '#000'; X.lineWidth = 5;
        X.fillStyle = goT <= 48 ? '#ffd34d' : '#6fe3ff';
        X.strokeText(bTxt, W / 2, 168);
        X.fillText(bTxt, W / 2, 168);
      }

      if (ph >= 1) {
        const resModalEl = typeof document !== 'undefined' ? document.getElementById('resOverlay') : null;
        const resModalOpen = (ph === 2 && resModalEl && resModalEl.classList.contains('open'));
        if (resModalOpen) {
          // リザルトオーバーレイ表示中はキャンバス上部でK.O.コールのみ残し、オーバーレイ側の立ち絵と重複させない
          if (endType) {
            X.save();
            X.textAlign = 'center';
            X.font = '900 32px system-ui';
            X.strokeStyle = '#000'; X.lineWidth = 5;
            X.fillStyle = '#ff5d5d';
            X.strokeText(endType + '!', W / 2, 100);
            X.fillText(endType + '!', W / 2, 100);
            X.restore();
          }
        } else if (winSide === 0 || winSide === 1) {
          const wf = winSide === 0 ? P : E;
          const wc = CHARS[wf.cid] || CHARS[0];
          const wImg = typeof getCutinImg === 'function' ? getCutinImg(wf.cid) : null;
          const maxPt = (typeof TUNE !== 'undefined' && TUNE.roundEndPause) ? TUNE.roundEndPause : 110;
          const elapsed = ph === 2 ? 30 : Math.max(0, maxPt - pt);
          const ease = 1 - Math.pow(1 - Math.min(1, elapsed / 14), 3);
          const cCol = wc.col || '#ffd34d';
          const sideCol = winSide === 0 ? '#4aa3ff' : '#ff6b6b';
          const sideWho = (NET.active || NET.spectate)
            ? (winSide === 0 ? (NET.p1Name || '1P') : (NET.p2Name || '2P'))
            : (winSide === 0 ? '1P' : ((LOCAL_VS.active && LOCAL_VS.vsCpu) || (typeof STORY !== 'undefined' && STORY.active) ? 'CPU' : '2P'));
          const by = 88, bh = 114;
          X.save();
          const bgGrad = X.createLinearGradient(0, by, W, by + bh);
          if (winSide === 0) {
            bgGrad.addColorStop(0, 'rgba(14,22,42,0.92)');
            bgGrad.addColorStop(0.65, 'rgba(8,10,18,0.86)');
            bgGrad.addColorStop(1, 'rgba(6,8,14,0.62)');
          } else {
            bgGrad.addColorStop(0, 'rgba(6,8,14,0.62)');
            bgGrad.addColorStop(0.35, 'rgba(8,10,18,0.86)');
            bgGrad.addColorStop(1, 'rgba(42,14,22,0.92)');
          }
          X.fillStyle = bgGrad;
          X.fillRect(0, by, W, bh);
          // 斜めアクセント帯と上下フレーム
          X.fillStyle = cCol;
          X.globalAlpha = 0.16;
          X.beginPath();
          if (winSide === 0) {
            X.moveTo(0, by); X.lineTo(310, by); X.lineTo(265, by + bh); X.lineTo(0, by + bh);
          } else {
            X.moveTo(W, by); X.lineTo(W - 310, by); X.lineTo(W - 265, by + bh); X.lineTo(W, by + bh);
          }
          X.closePath(); X.fill();
          X.globalAlpha = 1;
          X.fillStyle = cCol;
          X.fillRect(0, by, W, 2);
          X.fillStyle = '#ffd34d';
          X.fillRect(0, by + bh - 2, W, 2);

          const pw = 186, phImg = 104;
          const py = by + 5;
          const px = winSide === 0
            ? (54 - (1 - ease) * 76)
            : (W - 54 - pw + (1 - ease) * 76);
          if (wImg) {
            X.save();
            X.imageSmoothingEnabled = false;
            X.fillStyle = '#070910';
            X.fillRect(px - 2, py - 2, pw + 4, phImg + 4);
            X.drawImage(wImg, 0, 0, wImg.naturalWidth, wImg.naturalHeight, px, py, pw, phImg);
            X.strokeStyle = '#ffd34d';
            X.lineWidth = 2;
            X.strokeRect(px, py, pw, phImg);
            X.strokeStyle = sideCol;
            X.lineWidth = 1.2;
            X.strokeRect(px - 2, py - 2, pw + 4, phImg + 4);
            // 1P / 2P / CPU バッジ
            X.fillStyle = sideCol;
            const badgeW = 42, badgeX = winSide === 0 ? px : (px + pw - badgeW);
            X.fillRect(badgeX, py, badgeW, 16);
            X.fillStyle = '#fff';
            X.font = '900 10.5px system-ui';
            X.textAlign = 'center';
            X.fillText(winSide === 0 ? '1P' : ((LOCAL_VS.active && LOCAL_VS.vsCpu) || (typeof STORY !== 'undefined' && STORY.active) ? 'CPU' : '2P'), badgeX + badgeW / 2, py + 12);
            X.restore();
          }

          const tx = winSide === 0 ? (px + pw + 22) : (px - 22);
          X.textAlign = winSide === 0 ? 'left' : 'right';
          if (endType) {
            X.font = '900 28px system-ui';
            X.strokeStyle = '#000'; X.lineWidth = 5;
            X.fillStyle = '#ff5d5d';
            X.strokeText(endType + '!', tx, by + 36);
            X.fillText(endType + '!', tx, by + 36);
          }
          const winLabel = ph === 2 ? `🏆 ${sideWho} MATCH WIN!` : `★ ${sideWho} ROUND WIN!`;
          X.font = '900 21px system-ui';
          X.strokeStyle = '#000'; X.lineWidth = 4.5;
          X.fillStyle = '#ffe250';
          X.strokeText(winLabel, tx, by + 67);
          X.fillText(winLabel, tx, by + 67);

          const fullNm = wc.fullName || wc.name || '';
          const subTtl = wc.title ? ` — ${wc.title}` : '';
          X.font = 'bold 14px system-ui';
          X.lineWidth = 3.5;
          X.fillStyle = '#eef2ff';
          X.strokeText(fullNm + subTtl, tx, by + 93);
          X.fillText(fullNm + subTtl, tx, by + 93);
          X.restore();
        } else {
          X.fillStyle = 'rgba(6,8,14,0.62)';
          X.fillRect(0, 108, W, 92);
          X.textAlign = 'center';
          if (endType) {
            X.font = 'bold 34px system-ui';
            X.strokeStyle = '#000'; X.lineWidth = 5;
            X.fillStyle = '#ff5d5d';
            X.strokeText(endType + '!', W / 2, 148);
            X.fillText(endType + '!', W / 2, 148);
          }
          if (msg) {
            X.font = 'bold 20px system-ui';
            X.strokeStyle = '#000'; X.lineWidth = 4;
            X.fillStyle = '#ffe250';
            X.strokeText(msg, W / 2, 180);
            X.fillText(msg, W / 2, 180);
          }
        }
      }
      X.restore();

      // パニッシュ成立時の画面中央上部バナー表示
      if (pnT > 0) {
        X.save();
        const alpha = Math.min(1, pnT / 14);
        const popScale = pnT > 60 ? 1 + (pnT - 60) * 0.035 : 1;
        X.globalAlpha = alpha;
        X.translate(W / 2, 86);
        X.scale(popScale, popScale);
        X.textAlign = 'center';
        X.font = '900 22px system-ui';
        X.strokeStyle = '#000';
        X.lineWidth = 5;
        X.strokeText('パニッシュ！', 0, 0);
        X.fillStyle = '#ff9d2e';
        X.fillText('パニッシュ！', 0, 0);
        X.font = 'bold 10px system-ui';
        X.lineWidth = 3;
        X.strokeText('PUNISH', 0, 14);
        X.fillStyle = '#ffe250';
        X.fillText('PUNISH', 0, 14);
        X.restore();
      }

      drawFrameMeter();
      drawTrainingHUD();

      // 画面パッドの「超必殺技」ボタン表示同期
      const supBtn = document.getElementById('bsup');
      if (supBtn) {
        const myFighter = (NET.active && NET.side === 2)
          ? E
          : (!NET.active && !LOCAL_VS.active && (TRN.ctrl2P || TRN.recState === 1))
            ? E
            : P;
        supBtn.classList.toggle('rdy', !!(canSuper(myFighter) && !NET.spectate && ph === 0));
      }
    }

    const $ = id => document.getElementById(id);

    /* ======================= ゲームパッド入力・録画制御・メインループ ======================= */
    const DEFAULT_PAD_MAP = { P: 2, K: 3, S: 5, T: 0, X: 1, SYS: 7, SUP: 4 };
    let PAD_MAP = Object.assign({}, DEFAULT_PAD_MAP);
    try {
      const sp = JSON.parse(localStorage.getItem('fgt2d_pad_cfg') || 'null');
      if (sp && typeof sp === 'object') Object.assign(PAD_MAP, sp);
    } catch (e) { }

    function getConnectedPads() {
      if (!navigator.getGamepads) return [];
      try {
        const raw = navigator.getGamepads();
        const out = [];
        for (let i = 0; i < raw.length; i++) {
          if (raw[i] && raw[i].connected) out.push(raw[i]);
        }
        return out;
      } catch (e) {
        return [];
      }
    }

    const PAD_PREV = [{ btns: {}, dir: 0 }, { btns: {}, dir: 0 }, { btns: {}, dir: 0 }];
    function readPadDir(pad) {
      const b = pad.buttons || [];
      const ax = pad.axes || [];
      const l = (b[14] && b[14].pressed) || (ax[0] !== undefined && ax[0] < -0.45) ? 1 : 0;
      const r = (b[15] && b[15].pressed) || (ax[0] !== undefined && ax[0] > 0.45) ? 1 : 0;
      const u = (b[12] && b[12].pressed) || (ax[1] !== undefined && ax[1] < -0.45) ? 1 : 0;
      const d = (b[13] && b[13].pressed) || (ax[1] !== undefined && ax[1] > 0.45) ? 1 : 0;
      return { l, r, u, d, mask: l | (r << 1) | (u << 2) | (d << 3) };
    }

    function mergePadToInp(pad, slot, dst) {
      if (!pad || kcListening) return;
      const st = PAD_PREV[slot] || PAD_PREV[0];
      const dir = readPadDir(pad);
      if (dir.l) dst.l = 1;
      if (dir.r) dst.r = 1;
      if (dir.u) dst.u = 1;
      if (dir.d) dst.d = 1;
      st.dir = dir.mask;

      const btns = pad.buttons || [];
      for (const act of Object.keys(PAD_MAP)) {
        const idx = PAD_MAP[act];
        const cur = !!(btns[idx] && btns[idx].pressed);
        const prv = !!st.btns[act];
        st.btns[act] = cur;
        if (act === 'SUP') {
          if (cur && !prv) dst.pr.SUP = 1;
        } else {
          if (cur) dst.h[act] = 1;
          if (cur && !prv) {
            dst.pr[act] = 1;
            dst.buf.push({ b: act, t: BUF_LIFE });
          }
        }
      }
    }

    let padLocHeldDir = 0;
    const padLocHeldBtn = {};
    function pollPadToLoc() {
      if (LOCAL_VS.active || NET.spectate || kcListening) return;
      const pads = getConnectedPads();
      if (!pads.length) return;
      const pad = pads[0];
      const st = PAD_PREV[2];
      const dir = readPadDir(pad);
      if (dir.mask !== 0 || padLocHeldDir !== 0) {
        LOC.l = dir.l; LOC.r = dir.r; LOC.u = dir.u; LOC.d = dir.d;
        padLocHeldDir = dir.mask;
      }
      st.dir = dir.mask;
      const btns = pad.buttons || [];
      for (const act of Object.keys(PAD_MAP)) {
        const idx = PAD_MAP[act];
        const cur = !!(btns[idx] && btns[idx].pressed);
        const prv = !!st.btns[act];
        st.btns[act] = cur;
        if (act === 'SUP') {
          if (cur && !prv) { LOC.pr.SUP = 1; LOC.tapBits = (LOC.tapBits | 0) | 1024; }
        } else {
          if (cur || padLocHeldBtn[act]) {
            LOC.h[act] = cur ? 1 : 0;
            padLocHeldBtn[act] = cur ? 1 : 0;
          }
          if (cur && !prv) pushBtn(act);
        }
      }
    }

    const RES_PAD_PREV = [{ l: 0, r: 0, u: 0, d: 0, go: 0 }, { l: 0, r: 0, u: 0, d: 0, go: 0 }];
    function handleLocalVsResultPads() {
      if (typeof STORY !== 'undefined' && STORY.active) {
        if (typeof pollStoryResultPad === 'function') pollStoryResultPad();
        return;
      }
      const pads = getConnectedPads();
      if (!pads.length) return;
      const useSwap = pads.length >= 2 && LOCAL_VS.swapPads;
      const p1 = useSwap ? pads[1] : pads[0];
      const p2 = useSwap ? pads[0] : pads[1];
      const list = LOCAL_VS.vsCpu ? [[p1, 0]] : [[p1, 0], [p2, 1]];
      for (const [pad, idx] of list) {
        if (!pad) continue;
        const dir = readPadDir(pad);
        const btns = pad.buttons || [];
        const pIdx = PAD_MAP.P;
        const goNow = !!((btns[pIdx] && btns[pIdx].pressed) || (btns[9] && btns[9].pressed));
        const prv = RES_PAD_PREV[idx];
        if (LOCAL_VS.resLockT <= 0) {
          if ((dir.l && !prv.l) || (dir.r && !prv.r)) {
            const delta = dir.r ? 1 : CHARS.length - 1;
            if (idx === 0) NET.myCid = (NET.myCid + delta) % CHARS.length;
            else { LOCAL_VS.c2Rand = 0; LOCAL_VS.c2 = (LOCAL_VS.c2 + delta) % CHARS.length; }
            syncLocal2PResUI(); se('chg');
          }
          if (LOCAL_VS.vsCpu && idx === 0 && ((dir.u && !prv.u) || (dir.d && !prv.d))) {
            const delta = dir.d ? 1 : CHARS.length - 1;
            LOCAL_VS.c2Rand = 0;
            LOCAL_VS.c2 = (LOCAL_VS.c2 + delta) % CHARS.length;
            syncLocal2PResUI(); se('chg');
          }
          if (goNow && !prv.go) {
            prv.l = dir.l; prv.r = dir.r; prv.u = dir.u; prv.d = dir.d; prv.go = goNow;
            startLocal2PRematch();
            return;
          }
        }
        prv.l = dir.l; prv.r = dir.r; prv.u = dir.u; prv.d = dir.d; prv.go = goNow;
      }
    }

    function syncRecButtons() {
      const bRec = $('bRecBtn');
      const info = $('tRecInfo');
      const bStart = $('tRecStart');
      const bPlay = $('tRecPlay');
      if (bRec) {
        bRec.classList.toggle('rec', TRN.recState === 1);
        bRec.classList.toggle('play', TRN.recState === 2);
        bRec.textContent = TRN.recState === 1 ? '■ 録画停止' : TRN.recState === 2 ? '⏹ 再生停止' : (TRN.recData.length > 0 ? '▶ 再生/●録画' : '● 録画');
      }
      if (bStart) bStart.textContent = TRN.recState === 1 ? '■ 録画を終了して再生' : '● 2P行動を録画(最大7秒)';
      if (bPlay) bPlay.classList.toggle('sel', TRN.recState === 2);
      if (info) {
        if (TRN.recState === 1) info.textContent = `録画中... (${TRN.recData.length} / 360F) ※2Pを操作してください`;
        else if (TRN.recData.length > 0) info.textContent = `録画データ：${TRN.recData.length}F 保存済み（${TRN.recState === 2 ? '再生中' : '待機中'}）`;
        else info.textContent = '録画データ：なし（ボタンを押して2Pを動かすと行動を記録できます）';
      }
    }

    function startRecording() {
      if (NET.active || LOCAL_VS.active || TUT.active) return;
      if (TRN.recState === 1) { stopRecordingAndPlay(); return; }
      TRN.recData = [];
      TRN.recState = 1;
      TRN.recIdx = 0;
      TRN.recWait = 0;
      $('trn').classList.remove('open');
      syncRecButtons();
      pop(E, '● REC開始 (2P操作)');
    }

    function stopRecordingAndPlay() {
      if (!TRN.recData.length) {
        TRN.recState = 0;
        syncRecButtons();
        return;
      }
      TRN.recState = 2;
      TRN.dummy = 5;
      TRN.recIdx = 0;
      TRN.recWait = 0;
      TRN.prev2Rec = 0;
      syncRecButtons();
      syncTrainingMenuBtns();
      pop(E, '▶ 録画再生');
    }

    $('gear').addEventListener('pointerdown', e => {
      e.stopPropagation();
      if (NET.active || LOCAL_VS.active || NET.spectate || TUT.active) {
        $('tb').classList.toggle('open');
      } else {
        $('tb').classList.remove('open');
        syncTrainingMenuBtns();
        $('trn').classList.toggle('open');
      }
    });
    $('bResetBtn').addEventListener('pointerdown', e => {
      e.stopPropagation();
      if (!NET.active && !LOCAL_VS.active) resetTrainingPos(0);
    });
    $('bRecBtn').addEventListener('pointerdown', e => {
      e.stopPropagation();
      if (NET.active || LOCAL_VS.active || TUT.active) return;
      if (TRN.recState === 0) {
        if (TRN.recData.length > 0) stopRecordingAndPlay();
        else startRecording();
      } else if (TRN.recState === 1) {
        stopRecordingAndPlay();
      } else {
        TRN.recState = 0;
        if (TRN.dummy === 5) TRN.dummy = 0;
        syncRecButtons();
        syncTrainingMenuBtns();
      }
    });
    $('bsup').addEventListener('pointerdown', e => {
      e.preventDefault();
      $('bsup').classList.add('on');
      LOC.pr.SUP = 1;
      LOC.tapBits = (LOC.tapBits | 0) | 1024;
    });
    const offSup = () => $('bsup').classList.remove('on');
    $('bsup').addEventListener('pointerup', offSup);
    $('bsup').addEventListener('pointercancel', offSup);

    let lastLoopT = performance.now(), loopAcc = 0;
    function loop(now) {
      const dt = Math.min(120, Math.max(0, now - lastLoopT));
      lastLoopT = now;
      loopAcc += dt;
      const stepMs = STEP_MS * (1 + (NET.active ? (NET.slow || 0) : 0));
      let steps = 0;
      while (loopAcc >= stepMs && steps < 5) {
        pollPadToLoc();
        update();
        if (SHK > 0) SHK = Math.max(0, SHK - 1);
        loopAcc -= stepMs;
        steps++;
      }
      draw();
      requestAnimationFrame(loop);
    }

    /* ======================= 8角形ゲート仮想スティック ======================= */
    const d = $('d'), k = $('k');
    let pid = null;
    const OCT_NOTCHES = [...document.querySelectorAll('#dOct .oct-notch')];
    const OCT_DIRS = ['r', 'dr', 'd', 'dl', 'l', 'ul', 'u', 'ur'];
    function setOctHighlight(dirKey) {
      for (const n of OCT_NOTCHES) n.classList.toggle('on', n.dataset.dir === dirKey);
    }
    function setStick(cx, cy) {
      const rect = d.getBoundingClientRect();
      const ox = rect.left + rect.width * 0.5;
      const oy = rect.top + rect.height * 0.5;
      const dx = cx - ox, dy = cy - oy;
      const dist = Math.hypot(dx, dy);
      const maxR = Math.max(20, rect.width * 0.34);
      if (dist < rect.width * 0.15) {
        k.style.setProperty('--sx', '0px');
        k.style.setProperty('--sy', '0px');
        LOC.l = LOC.r = LOC.u = LOC.d = 0;
        setOctHighlight('');
        return;
      }
      const ang = Math.atan2(dy, dx);
      const sectorMod = ((ang % (Math.PI / 4)) + (Math.PI / 4)) % (Math.PI / 4) - (Math.PI / 8);
      const gateR = maxR * Math.cos(Math.PI / 8) / Math.cos(sectorMod);
      const clamped = Math.min(dist, gateR);
      k.style.setProperty('--sx', (Math.cos(ang) * clamped).toFixed(1) + 'px');
      k.style.setProperty('--sy', (Math.sin(ang) * clamped).toFixed(1) + 'px');
      const deg = (ang * 180 / Math.PI + 360) % 360;
      let sec = 0;
      if (deg >= 325 || deg < 35) sec = 0;       // r (70°)
      else if (deg < 65) sec = 1;                // dr (30°)
      else if (deg < 115) sec = 2;               // d (50°)
      else if (deg < 145) sec = 3;               // dl (30°)
      else if (deg < 215) sec = 4;               // l (70°)
      else if (deg < 245) sec = 5;               // ul (30°)
      else if (deg < 295) sec = 6;               // u (50°)
      else sec = 7;                              // ur (30°)
      const dirKey = OCT_DIRS[sec];
      LOC.r = (sec === 0 || sec === 1 || sec === 7) ? 1 : 0;
      LOC.l = (sec === 3 || sec === 4 || sec === 5) ? 1 : 0;
      LOC.d = (sec === 1 || sec === 2 || sec === 3) ? 1 : 0;
      LOC.u = (sec === 5 || sec === 6 || sec === 7) ? 1 : 0;
      setOctHighlight(dirKey);
    }
    d.addEventListener('pointerdown', e => {
      if (typeof STORY !== 'undefined' && STORY.active && STORY.dlgOpen) return;
      if (ph === 2 && !NET.active) {
        if (typeof STORY !== 'undefined' && STORY.active) return;
        if (LOCAL_VS.active) { if (LOCAL_VS.resLockT <= 0) startLocal2PRematch(); return }
        rw = [0, 0]; P.g = 0; E.g = 0; P.boomLv = 0; E.boomLv = 0; round(); return
      }
      if (ph === 2 && NET.active) { requestNetRematch(); return }
      pid = e.pointerId; d.setPointerCapture(pid); setStick(e.clientX, e.clientY);
    });
    d.addEventListener('pointermove', e => { if (e.pointerId === pid) setStick(e.clientX, e.clientY) });
    const endStick = e => {
      if (e.pointerId === pid) {
        pid = null;
        k.style.setProperty('--sx', '0px');
        k.style.setProperty('--sy', '0px');
        LOC.l = LOC.r = LOC.u = LOC.d = 0;
        setOctHighlight('');
      }
    };
    d.addEventListener('pointerup', endStick); d.addEventListener('pointercancel', endStick);
    C.addEventListener('pointerdown', () => {
      if (typeof STORY !== 'undefined' && STORY.active) return;
      if (ph === 2 && !NET.active) {
        if (LOCAL_VS.active) { if (LOCAL_VS.resLockT <= 0) startLocal2PRematch(); }
        else { rw = [0, 0]; P.g = 0; E.g = 0; P.boomLv = 0; E.boomLv = 0; round() }
      }
      else if (ph === 2 && NET.active) { requestNetRematch() }
    });

    function pushBtn(k) {
      LOC.pr[k] = 1; LOC.buf.push({ b: k, t: BUF_LIFE });
      const bi = BTN_KEYS.indexOf(k); if (bi >= 0) LOC.tapBits = (LOC.tapBits | 0) | (1 << (4 + bi));
    }
    function pushBtn2(k) {
      LOC2.pr[k] = 1; LOC2.buf.push({ b: k, t: BUF_LIFE });
    }
    function bind(id, fn) {
      const el = $(id);
      el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); el.classList.add('on'); fn(1) });
      const off = () => { el.classList.remove('on'); fn(0) };
      el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off);
    }
    for (const [id, k] of [['bp', 'P'], ['bk', 'K'], ['bs', 'S'], ['bt', 'T'], ['be', 'X'], ['bsys', 'SYS']]) {
      bind(id, v => { LOC.h[k] = v; if (v) pushBtn(k) });
    }
    const km1 = { KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd' };
    const kmArrow = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' };
    const kb2 = { KeyZ: 'P', KeyX: 'K', KeyC: 'S', KeyV: 'T', KeyB: 'X', KeyN: 'SYS', KeyM: 'SUP' };
    const DEFAULT_KEY_MAP = { P: 'KeyJ', K: 'KeyK', S: 'KeyL', T: 'KeyU', X: 'KeyI', SYS: 'KeyO', SUP: 'KeyH' };
    let KEY_MAP = Object.assign({}, DEFAULT_KEY_MAP);
    try {
      const sk = JSON.parse(localStorage.getItem('fgt2d_key_cfg') || 'null');
      if (sk && typeof sk === 'object') Object.assign(KEY_MAP, sk);
    } catch (e) { }
    let kb = {};
    function rebuildKb() {
      kb = { KeyR: 'RESET' };
      for (const act of Object.keys(KEY_MAP)) {
        if (KEY_MAP[act]) kb[KEY_MAP[act]] = act;
      }
    }
    rebuildKb();
    addEventListener('keydown', e => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.repeat) return;
      if (typeof STORY !== 'undefined' && STORY.active && STORY.dlgOpen) {
        if (e.code === 'Enter' || e.code === 'Space' || kb[e.code] === 'P') {
          e.preventDefault();
          if (typeof advanceStoryDlg === 'function') advanceStoryDlg();
        } else if (e.code === 'Escape') {
          e.preventDefault();
          if (typeof finishStoryDlg === 'function') finishStoryDlg();
        }
        return;
      }
      if (kmArrow[e.code] && (LOCAL_VS.active || ARCADE_MODE)) e.preventDefault();
      if (LOCAL_VS.active && ph === 2) {
        if (LOCAL_VS.resLockT > 0) return;
        if (typeof STORY !== 'undefined' && STORY.active) {
          if (e.code === 'Enter' || kb[e.code] === 'P') {
            if (typeof onStoryPrimaryAction === 'function') onStoryPrimaryAction();
          }
          return;
        }
        if (e.code === 'KeyA' || e.code === 'KeyD') {
          NET.myCid = (NET.myCid + (e.code === 'KeyD' ? 1 : CHARS.length - 1)) % CHARS.length;
          syncLocal2PResUI(); se('chg'); return;
        }
        if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
          if (LOCAL_VS.vsCpu) {
            NET.myCid = (NET.myCid + (e.code === 'ArrowRight' ? 1 : CHARS.length - 1)) % CHARS.length;
          } else {
            LOCAL_VS.c2Rand = 0;
            LOCAL_VS.c2 = (LOCAL_VS.c2 + (e.code === 'ArrowRight' ? 1 : CHARS.length - 1)) % CHARS.length;
          }
          syncLocal2PResUI(); se('chg'); return;
        }
        if (LOCAL_VS.vsCpu && (e.code === 'KeyW' || e.code === 'KeyS' || e.code === 'ArrowUp' || e.code === 'ArrowDown')) {
          LOCAL_VS.c2Rand = 0;
          LOCAL_VS.c2 = (LOCAL_VS.c2 + ((e.code === 'KeyS' || e.code === 'ArrowDown') ? 1 : CHARS.length - 1)) % CHARS.length;
          syncLocal2PResUI(); se('chg'); return;
        }
        if (e.code === 'Enter' || kb[e.code] === 'P' || (!LOCAL_VS.vsCpu && kb2[e.code] === 'P')) {
          startLocal2PRematch(); return;
        }
        return;
      }
      if (LOCAL_VS.active) {
        if (LOCAL_VS.vsCpu) {
          if (km1[e.code]) LOC[km1[e.code]] = 1;
          if (kmArrow[e.code]) LOC[kmArrow[e.code]] = 1;
          if (kb[e.code] && kb[e.code] !== 'RESET') { LOC.h[kb[e.code]] = 1; pushBtn(kb[e.code]) }
        } else {
          if (km1[e.code]) LOC[km1[e.code]] = 1;
          if (kmArrow[e.code]) LOC2[kmArrow[e.code]] = 1;
          if (kb[e.code] && kb[e.code] !== 'RESET') { LOC.h[kb[e.code]] = 1; pushBtn(kb[e.code]) }
          if (kb2[e.code]) { LOC2.h[kb2[e.code]] = 1; pushBtn2(kb2[e.code]) }
        }
        return;
      }
      if (km1[e.code]) LOC[km1[e.code]] = 1;
      if (kmArrow[e.code]) LOC[kmArrow[e.code]] = 1;
      if (kb[e.code] === 'RESET') { if (!NET.active && !LOCAL_VS.active) resetTrainingPos(0); return }
      if (kb[e.code]) { LOC.h[kb[e.code]] = 1; pushBtn(kb[e.code]) }
    });
    addEventListener('keyup', e => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (km1[e.code]) LOC[km1[e.code]] = 0;
      if (kmArrow[e.code]) { LOC[kmArrow[e.code]] = 0; LOC2[kmArrow[e.code]] = 0; }
      if (kb[e.code] && kb[e.code] !== 'RESET') LOC.h[kb[e.code]] = 0;
      if (kb2[e.code]) LOC2.h[kb2[e.code]] = 0;
    });

    function toggleHitbox() {
      HB_VIS = !HB_VIS;
      $('bhb').textContent = '判定:' + (HB_VIS ? 'ON' : 'OFF');
      $('tVisHb').textContent = '判定表示:' + (HB_VIS ? 'ON' : 'OFF');
      $('tVisHb').classList.toggle('sel', !!HB_VIS);
    }
    function toggleFrameMeter() {
      FM_VIS = !FM_VIS;
      $('bfm').textContent = 'Fメーター:' + (FM_VIS ? 'ON' : 'OFF');
      $('tVisFm').textContent = 'Fメーター:' + (FM_VIS ? 'ON' : 'OFF');
      $('tVisFm').classList.toggle('sel', !!FM_VIS);
    }
    function toggleSound() {
      SND = !SND;
      if (!SND) stopAllVoices();
      $('bsnd').textContent = '音:' + (SND ? 'ON' : 'OFF');
      $('tVisSnd').textContent = '音:' + (SND ? 'ON' : 'OFF');
      $('tVisSnd').classList.toggle('sel', !!SND);
    }
    function syncVoiceBtns() {
      const lbl = 'ボイス:' + (VOICE_CONFIG.enabled ? 'ON' : 'OFF');
      if ($('bvoice')) $('bvoice').textContent = lbl;
      if ($('tVisVoice')) {
        $('tVisVoice').textContent = lbl;
        $('tVisVoice').classList.toggle('sel', !!VOICE_CONFIG.enabled);
      }
    }
    function cycleVoiceMode() {
      VOICE_CONFIG.enabled = !VOICE_CONFIG.enabled;
      try { localStorage.setItem('fgt2d_voice_on', VOICE_CONFIG.enabled ? '1' : '0'); } catch (e) { }
      if (!VOICE_CONFIG.enabled) stopAllVoices();
      syncVoiceBtns();
    }

    $('bhb').addEventListener('pointerdown', toggleHitbox);
    $('bfm').addEventListener('pointerdown', toggleFrameMeter);
    $('bsnd').addEventListener('pointerdown', toggleSound);
    if ($('bvoice')) $('bvoice').addEventListener('pointerdown', cycleVoiceMode);
    syncVoiceBtns();

    function syncTrainingMenuBtns() {
      document.querySelectorAll('#tC1Row .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.c1) === cSel[0]));
      document.querySelectorAll('#tC2Row .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.c2) === cSel[1]));
      if (typeof syncAllNeoQuickBars === 'function') syncAllNeoQuickBars();
      document.querySelectorAll('#tPosRow .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.pos) === TRN.pos));
      document.querySelectorAll('#tDummyRow .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.dum) === TRN.dummy));
      document.querySelectorAll('#tGuardRow .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.grd) === TRN.guard));
      document.querySelectorAll('#tRevRow .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.rev) === TRN.rev));
      document.querySelectorAll('#tTechRow .obtn[data-tch]').forEach(b => b.classList.toggle('sel', Number(b.dataset.tch) === TRN.tech));
      document.querySelectorAll('#tGaugeRow .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.gg) === TRN.gaugeMode));

      $('tCntBtn').textContent = '強制パニッシュ:' + (TRN.counter ? 'ON' : 'OFF');
      $('tCntBtn').classList.toggle('sel', !!TRN.counter);
      $('tAutoHp').textContent = '体力自動回復:' + (TRN.autoHp ? 'ON' : 'OFF');
      $('tAutoHp').classList.toggle('sel', !!TRN.autoHp);
      $('tInfStock').textContent = '特殊弾ストックMAX:' + (TRN.infStock ? 'ON' : 'OFF');
      $('tInfStock').classList.toggle('sel', !!TRN.infStock);
      $('tRecLoop').textContent = 'ループ再生:' + (TRN.recLoop ? 'ON' : 'OFF');
      $('tRecLoop').classList.toggle('sel', !!TRN.recLoop);
      $('tCtrlSide').textContent = '操作対象:' + (TRN.ctrl2P ? '2P' : '1P');
      $('tCtrlSide').classList.toggle('sel', !!TRN.ctrl2P);
      $('tVisHb').textContent = '判定表示:' + (HB_VIS ? 'ON' : 'OFF');
      $('tVisHb').classList.toggle('sel', !!HB_VIS);
      $('tVisFm').textContent = 'Fメーター:' + (FM_VIS ? 'ON' : 'OFF');
      $('tVisFm').classList.toggle('sel', !!FM_VIS);
      $('tVisKey').textContent = 'キー履歴:' + (TRN.keyLog ? 'ON' : 'OFF');
      $('tVisKey').classList.toggle('sel', !!TRN.keyLog);
      $('tVisInfo').textContent = '詳細数値:' + (TRN.infoHud ? 'ON' : 'OFF');
      $('tVisInfo').classList.toggle('sel', !!TRN.infoHud);
      $('tVisSnd').textContent = '音:' + (SND ? 'ON' : 'OFF');
      $('tVisSnd').classList.toggle('sel', !!SND);
      syncVoiceBtns();
      syncRecButtons();
    }

    $('trnc').addEventListener('pointerdown', () => $('trn').classList.remove('open'));
    $('tDoReset').addEventListener('pointerdown', () => { resetTrainingPos(0); $('trn').classList.remove('open') });
    $('tOpenMove').addEventListener('pointerdown', () => { $('trn').classList.remove('open'); renderMoveList(); $('ml').classList.add('open') });
    $('tOpenOnline').addEventListener('pointerdown', () => { $('trn').classList.remove('open'); openOnlineModal() });
    if ($('tOpenVs1')) $('tOpenVs1').addEventListener('pointerdown', () => { $('trn').classList.remove('open'); openVs1Modal() });
    if ($('tOpenStory')) $('tOpenStory').addEventListener('pointerdown', () => { $('trn').classList.remove('open'); openStoryModal() });

    document.querySelectorAll('#tC1Row .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => {
        cSel[0] = Number(btn.dataset.c1);
        NET.myCid = cSel[0];
        document.querySelectorAll('#oCharRow .obtn').forEach(b => b.classList.toggle('sel', Number(b.dataset.cid) === NET.myCid));
        syncTrainingMenuBtns();
        setChars(); resetTrainingPos(1);
        if (NET.ws && NET.ws.readyState === 1) {
          if (NET.inRankQueue) NET.ws.send(JSON.stringify({ t: 'rank_queue_update', name: NET.myName, cid: NET.myCid }));
          sendPresenceUpdate();
        }
        renderQueueBar();
        if (cSel[0] === NEO_CID && typeof openNeoModal === 'function') openNeoModal(1);
      });
    });
    document.querySelectorAll('#tC2Row .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => {
        cSel[1] = Number(btn.dataset.c2);
        syncTrainingMenuBtns();
        setChars(); resetTrainingPos(1);
        if (cSel[1] === NEO_CID && typeof openNeoModal === 'function') openNeoModal(2);
      });
    });
    document.querySelectorAll('#tPosRow .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => { TRN.pos = Number(btn.dataset.pos); syncTrainingMenuBtns(); resetTrainingPos(1) });
    });
    document.querySelectorAll('#tDummyRow .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => {
        TRN.dummy = Number(btn.dataset.dum);
        if (TRN.dummy === 5 && TRN.recData.length > 0) {
          TRN.recState = 2; TRN.recIdx = 0; TRN.recWait = 0; TRN.prev2Rec = 0;
        } else if (TRN.dummy !== 5 && TRN.recState === 2) {
          TRN.recState = 0;
        }
        syncTrainingMenuBtns();
      });
    });
    document.querySelectorAll('#tGuardRow .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => { TRN.guard = Number(btn.dataset.grd); TRN.guardHitCnt = 0; syncTrainingMenuBtns() });
    });
    document.querySelectorAll('#tRevRow .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => { TRN.rev = Number(btn.dataset.rev); syncTrainingMenuBtns() });
    });
    document.querySelectorAll('#tTechRow .obtn[data-tch]').forEach(btn => {
      btn.addEventListener('pointerdown', () => { TRN.tech = Number(btn.dataset.tch); syncTrainingMenuBtns() });
    });
    $('tCntBtn').addEventListener('pointerdown', () => { TRN.counter = TRN.counter ? 0 : 1; syncTrainingMenuBtns() });
    $('tRecStart').addEventListener('pointerdown', startRecording);
    $('tRecPlay').addEventListener('pointerdown', () => { if (TRN.recData.length > 0) { stopRecordingAndPlay(); $('trn').classList.remove('open') } });
    $('tRecLoop').addEventListener('pointerdown', () => { TRN.recLoop = TRN.recLoop ? 0 : 1; syncTrainingMenuBtns() });
    $('tCtrlSide').addEventListener('pointerdown', () => { TRN.ctrl2P = TRN.ctrl2P ? 0 : 1; if (TRN.ctrl2P && TRN.recState === 2) TRN.recState = 0; syncTrainingMenuBtns() });
    $('tAutoHp').addEventListener('pointerdown', () => { TRN.autoHp = TRN.autoHp ? 0 : 1; syncTrainingMenuBtns() });
    $('tInfStock').addEventListener('pointerdown', () => {
      TRN.infStock = TRN.infStock ? 0 : 1;
      if (TRN.infStock) { if (fighterUsesBoomStock(P)) P.stock = 4; if (fighterUsesBoomStock(E)) E.stock = 4 }
      syncTrainingMenuBtns();
    });
    $('tResetMaxDmg').addEventListener('pointerdown', () => { TRN.maxComboDmg = 0; TRN.lastDmg = 0; TRN.lastScale = 100; pop(P, '記録リセット') });
    document.querySelectorAll('#tGaugeRow .obtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => { TRN.gaugeMode = Number(btn.dataset.gg); if (TRN.gaugeMode >= 1) { P.g = 4; E.g = 4 } syncTrainingMenuBtns() });
    });
    $('tVisHb').addEventListener('pointerdown', toggleHitbox);
    $('tVisFm').addEventListener('pointerdown', toggleFrameMeter);
    $('tVisKey').addEventListener('pointerdown', () => { TRN.keyLog = TRN.keyLog ? 0 : 1; syncTrainingMenuBtns() });
    $('tVisInfo').addEventListener('pointerdown', () => { TRN.infoHud = TRN.infoHud ? 0 : 1; syncTrainingMenuBtns() });
    $('tVisSnd').addEventListener('pointerdown', toggleSound);
    if ($('tVisVoice')) $('tVisVoice').addEventListener('pointerdown', cycleVoiceMode);

    function renderMoveList() {
      const viewFighter = (!NET.active && !LOCAL_VS.active && TRN.ctrl2P) ? E : P;
      const cid = viewFighter ? viewFighter.cid : cSel[0];
      const c = CHARS[cid] || CHARS[0];
      if (cid === NEO_CID) {
        const side = (viewFighter === E) ? 2 : 1;
        const ncfg = (viewFighter && viewFighter.neoCfg) || getNeoSlotCfg(side);
        const prof = (viewFighter && viewFighter.neoProf) || buildNeoProfile(ncfg);
        const M = prof.M;
        const bChar = CHARS[prof.cfg.body];
        const slotRow = (sk, label) => {
          const sc = CHARS[prof.cfg[sk]];
          const exKey = sk === 'NS' ? 'XN' : sk === 'FS' ? 'XF' : sk === 'DS' ? 'XD' : 'XB';
          const chTo = prof.chMap[sk];
          const extras = [];
          if (chTo && M[chTo]) extras.push(`30F最大タメ: <b>${M[chTo].n}</b>`);
          if (sk === 'NS' && M.NSP && M.NSK) extras.push(`派生 P: <b>${M.NSP.n}</b> / K: <b>${M.NSK.n}</b> / SP: ブレーキ`);
          if (sk === 'DS' && M.DSP) extras.push(`カウンター成立: <b>${M.DSP.n}</b>`);
          if (sk === 'BS' && M.XBSP && M.XBSK) extras.push(`EX派生 P: <b>${M.XBSP.n}</b> / K: <b>${M.XBSK.n}</b>`);
          return [
            `${label}（${sc.name}模倣）`,
            `<b>${M[sk].n}</b> ／ EX(1本): <b>${M[exKey].n}</b>${extras.length ? '<br><span style="font-size:11.5px;color:#9be7ff">└ 付随：' + extras.join(' ／ ') + '</span>' : ''}`
          ];
        };
        const rows = [
          ['現在のボディ（通常技・体力・移動）', `<b>${bChar.name}（${bChar.fullName}）</b> ベース ／ 最大体力 <b>${prof.maxHp}</b>（元の80%） ／ 歩き速度 <b>${prof.spd}</b>`],
          ['5P / 6P / 2P / 4P', `${M.NP.n}${prof.chMap.NP && M[prof.chMap.NP] ? `（30Fタメ: ${M[prof.chMap.NP].n}）` : ''} / ${M.FP.n} / ${M.DP.n} / ${M.BP.n}`],
          ['5K / 6K / 2K / 4K', `${M.NK.n} / ${M.FK.n} / ${M.DK.n} / ${M.BK.n}`],
          ['ジャンプ攻撃', `${M.JP.n} / ${M.JK.n}${M.JDK ? ` ／ 空中↓+K: <b>${M.JDK.n}</b>` : ''}（中段）`],
          slotRow('NS', '5SP / 5EX'),
          slotRow('FS', '6SP / 6EX'),
          slotRow('DS', '2SP / 2EX'),
          slotRow('BS', '4SP / 4EX'),
          ['模倣ペナルティ（通常時）', '他キャラから模倣した全ての攻撃・削り・回復量は通常時 <b>80%の威力</b> になる（※セツナのコマンド入力1.2倍補正は非搭載）'],
          ['ガードブレイク / 投げ', `6+S（0.25本）：<b>${M.GB.n}</b> ／ 投げ(P+K)：<b>${M.T.n}</b> ／ 無敵切り返し：ガード・起き上がり中 4+S（1本）`],
          ['★固定超必殺技（4ゲージ全消費）', '<b>『完全進化』</b>（EX+SP / EX+S / 超必殺ボタン）：<b>12秒間（720F）覚醒！</b><br>① <b>6技目強制ダウン無効</b>（地上コンボが6技目以降も途切れず継続！）<br>② <b>コンボ最低補正 1%</b>（6技目以降もダメージ0にならず1%保証）<br>③ <b>模倣80%ペナルティ完全解除（100%復元）＋ ダメージ1.2倍</b>（実質1.5倍の超火力爆発！）']
        ];
        $('mlt').textContent = `技表：${c.fullName}（${c.name} / カスタム構成）`;
        $('mlb').innerHTML = `<div style="margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:rgba(0,229,255,0.08);border:1px solid rgba(0,229,255,0.35);border-radius:8px;padding:7px 10px"><span style="font-size:12px;color:#b8f4ff">🧬 ${formatNeoSummary(prof.cfg, false)}</span>${(!NET.active && !LOCAL_VS.active) ? `<button class="obtn sel" type="button" onclick="document.getElementById('ml').classList.remove('open');if(typeof openNeoModal==='function')openNeoModal(${side});">🧬 ボディ＆SP技を変更</button>` : ''}</div><table><tr><th>コマンド・枠</th><th>現在の模倣技・仕様</th></tr>${rows.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join('')}</table><div style="font-size:12px;color:#b8bfd8;line-height:1.6">・外見（スタイル・カラー・装備）は「🎨 見た目・カラー」から性能とは無関係に自由変更できます。</div>`;
        return;
      }
      const rows = [
        ['5P / 6P / 2P / 4P', `${c.M.NP.n} / ${c.M.FP.n} / ${c.M.DP.n} / ${c.M.BP.n}`],
        ['5K / 6K / 2K / 4K', `${c.M.NK.n} / ${c.M.FK.n} / ${c.M.DK.n} / ${c.M.BK.n}`],
        ['空中で P / K', `${c.M.JP.n} / ${c.M.JK.n}（中段・着地まで1回）`],
        ['5SP', c.chKey === 'NS' ? `${c.M.NS.n}（最大タメ30Fで「${c.M[c.chTo].n}」）` : `${c.M.NS.n}`],
        ['30Fタメ技', `${c.chKey === 'NP' ? '5P' : c.chKey === 'FS' ? '6SP' : '5SP'}長押し30F → 「${c.M[c.chTo].n}」`],
        ['6SP / 2SP / 4SP', `${c.M.FS.n} / ${c.M.DS.n} / ${c.M.BS.n}`],
        ['EX（1本消費）', `${c.M.XN.n} / ${c.M.XF.n} / ${c.M.XD.n} / ${c.M.XB.n}（SP+P/Kでも可）`],
        ['ガードブレイク', `6+S（0.25本・<b>P技からキャンセル可</b>）：${c.M.GB.n}（ガード時：60Fブレイク＋<b>相手ゲージ1本減少</b> / ヒット時：<b>1000ダメージ＆長ダウン</b> / <b>アーマー2発・相手のGBを耐えて反撃可</b>）`],
        ['無敵切り返し', `ガード硬直中／ダウン起き上がり時に 4+S（1本消費・完全無敵）`],
        ['投げ / 抜け', `投げ(またはP+K) / 掴まれた瞬間に投げ or P+K（パニッシュ時は投げ抜け不可）`],
        ['超必殺技（全消費）', `ゲージ満タン時に EX+SP / EX+S / 画面下ボタン（18秒CD）`]
      ];
      rows.push(['小技の連打キャンセル', `${c.M.DP.n}(2P)がヒット/ガードしたらP連打で連続発動`]);
      rows.push(['EXキャンセル', 'P技（5P/6P/2P/4P）がヒット/ガードした時にEXボタン']);
      for (const k of Object.keys(c.M)) if (c.M[k].rapidTo) rows.push([`${k} → ${c.M[k].rapidTo.join('/')}キャンセル`, `${c.M[k].n}がヒット/ガードしたら、すぐに ${c.M[k].rapidTo.join('/')} を入力するとキャンセルして出る`]);
      if (c.id === 0) { rows.push(['砲台特化＆高削り', '全ての弾がガード時に<b>ヒット時の50%の削りダメージ</b>を発生（地上弾350 / EX弾500 / メガ525 / エア350 / EXエア425 / 超必殺1500）。さらに<b>エナジーナックル／EX版もガード時に80%の削りダメージ</b>（800 / 1040）を発生（<b>削りK.O.あり</b>）']); rows.push(['対空壁吹き飛ばし', '6SP（ライジングアッパー）／EX版がヒットすると相手をロックして画面端の壁へ吹き飛ばし、自分は反対の画面端へ降り立って大幅な有利ダウン時間を確保']); }
      if (c.id === 1) rows.push(['特殊派生', '4SP(ダッシュスルー)中 P:中段・K:下段']);
      if (c.id === 2) { rows.push(['特殊弾ストック＆弾レベル', '5SPで弾ストック(最大4・全体26F)。<b>戻ってきたブーメランをキャッチするとストック+1回収</b>。通常ブーメランは初期<b>弾Lv0</b>、<b>EXブーメランは最低Lv1</b>、<b>タメブーメラン・カオス弾は最低Lv2</b>保証。<b>2SP(エナジーソウ)成功で弾+1＆弾Lv+1</b>、<b>2EX成功で弾MAX＆弾Lv+1</b>（上限Lv3／<b>ラウンド間引き継ぎあり</b>）。さらに<b>Lvが1上がるごとに歩き速度+1、被ダメージ軽減（Lv1:0.9倍 / Lv2:0.8倍 / Lv3:0.7倍）</b>']); rows.push(['EXエナジーソウ強化', '入力直後から前進し、発生20Fで掴む。<b>5F目〜攻撃発生前まで上半身に1発耐えるアーマー</b>（下段以外）を付与']); }
      if (c.id === 3) {
        rows.push(['特徴的な通常技', '5K：回転前進2連廻し蹴り（近距離ヒット時に2P等の小技で追撃可） / 6K：牽制性能高めの踏み込み蹴り / 4K：昇天脚(対空無敵あり) / 4P：剛烈双拳(発生遅め・高火力2連正拳突き・キャンセル可)']);
        rows.push(['旋風脚（4SP / 4EX）', '少し宙に浮きながら前進回転蹴り（下段すかし＆下半身弾無敵あり）。ヒット時はきりもみ回転で浮き、発生の早い技で追撃可能']);
        rows.push(['弾キャラとの違い', '焔波(5SP)は中距離で消える短射程。遠距離戦ではなく、高速歩き・空中機動・影歩・高火力コンボで近中距離を制圧する']);
        rows.push(['空中専用技', '空中SP(または↓↘→+P)：空裂波 / 空中EX：EX空裂波 / 空中↓+K：天墜脚(急降下)']);
        rows.push(['コマンド必殺技（威力1.2倍）', '↓↘→+P：焔波 / →↓↘+P：昇焔拳 / ↓↙←+K：旋風脚 / ↓↙←+P：影歩（EXボタンでEX強化版も可）']);
        rows.push(['超必殺コマンド（威力1.2倍）', 'ゲージ満タン時に「P・P・→・K」または「↓↘→↓↘→+P/K/SP」で滅殺・天衝（ガード不能コマ投げ）']);
        rows.push(['基礎体力', '9000（他キャラは10000）']);
      }
      if (c.id === 4) {
        rows.push(['疾風ダッシュ（5SP / 5EX）', 'トグル式高速ダッシュ（相手を押すことができ、<b>相手がジャンプすると下をくぐり抜けられる</b>／再度SPでブレーキ終了）。ダッシュ中 <b>P：高速ダイビングプレス（中段・近距離発動で相手の裏側へ回るめくり対応）</b> / <b>K：エア・ダイブグラブ（コマ投げ・専用演出付き）</b>。EX版はダッシュ中アーマー付き']);
        rows.push(['フリッカー＆タメ引き寄せ（6SP / 6EX）', '腕を伸ばさず拳先からの衝撃波エフェクトで超長リーチを表現。<b>6SPを30F最大タメで「マグネットフリッカー」</b>となり、ヒット／ガード時に大きく引っ張るモーション＆エネルギーラインで相手を引き寄せ（ヒット時+14F大幅有利／ガード時+4F有利）']);
        rows.push(['当て身（2SP / 2EX）', '打撃・飛び道具をカウンターで弾き返す（<b>通常3F〜 / EXは0Fから受付</b>／投げ・GBは貫通／空振り時は大きなよろめき後隙モーションあり）。成立時は専用演出＋切り返し級の広範囲衝撃波で吹き飛ばす']);
        rows.push(['ダブルニー（4SP / 4EX）', 'ベガ風の低く鋭い水平前傾・下段2段スイッチ膝蹴り（残像オーラ付き／同一技ID）。EX版はガード+2F有利＆2段目ヒットできりもみ浮き追撃可能']);
        rows.push(['超必殺（掴み属性）', '<b>テンペスト・ブレイク</b>：ガード不能の高速突進掴み超必殺技（エメラルド大竜巻＆音速分身乱舞・3800ダメージ）']);
        rows.push(['移動特性', '通常の歩き速度は特殊キャラより遅い（1.6）が、疾風ダッシュは肉弾キャラの歩きより速い（8.2 / EX 10.4）']);
      }
      if (c.id === 5) {
        rows.push(['聖書（左・高速）と聖斧（右・超リーチ＆重撃）', '<b>P技（5P/2P/6P）は左手の金属装丁の聖書</b>で素早く殴る近距離暴れ・コンボ始動（2Pは発生4F連打キャンセル対応）。<b>K技（5K/6K/2K/4K）と4Pは右手の巨大聖斧</b>を片手で振り回し、画面半分に届く圧倒的リーチと高火力を誇る']);
        rows.push(['断罪の片手薙ぎ＆30Fタメ（5SP / 5EX）', '巨大聖斧での超リーチ横薙ぎ（発生18F・アーマー1発付き）。<b>5SPを30F最大タメで「大審判・一閃」</b>に強化され、<b>ガードされても+4F有利＆削り360ダメージ</b>の強烈な重撃となる']);
        rows.push(['慈悲の鉄槌（6SP / 6EX）', '前方に跳躍しながら聖斧を脳天へ叩きつける<b>弾無敵付き・前進中段</b>。遠距離キャラの飛び道具を飛び越えつつしゃがみガードを粉砕する']);
        rows.push(['ヒーリング（2SP / 2EX）', 'その場で聖書を開き祈りを捧げて<b>体力を自己回復（通常250回復 ／ EX版は1000回復＋アーマー1発＋周囲衝撃波）</b>。相手を吹き飛ばしたダウン中に祈るのが基本戦術']);
        rows.push(['贖罪の斬り上げ（4SP / 4EX）', '聖斧を片手で天へ振り上げる<b>長リーチ対空無敵技</b>（EX版は完全無敵切り返し）']);
        rows.push(['超必殺（断頭台ロック）', '<b>ラスト・ジャッジメント</b>（3700ダメージ）：大聖堂のステンドグラス聖光とともに相手を黄金の断頭台（ギロチン）へ拘束して処刑刃を落とす大演出ロック技（相手体力25%以下で<b>† EXECUTION †</b>演出）']);
        rows.push(['基礎体力・移動特性', '基礎体力 <b>10500</b>（全キャラ最高クラス） ／ 歩き速度はやや遅め（2.4）の重量級パワーシスター']);
      }
      $('mlt').textContent = `技表：${c.name}（${c.role}）`;
      $('mlb').innerHTML = `<table><tr><th>コマンド</th><th>技名・効果</th></tr>${rows.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join('')}</table><div style="font-size:12px;color:#b8bfd8;line-height:1.6">・相手の背後へ飛んだ弾は「相手側（右）」へレバーを入れるとガード可能。削りダメージ付きの技で体力が0になると<b>削りK.O.</b>になります。<br>・コンボ補正（技数ごとに減少）：1技目100% → 2技目80% → 3技目60% → 4技目40% → 5技目20% → 6技目で強制ダウン（0%）。<br>・1Pキーボード：WASD移動, J=P, K=K, L=SP, U=投げ, I=EX, O=S, H=超必殺, R=リセット<br>・2Pキーボード(1台2P対戦時)：矢印移動, Z=P, X=K, C=SP, V=投げ, B=EX, N=S, M=超必殺</div>`;
    }
    $('bml').addEventListener('pointerdown', () => { renderMoveList(); $('ml').classList.add('open'); $('tb').classList.remove('open') });
    $('mlc').addEventListener('pointerdown', () => $('ml').classList.remove('open'));

    function openOnlineModal() {
      $('tb').classList.remove('open');
      $('trn').classList.remove('open');
      $('vs1').classList.remove('open');
      $('onl').classList.add('open');
      if (!NET.active) {
        updateModeUI();
      }
      renderMyCharRateUI();
      syncTransferCodeUI();
      fetchMyProfileSilently();
      refreshLocal2PStatus();
    }
    $('bonlBtn').addEventListener('pointerdown', e => { e.stopPropagation(); openOnlineModal() });
    $('bonlMenu').addEventListener('pointerdown', openOnlineModal);
    $('onlc').addEventListener('pointerdown', () => $('onl').classList.remove('open'));

