    // 外部WebSocketサーバー（Render等）のURLを固定したい場合はここに記述（例: 'wss://my-game.onrender.com'）
    // ★GitHub Pages から遊ぶ場合は、ここに Render の URL を書いておくと自動でそのサーバーに接続します。
    //   例: 'wss://your-app-name.onrender.com'   （空欄なら従来どおり。URLパラメータ ?ws=wss://... でも指定可能）
    const DEFAULT_NET_WS_URL = '';
    const QUICK_LOBBY_PEER_ID = 'fgt2d-quick-match-lobby-v1';

    const C = document.getElementById('c'), X = C.getContext('2d');
    let DPR = (() => { try { const v = Number(localStorage.getItem('fgt2d_dpr')); return (v === 1 || v === 2 || v === 3) ? v : 2; } catch { return 2; } })();
    function setGraphicsDPR(v) {
      DPR = (v === 1 || v === 2 || v === 3) ? v : 2;
      C.width = 640 * DPR; C.height = 360 * DPR;
      X.setTransform(DPR, 0, 0, DPR, 0, 0);
      try { localStorage.setItem('fgt2d_dpr', String(DPR)); } catch {}
    }
    setGraphicsDPR(DPR);
    const W = 640, G = 282, CW = 40;

    const STEP_MS = 1000 / 60;
    const SUP_CD_MAX = 1060;
    const GAME_VER = '7.0.0';         // 対戦相手とバージョンが違うと挙動がズレるため、接続時に照合する
    const CHORD_WIN = 4;              // 同時押し(P+K投げ / 超必殺)とみなす最大フレーム差
    const CHORD_EX_WIN = 1;           // EX同時押し(SP+P,K)の許容フレーム差（小技→SPキャンセルの誤爆防止）
    const BUF_LIFE = 12;              // 同時押し判定バッファの保持フレーム数
    // ★【調整】距離(px)：
    const SEP = {
      techEach: 58,        // 投げ抜け成功時：お互いが離れる距離（ずつ）
      revFoe: 130,         // 無敵切り返しがヒットした時：相手が飛ばされる距離
      revSelf: 55,         // 〃 自分が下がる距離
      throwLand: 140,      // 通常投げ：投げ終わりに相手が着地する位置（投げた側からの距離）※以前は105
      cmdThrowLand: 200    // コマンド投げ(サプレックス/ゲージ強奪など)：同上
    };
    // ★【調整】キャンセル：EXにキャンセルできる技のキー（P技のみ）。技のキーは「方向+ボタン」例: DP=しゃがみP, FP=前P, NP=P, BP=後ろP
    const EX_CANCEL_KEYS = new Set(['NP', 'NPM', 'FP', 'DP', 'BP']);
    const MAX_ROLLBACK_FRAMES = 16;   // 未確定フレームの上限（超えると相手待ちで停止）
    const NET_KEEP = 240;             // 確定済み入力の保持フレーム数（ズレ修復の再計算用）
    const CHK_INTERVAL = 20;          // 状態チェックサムを交換する間隔（フレーム＝約0.4秒）


    /* ╔══════════════════════════════════════════════════════════════════════════════════╗
       ║  ★★★ 調整ガイド：フレーム・距離・当たり判定をいじりたい時はここを見る ★★★         ║
       ╚══════════════════════════════════════════════════════════════════════════════════╝

       【検索キーワード → 場所】   Ctrl+F で「【調整】」を検索すると、いじれる場所を全部たどれます。
         ■ 技のフレーム/ダメージ/リーチ/有利不利   → 【調整】技データ表  (const CHARS)  ※凡例あり
         ■ 飛び道具の速度/ダメージ/大きさ           → 【調整】飛び道具  (const FBS)    ※凡例あり
         ■ 歩き速度                                  → CHARS 内 spd
         ■ 投げ抜け/切り返し/投げ後の距離            → 【調整】距離      (const SEP)
         ■ ジャンプ/バックステップ/ヒット後ののけぞり距離/ヒットストップ/コンボ補正/ダウン/投げ時間
                                                     → 【調整】TUNE      (const TUNE)
         ■ 当たり判定(攻撃/やられ/押し合い/投げ/ビーム) → 【調整】当たり判定 (const HB)
         ■ キャンセル(どの技からEX/必殺/連打に繋げるか) → 【調整】キャンセル (EX_CANCEL_KEYS, 各技の c / exC / rapid)
         ■ 空中ヒット(きりもみ追撃)/空中パニッシュの吹き飛び → 【調整】TUNE の spin* ／ 判定は HB の spin*
         ■ ゲージ(EX=1本, 切り返し=1本, GB=0.25本, 超必=4本満タン) → resolveInput 内の p.g と canSuper()
         ■ 体力(10000)/ラウンド時間/先取ラウンド数    → 【調整】ラウンド (const TUNE.round*)
         ■ 効果音（Web Audio ノイズ＋フィルタ合成）   → 【調整】効果音レシピ表 (const SE_RECIPES / SE_CONFIG)
         ■ キャラボイス（voice/ フォルダ再生枠組み）  → 【調整】キャラボイス設定 (const VOICE_FILES / VOICE_CONFIG)

       【フレームの基本ルール（60fpsではなく約51fps=19.6msで1フレーム進む）】
         発生 s : 技を出してから攻撃判定が出るまで           （小さいほど速い技）
         持続 a : 攻撃判定が残るフレーム数                    （大きいほど当てやすい）
         全体 t : 技を出し始めてから次の行動ができるまで       （小さいほど隙が小さい）
         → 硬直(後隙) = t - (s + a)
         ヒット時の有利フレーム ≒ v   （相手の硬直 = 攻撃側の残りフレーム + v ）  例: v:3 → ヒット時 +3F 有利
         ガード時の有利フレーム ≒ g   （相手の硬直 = 攻撃側の残りフレーム + g ）  例: g:-6 → ガードされると -6F 不利
         ※空中の相手に当てた時・kd(ダウン)付きの技は、v ではなくダウン状態になります。

       【距離の単位】 画面幅 W=640px, 床の高さ G=282, キャラの体の幅 CW=40px。
         リーチ r は「CW(40px) の何倍か」。 技の先端 = 自分の位置 + 向き × (CW + r × CW)
         例: r:1.0 → 40 + 40 = 80px 先まで届く / r:2.5 → 40 + 100 = 140px
    */

    /* ★【調整】距離：投げ抜け・切り返し・投げ後に「相手とどれだけ離れるか」(px)
         画面端で押し切れない分は、反対側のキャラが下がって距離を確保します。 */
    // (SEP は下の定義を参照)

    /* ★【調整】TUNE：動き・のけぞり・ヒットストップ・コンボ・ダウン・投げ時間などの数値。
         ここの数値を変えるだけで挙動が変わります。※オンライン対戦は両者が同じ版である必要があります。 */
    const TUNE = {
      /* --- 歩き・ジャンプ・バックステップ --- */
      walkBackRatio: .75,         // 後ろ歩きの速度倍率（各キャラの spd に掛ける。1で前進と同じ）
      walkGaugeEvery: 6,         // 前進を何フレーム続けるごとにゲージが貯まるか
      walkGaugeGain: .045,        // 上記で貯まるゲージ量（1.0 = ゲージ1本）
      jumpPreFrames: 7,          // ジャンプ入力から離陸までの溜めフレーム（この間は地上で無防備）
      jumpVy: -10.05,              // ジャンプの初速（軌道高さ・飛距離を維持したまま上昇・落下を約12%高速化）
      jumpGravity: .3945,          // 空中の重力（軌道高さ維持のため 1.12^2 倍）
      jumpAirSpeed: 2.20,         // 前/後ろジャンプの横移動速度（飛距離維持のため 1.12 倍）
      backstepDoubleTapWin: 12,   // 「後ろ2回押し」でバックステップが出る受付フレーム
      backstepFrames: 26,         // バックステップの全体フレーム
      backstepInv: 5,             // バックステップ開始から何フレーム無敵か
      backstepFastFrames: 5,      // 最初の何フレームが速い移動か
      backstepSpeedFast: 3.83,    // 〃 速い移動の速度(px/F)
      backstepSpeedSlow: 3.06,    // それ以降の速度(px/F)

      /* --- ヒット / ガードしたときの押し出し距離(px) --- */
      hitPush: 12,                // ヒットした時、相手が後ろへ押される距離
      hitPushFar: 50,             // 〃 技に pushFar:1 が付いている場合
      blockPushDef: 15,            // ガードされた時、防御側が押される距離
      blockPushAtk: 13,            // ガードされた時、攻撃側が下がる距離（技に noPush:1 があると下がらない）

      /* --- ヒットストップ / ガードストップ(当たった・ガードした瞬間の一瞬の停止)と画面揺れ --- */
      hitstopLight: 9,            // 軽い攻撃のヒットストップ(フレーム)
      hitstopHeavy: 16,           // 重い攻撃（ダメージが heavyDmg 以上 or ダウン技）
      blockstopLight: 7,          // 軽い攻撃をガードした時のガードストップ(フレーム)
      blockstopHeavy: 12,         // 重い攻撃（ダメージが heavyDmg 以上 or ダウン技 or ビーム）をガードした時のガードストップ
      heavyDmg: 1000,             // 「重い攻撃」とみなすダメージ
      shakeHeavy: 4,              // 重い攻撃の画面揺れの強さ
      gbHitstop: 19,              // ガードブレイク成立時のヒットストップ
      gbShake: 10,                // ガードブレイク時の画面揺れ
      gbPush: 14,                 // ガードブレイク時に相手が押される距離(px)
      gbArmorHits: 2,             // ガードブレイクのスーパーアーマー回数（2発まで耐える・ダメージはそのまま入る）
      gbArmorStart: 3,            // GB発動の何F目からアーマーが有効になるか
      cmdDmgMul: 1.2,             // コマンド必殺技の威力倍率（簡易SPの1.2倍）
      diveVx: 6.2, diveVy: 7.4,   // 急降下キック（天墜脚）の速度

      /* --- カウンター(相手の攻撃の出掛かり/持続中に当てる) --- */
      counterDmgMul: 1.2,         // カウンターのダメージ倍率
      counterStunBonus: 2,        // カウンター時に追加されるヒット硬直(フレーム)

      /* --- コンボ補正：1発目, 2発目, … のダメージ倍率。最後の要素の位置で「強制ダウン」します --- */
      comboScale: [1, .8, .6, .4, .2, 0],   // 6段目(=配列の最後)でダメージ0＆強制ダウン
      superMinScale: .5,          // 超必殺技/ビームのコンボ補正の下限（ここより低くならない）

      /* --- ダウン(吹き飛び) --- */
      kdPush: 2,                // ダウンさせた時の相手の横方向の初速
      kdPushFar: 4.4,             // 〃 pushFar:1 の技の場合
      kdLaunchGround: -7.0,       // 地上の相手をダウンさせる時の浮き上がり(マイナス=上)
      kdLaunchAir: -4,          // 空中の相手をダウンさせる時の浮き上がり
      kdLaunchDefault: -4.4,      // startDown() に指定が無い時の浮き上がり
      kdDefaultFrames: 53,        // kd が未指定のダウン技の基準値
      kdScale: .65,               // ダウン時間 = kd × この値 （技データの kd を大きくするとダウンが長くなる）
      kdMinFrames: 33,            // ダウン時間の最低フレーム
      revCutFrames: 24,           // 無敵切り返しが発動した時の暗転(ゲームが止まる)フレーム数（0で暗転なし）
      superCutFrames: 64,         // ★SA3発動時のカットイン暗転フレーム数（技名テキスト廃止・キレ重視の約1.07秒）
      revDimAlpha: .62,           // 暗転の濃さ（0〜1。1で真っ暗）
      inputBufferFrames: 7,       // ★先行入力：技の後隙/硬直/ガード硬直の最後の何フレーム前から押したボタンを保持するか（0で無効）
      wakeupBufferFrames: 7,      // 起き上がり何フレーム前からのボタン入力を先行入力として保持するか
      getupMin: 8, getupMax: 15,  // 起き上がりモーション(＝やられ判定が起き上がる)のフレーム範囲
      getupRatio: .36,            // 起き上がりフレーム = ダウン時間 × この値 （上の範囲に収める）
      gaugePerDamage: 3400,       // 「やられゲージ」：ダメージ÷この値 ゲージが貯まる（小さいほど貯まりやすい）

      /* --- 空中ヒット：きりもみ回転して「追撃(ジャグル)可能」になる状態 ---
           空中の相手に技が当たると、ダウンせずにきりもみ回転しながら打ち上がり、落下中も攻撃が当たります。
           着地するとダウンします。コンボ補正(comboScale)が最後の段に達した場合も強制的にダウンします。 */
      spinLaunchVy: -2.0,         // 【通常ヒット】打ち上げの初速（マイナス=上。小さいほど浮かない＝追撃しにくい。以前は-7.0）
      // 横への吹き飛び(px/F)。飛距離 ≒ この値 × 滞空フレーム(約60F)。実測: 0.7 → 約36px / 1.3 → 約68px
      spinPushVx: .7,             // 通常ヒット（以前は1.8で約94px飛んでいた）
      spinPushVxFar: 1.3,         // 技に pushFar:1 がある場合（以前は3.4で約177px）
      spinGravity: .30,           // きりもみ中の重力（小さいほどゆっくり落ちる＝追撃猶予が長い）
      spinRotSpeed: .42,          // 回転の速さ（ラジアン/フレーム。見た目のみ）
      spinJuggleVy: -1.8,         // 【通常ヒット】追撃が当たった時の再打ち上げ初速（以前は-5.6）
      spinJuggleDecay: .85,       // 追撃を重ねるごとに再打ち上げが弱まる倍率（1に近いほど長く追撃できる）
      spinMaxJuggle: 1,           // 【通常ヒット】追撃できる回数（超えると強制ダウン。以前は3）
      spinLandVxMul: .4,          // 着地してダウンに移る時、横速度に掛ける倍率
      spinLandBounce: -2.4,       // 着地時のバウンド（マイナス=上）
      /* --- 空中パニッシュ（相手が技の後隙中に空中で当てた時）：大きく吹き飛ばす --- */
      spinPunishVy: -9.0,         // 打ち上げ初速（通常の spinLaunchVy より大きい）
      spinPunishVx: 3.0,          // 横への吹き飛び(px/F)。実測 3.0 → 約190px（以前は5.2で約333px）
      spinPunishHitstop: 16,      // ヒットストップ
      spinPunishShake: 10,        // 画面揺れ
      spinPunishJuggleVy: -5.6,   // パニッシュ後の追撃が当たった時の再打ち上げ初速
      spinPunishMaxJuggle: 3,     // パニッシュ後に追撃できる回数

      /* --- 投げ --- */
      throwWindow: 10,            // 通常投げが入ってから「投げ抜け」できる猶予フレーム
      throwPull: 32,              // 投げが入った瞬間に相手を引き寄せる距離(px)
      throwAnimSlam: 40,          // 通常投げの演出フレーム（＝投げ終わるまで）
      throwAnimSuplex: 55,        // サプレックス系
      throwAnimDrain: 60,         // ゲージ強奪系
      throwAnimShun: 180,          // 滅殺・天衝（瞬獄殺オマージュ：約3秒＝180F）
      throwAnimWallAa: 46,        // 弾キャラ対空ヒット時のズーム＋吹き飛ばし＋壁激突演出
      throwAnimDiveGrab: 44,      // 疾風キャラK派生（エア・ダイブグラブ）専用叩きつけ演出
      throwAnimTempest: 180,       // 疾風キャラSA3（フリッカー首締め引きずり回し＆投げ：約3秒＝180F）
      throwAnimBreaker: 180,       // 肉弾キャラSA3（吹き飛ばし→キョロキョロ→背後顔面殴り壁激突→スープレックス大爆発：約3秒＝180F）
      throwAnimGuillotine: 180,    // 聖斧キャラSA3（聖書タコ殴り→謎ギロチン拘束もがき→断罪・首チョンパ：約3秒＝180F）
      throwTechStun: 30,          // 投げ抜け成功後、両者の硬直フレーム
      throwHitstop: 12, throwShake: 10,   // 投げ決着時のヒットストップ / 画面揺れ

      /* --- 打ち上げ技(up:1 のサマーソルト等)の動き --- */
      upVy: -19.2,                // 打ち上げの初速
      upGravityRise: 1.15,        // 上昇中の重力
      upGravityFall: 1.45,        // 下降中の重力
      upDrift: 5.2,               // 上昇中の前進速度(px/F)

      /* --- ホップ技(hop:1 のエア・シューター等)の動き --- */
      hopStartY: -36, hopVy: -6.8, hopGravity: .34,

      /* --- 飛び道具の共通設定 --- */
      fbSpawnX: 45,               // 飛び道具が出る位置（自分の前方 px）
      fbSpawnY: 45,               // 〃 高さ（地面から px）
      fbSpawnYAirType: 42,        // 〃 斜め下に飛ぶ弾(vy指定あり)の高さ
      beamLife: 20,               // ビーム(超必殺)が残るフレーム
      beamTop: 68, beamBottom: 32,// ビームの当たり判定の上下（地面からの高さ px）
      beamStartOffset: 20,        // ビームが自分の前から何px先で始まるか
      fbClashPad: 8,              // 飛び道具同士の相殺判定の余白(px)
      boomMaxLifeDefault: 74,     // ブーメランが戻り始めるまでのフレーム（FBS側の maxLife が優先）
      boomRetSpeedDefault: 4.4,   // 戻りの速度（FBS側の retSpd が優先）
      boomCatchDist: 26,          // 戻ってきたブーメランが消える、持ち主との距離(px)
      boomHitLock: 14,            // ブーメラン/ビームが同じ相手に連続ヒットするまでの間隔(F)
      boomMaxHits: 2,             // ブーメランが消えるまでの最大ヒット数

      /* --- カオス・ジェネレーター --- */
      chaosCount: 5,              // 出る弾の数
      chaosInterval: 45,          // 弾が出る間隔(フレーム)
      chaosWait: 28,              // 弾が出現してから相手へ飛び始めるまで

      /* --- ラウンド・体力 --- */
      roundFrames: 3600,          // 1ラウンドの長さ（フレーム。約51fpsなので3600≒70秒）
      roundsToWin: 2,             // 先取ラウンド数
      roundEndPause: 150          // 決着後、次ラウンド(or 再戦待ち)に入るまでの演出フレーム
    };

    /* ★【調整】当たり判定 HB：すべて px。座標の基準は「キャラの足元 (p.x, G+p.y)」。 y は上向きがマイナス。
         ・攻撃判定（赤）  : 技のリーチ r (技データ) と、手足の位置(ポーズ)で位置が決まり、ここの数値で「縦の太さ」が決まる
         ・やられ判定（緑）: 頭・胴・腕・脚それぞれの大きさ
         ・押し合い判定    : キャラ同士が重ならないようにする箱
         画面の「判定:ON」ボタンで、実際の判定の箱が表示されるので見ながら調整できます。 */
    const HB = {
      /* ---- やられ判定（立ち・技中） ---- */
      headW: 11, headH: 11,         // 頭（中心から左右 headW / 上下 headH）
      torso: 10,                    // 胴体の太さ（肩〜腰の線に足す幅）
      armF: 6, armB: 5,             // 前腕/後ろ腕の太さ
      legF: 7, legB: 6,             // 前脚/後ろ脚の太さ
      /* ---- やられ判定（特殊姿勢） ---- */
      windupHalfW: 6, windupTop: 26,           // エナジーナックル発生前の低姿勢（lowWindup）
      slideFront: 75, slideBack: 0, slideTop: 75, // スライディング中（lowSlide）：前/後ろの長さ・高さ
      /* ---- やられ判定（ダウン中・起き上がり） ---- */
      downHeadX: 48, downHeadHalfW: 10, downHeadTop: 20, downHeadBottom: 3,    // 倒れている時の頭
      downBodyBack: 36, downBodyFront: 26, downBodyTop: 16, downBodyBottom: 2, // 倒れている時の体
      getupHalfW: 22, getupHFrom: 24, getupHTo: 78, getupBottom: 2,             // 起き上がり中（低い→立ち姿へ伸びる）
      /* ---- やられ判定（空中できりもみ中：回転する体を覆う1つの箱） ---- */
      spinHalfW: 30, spinHalfH: 34, spinCenterY: 42,   // 横幅/縦幅の半分、体の中心の高さ（足元から）
      /* ---- 押し合い判定 ---- */
      pushStandH: 82, pushCrouchH: 52,  // 立ち / しゃがみ の高さ（幅は CW）
      /* ---- 攻撃判定（通常技・特殊技） ---- */
      reachBase: 0,                 // リーチに足す固定値(px)。xFront = 位置 + 向き×(CW + r×CW + この値)
      punchHalf: 10,                // パンチ系：手の高さを中心に ±この値
      kickHalf: 11,                 // キック系：足の高さを中心に ±この値
      midHalf: 14,                  // 中段技（h:'m' の特殊技）：±この値
      defaultHalf: 12,              // 上記以外の特殊技：±この値
      lowNormalFootMargin: 10, lowNormalMinH: 18,  // 下段の通常技（h:'l'）：足の高さ-10 か 地面から18px のうち高い方まで
      lowSpecialFootMargin: 10, lowSpecialMinH: 22,// 下段の特殊技
      /* ---- 攻撃判定（投げ） ---- */
      throwBack: 8,                 // 投げ判定の後ろ側（自分の背中側へ px）
      throwFrontBase: .75,          // 投げ判定の前側 = CW×この値 + r×CW×throwFrontR
      throwFrontR: .65,
      throwTop: 76, throwBottom: 16,// 投げ判定の高さ（地面から px）
      /* ---- 攻撃判定（打ち上げ up:1 / 切り返し rev:1 / ジャンプ攻撃） ---- */
      upBack: 10, upTop: 115, upBelow: 6,   // 打ち上げ技：背中側・上端・地面より下へ
      revTop: 94, revBottom: 6,             // 無敵切り返し：高さ（上端/下端）
      aaPartInvParts: ['head', 'armF', 'armB'],   // 部位別の対空無敵(aaPartInv)で、空中の相手の攻撃が当たらなくなる部位
      legProjInvParts: ['legF', 'legB'],          // 下半身の弾無敵(legProjInv)で、飛び道具が当たらなくなる部位
      antiAirBack: 12,                     // 対空P(antiAir:1)：背中側へ何px判定を出すか
      antiAirTop: 132, antiAirBottom: 56,   // 対空P：判定の上端/下端（地面からの高さ px。頭上〜腹の高さ）
      airKickMargin: 12,                    // ジャンプK：足の位置から上下に ±
      airPunchHalf: 20,                     // ジャンプP：手の高さから上下に ±
      /* ---- 攻撃判定終了後のやられ判定残り（差し返し用・肉弾キャラ(id:1)は対象外） ---- */
      whiffLingerFrames: 10,                // 攻撃判定終了後、最大何フレームまで伸びたやられ判定を残すか
      whiffLingerRatio: .65,                // 技の後隙(硬直)の最大何割まで残すか（小技は短め・大技は長め）
      whiffLingerReachRatio: .92            // 元の攻撃判定の先端の何割までやられ判定を残すか（1.0で先端と一致）
    };

    let IS_ROLLBACK = 0;

    /* ---- 決定論的な数学関数 ----
       Math.sin/cos/atan2/hypot は端末(PC/iPhone/Android)やブラウザによって
       最下位ビットが違うことがあり、対戦ロジックで使うと少しずつ状態がズレる原因になる。
       四則演算・Math.round・Math.sqrt は IEEE 754 で結果が一意に決まるので、これだけで実装する。 */
    const D_PI = 3.141592653589793, D_2PI = 6.283185307179586, D_HPI = 1.5707963267948966;
    function dsin(x) {
      x = x - D_2PI * Math.round(x / D_2PI);
      if (x > D_HPI) x = D_PI - x; else if (x < -D_HPI) x = -D_PI - x;
      const x2 = x * x;
      return x * (1 + x2 * (-1 / 6 + x2 * (1 / 120 + x2 * (-1 / 5040 + x2 * (1 / 362880 + x2 * (-1 / 39916800 + x2 * (1 / 6227020800 + x2 * (-1 / 1307674368000))))))));
    }
    function dcos(x) { return dsin(x + D_HPI) }
    function dhyp(a, b) { return Math.sqrt(a * a + b * b) }

    let AC = null, AC_OUT = null, SND = 1, HB_VIS = 1, FM_VIS = 1;

    /* ╔════════════════════════════════════════════════════════════════════════════════════╗
       ║ 【調整】効果音レシピ表（const SE_RECIPES）— Web Audio API ノイズ＋フィルタ合成     ║
       ╚════════════════════════════════════════════════════════════════════════════════════╝
       すべての効果音は「レイヤー（layers配列）」の組み合わせで作られています。
       数値を書き換えたり、レイヤーを足す/消すだけで自由に音色を変更できます。
       ※ブラウザの開発者コンソールで se('heavy') や se('hit', { pitch: 1.2 }) を実行して即試聴できます。

       各レイヤーで使えるプロパティ:
         kind     : 'osc'（波形） | 'noise'（ノイズ）
         wave     : kind='osc' の波形  'sine' | 'triangle' | 'sawtooth' | 'square'
         noiseType: kind='noise' の種類 'white'(鋭い/硬い) | 'pink'(自然/打撃向き) | 'brown'(重低音/轟音)
         delay    : 鳴り始めるまでの遅れ(秒)  省略時は 0
         dur      : 音の長さ(秒)
         vol      : 音量(0〜1)
         attack   : 音の立ち上がり時間(秒)  省略時は 0.002
         decay    : 減衰カーブ 'exp'(自然・デフォルト) | 'lin'(直線)
         freq     : kind='osc' の開始周波数(Hz)
         freqEnd  : kind='osc' の終了周波数(Hz) ※省略時は freq 一定
         detune   : 音程の微調整(セント)
         filter   : フィルタ種類 'lowpass' | 'highpass' | 'bandpass' | 'notch' | 'peaking'（省略可）
         cut      : フィルタ開始カットオフ周波数(Hz)
         cutEnd   : フィルタ終了カットオフ周波数(Hz) ※省略時は cut 一定
         q        : フィルタの鋭さ(レゾナンス, 0.5〜18, 省略時は 1)
         drive    : 歪み・パンチ量(0〜50, 省略時は 0。打撃の重さや割れ感に効きます)
         jitter   : 毎回ランダムに音程を揺らす幅（省略時は SE_CONFIG.pitchJitter、0で固定）
         fn       : 上級者向けカスタム関数 fn(ac, dest, startTime)（自由にノードを組めます）
    */
    const SE_CONFIG = {
      masterVol: 0.92,     // 効果音全体のマスター音量（0〜1.5）
      pitchJitter: 0.04,   // 毎回のランダム音程ゆらぎ（0.04 = ±4%。0にすると毎回完全に同じ音程）
      noiseSec: 1.6        // ノイズバッファの長さ(秒)
    };

    const SE_RECIPES = {
      // 軽打撃：パシッとしたバンドパスノイズ＋中低域の短いパンチ
      hit: {
        layers: [
          { kind: 'noise', noiseType: 'pink',  dur: 0.075, vol: 0.34, filter: 'bandpass', cut: 1900, cutEnd: 750, q: 1.4, drive: 8 },
          { kind: 'osc',   wave: 'triangle',   dur: 0.095, vol: 0.28, freq: 210, freqEnd: 62 },
          { kind: 'osc',   wave: 'sawtooth',   dur: 0.055, vol: 0.12, freq: 340, freqEnd: 110, filter: 'lowpass', cut: 950 }
        ]
      },
      // 強打撃：ドゴォッ！歪み重低音＋炸裂ノイズ＋サブベース
      heavy: {
        layers: [
          { kind: 'noise', noiseType: 'white', dur: 0.14,  vol: 0.38, filter: 'bandpass', cut: 1600, cutEnd: 320, q: 1.1, drive: 18 },
          { kind: 'noise', noiseType: 'brown', dur: 0.20,  vol: 0.36, filter: 'lowpass',  cut: 520,  cutEnd: 120, q: 1.2 },
          { kind: 'osc',   wave: 'sine',       dur: 0.22,  vol: 0.44, freq: 145, freqEnd: 36,  drive: 10 },
          { kind: 'osc',   wave: 'square',     dur: 0.11,  vol: 0.16, freq: 240, freqEnd: 58,  filter: 'lowpass', cut: 720 }
        ]
      },
      // ガード：硬く締まった「ガッ！」（ハイパスノイズ＋金属トーン）
      blk: {
        layers: [
          { kind: 'noise', noiseType: 'white', dur: 0.055, vol: 0.24, filter: 'highpass', cut: 2200, q: 1.8 },
          { kind: 'osc',   wave: 'triangle',   dur: 0.065, vol: 0.20, freq: 520, freqEnd: 260, filter: 'bandpass', cut: 900, q: 2.0 },
          { kind: 'osc',   wave: 'sine',       dur: 0.045, vol: 0.14, freq: 1180, freqEnd: 780 }
        ]
      },
      // ガードブレイク：盾が砕ける「バキィィン！」＋衝撃低音
      gb: {
        layers: [
          { kind: 'noise', noiseType: 'white', dur: 0.26,  vol: 0.42, filter: 'bandpass', cut: 3200, cutEnd: 650, q: 2.4, drive: 20 },
          { kind: 'osc',   wave: 'sawtooth',   dur: 0.28,  vol: 0.26, freq: 680, freqEnd: 88,  filter: 'lowpass', cut: 2200, cutEnd: 260, drive: 14 },
          { kind: 'osc',   wave: 'sine',       dur: 0.24,  vol: 0.38, freq: 150, freqEnd: 34 },
          { kind: 'noise', noiseType: 'white', dur: 0.12,  vol: 0.22, delay: 0.04, filter: 'highpass', cut: 4200, q: 3.0 }
        ]
      },
      // タメ完了・ストック補充：キラッと上昇するベル＋高域エアノイズ
      chg: {
        layers: [
          { kind: 'osc',   wave: 'sine',       dur: 0.13,  vol: 0.18, freq: 520, freqEnd: 940, jitter: 0 },
          { kind: 'osc',   wave: 'triangle',   dur: 0.15,  vol: 0.12, delay: 0.03, freq: 780, freqEnd: 1320, jitter: 0 },
          { kind: 'noise', noiseType: 'white', dur: 0.10,  vol: 0.10, filter: 'bandpass', cut: 3600, cutEnd: 6800, q: 3.5 }
        ]
      },
      // 超必殺技暗転：重低音インパクト＋上昇スイープノイズ＋重厚和音（専用演出に合わせて長め）
      sup: {
        layers: [
          { kind: 'noise', noiseType: 'brown', dur: 0.72,  vol: 0.44, filter: 'lowpass',  cut: 420, cutEnd: 95, q: 1.5 },
          { kind: 'noise', noiseType: 'white', dur: 0.62,  vol: 0.26, filter: 'bandpass', cut: 420, cutEnd: 5200, q: 2.8, attack: 0.03 },
          { kind: 'osc',   wave: 'sawtooth',   dur: 0.68,  vol: 0.20, freq: 165, freqEnd: 740, filter: 'lowpass', cut: 2600, jitter: 0 },
          { kind: 'osc',   wave: 'sawtooth',   dur: 0.68,  vol: 0.16, freq: 247, freqEnd: 1110, detune: 9, filter: 'lowpass', cut: 3000, jitter: 0 },
          { kind: 'osc',   wave: 'sine',       dur: 0.56,  vol: 0.36, freq: 95,  freqEnd: 36, jitter: 0 },
          { kind: 'noise', noiseType: 'white', dur: 0.22,  vol: 0.24, delay: 0.46, filter: 'highpass', cut: 2800, q: 2.0 }
        ]
      },
      // 投げ抜け：鋭い金属的な弾き音「キィン！」
      tech: {
        layers: [
          { kind: 'noise', noiseType: 'white', dur: 0.09,  vol: 0.24, filter: 'highpass', cut: 3400, q: 2.5 },
          { kind: 'osc',   wave: 'triangle',   dur: 0.15,  vol: 0.22, freq: 920, freqEnd: 420 },
          { kind: 'osc',   wave: 'sine',       dur: 0.16,  vol: 0.18, freq: 1480, freqEnd: 1120 }
        ]
      },
      // 当て身成立：鋭利なフラッシュ共鳴＋重低音ショック
      parry: {
        layers: [
          { kind: 'noise', noiseType: 'white', dur: 0.12,  vol: 0.28, filter: 'bandpass', cut: 4200, cutEnd: 1800, q: 3.0 },
          { kind: 'osc',   wave: 'sine',       dur: 0.26,  vol: 0.26, freq: 1320, freqEnd: 1980, jitter: 0 },
          { kind: 'osc',   wave: 'triangle',   dur: 0.22,  vol: 0.18, delay: 0.02, freq: 1760, freqEnd: 2640, jitter: 0 },
          { kind: 'osc',   wave: 'sine',       dur: 0.18,  vol: 0.32, freq: 140, freqEnd: 46 }
        ]
      },
      // 投げ掴み：ガシッと掴む衣擦れノイズ＋短い低音
      grab: {
        layers: [
          { kind: 'noise', noiseType: 'pink',  dur: 0.08,  vol: 0.30, filter: 'bandpass', cut: 950, cutEnd: 450, q: 1.4 },
          { kind: 'osc',   wave: 'triangle',   dur: 0.085, vol: 0.24, freq: 240, freqEnd: 420 }
        ]
      },
      // カウントダウン（3, 2, 1）
      cd: {
        layers: [
          { kind: 'osc',   wave: 'sine',       dur: 0.15,  vol: 0.22, freq: 660, jitter: 0 },
          { kind: 'osc',   wave: 'triangle',   dur: 0.12,  vol: 0.10, freq: 1320, jitter: 0 },
          { kind: 'noise', noiseType: 'white', dur: 0.025, vol: 0.08, filter: 'highpass', cut: 3000 }
        ]
      },
      // FIGHT! 開幕ゴング
      fight: {
        layers: [
          { kind: 'noise', noiseType: 'pink',  dur: 0.22,  vol: 0.28, filter: 'bandpass', cut: 1400, cutEnd: 400, q: 1.2 },
          { kind: 'osc',   wave: 'triangle',   dur: 0.28,  vol: 0.24, freq: 880, freqEnd: 1180, jitter: 0 },
          { kind: 'osc',   wave: 'sawtooth',   dur: 0.26,  vol: 0.14, freq: 440, freqEnd: 590, filter: 'lowpass', cut: 1800, jitter: 0 },
          { kind: 'osc',   wave: 'sine',       dur: 0.24,  vol: 0.26, freq: 160, freqEnd: 52, jitter: 0 }
        ]
      },
      // EX技・コマンド技発動：「シャキーン！」
      ex: {
        layers: [
          { kind: 'noise', noiseType: 'white', dur: 0.14,  vol: 0.18, filter: 'bandpass', cut: 2200, cutEnd: 6200, q: 2.6 },
          { kind: 'osc',   wave: 'sine',       dur: 0.16,  vol: 0.20, freq: 760, freqEnd: 1520, jitter: 0 },
          { kind: 'osc',   wave: 'triangle',   dur: 0.18,  vol: 0.14, delay: 0.03, freq: 1140, freqEnd: 2280, jitter: 0 }
        ]
      },
      // スーパーアーマー耐え：鉄板に当たる「ガキン！」
      arm: {
        layers: [
          { kind: 'noise', noiseType: 'white', dur: 0.11,  vol: 0.30, filter: 'bandpass', cut: 1800, cutEnd: 900, q: 3.5, drive: 12 },
          { kind: 'osc',   wave: 'square',     dur: 0.12,  vol: 0.20, freq: 480, freqEnd: 210, filter: 'lowpass', cut: 1400 },
          { kind: 'osc',   wave: 'sine',       dur: 0.10,  vol: 0.24, freq: 160, freqEnd: 65 }
        ]
      },
      // 滅殺・天衝の連続ヒット音：鋭い斬撃＋重打撃
      shun: {
        layers: [
          { kind: 'noise', noiseType: 'white', dur: 0.085, vol: 0.34, filter: 'bandpass', cut: 2400, cutEnd: 520, q: 1.6, drive: 16 },
          { kind: 'osc',   wave: 'sawtooth',   dur: 0.11,  vol: 0.24, freq: 165, freqEnd: 42, filter: 'lowpass', cut: 900 },
          { kind: 'osc',   wave: 'sine',       dur: 0.12,  vol: 0.30, freq: 110, freqEnd: 34 }
        ]
      },
      // 軽攻撃の空振り：「シュッ」
      whiff: {
        layers: [
          { kind: 'noise', noiseType: 'white', dur: 0.075, vol: 0.15, attack: 0.008, filter: 'bandpass', cut: 1100, cutEnd: 3000, q: 2.2 }
        ]
      },
      // 強攻撃・必殺技の空振り：「ブォン！」
      whiffHeavy: {
        layers: [
          { kind: 'noise', noiseType: 'pink',  dur: 0.13,  vol: 0.22, attack: 0.012, filter: 'bandpass', cut: 580, cutEnd: 1550, q: 1.8 }
        ]
      },
      // 飛び道具発射：「ヒュン／ボッ！」
      fb: {
        layers: [
          { kind: 'noise', noiseType: 'pink',  dur: 0.14,  vol: 0.22, filter: 'bandpass', cut: 2200, cutEnd: 620, q: 2.0 },
          { kind: 'osc',   wave: 'triangle',   dur: 0.13,  vol: 0.18, freq: 480, freqEnd: 180, filter: 'lowpass', cut: 1500 }
        ]
      },
      // 高速ステップ・ダッシュ・影歩：「シュッ」
      dash: {
        layers: [
          { kind: 'noise', noiseType: 'white', dur: 0.09,  vol: 0.16, attack: 0.005, filter: 'highpass', cut: 1800, cutEnd: 4200, q: 1.4 }
        ]
      },
      // 聖光の祈り（ヒーリング回復）：荘厳な聖堂チャイム＋キラキラした聖光ノイズ
      heal: {
        layers: [
          { kind: 'osc',   wave: 'sine',       dur: 0.34,  vol: 0.22, freq: 523.25, freqEnd: 1046.5, jitter: 0 },
          { kind: 'osc',   wave: 'triangle',   dur: 0.38,  vol: 0.16, delay: 0.05, freq: 659.25, freqEnd: 1318.5, jitter: 0 },
          { kind: 'osc',   wave: 'sine',       dur: 0.42,  vol: 0.14, delay: 0.10, freq: 783.99, freqEnd: 1567.98, jitter: 0 },
          { kind: 'noise', noiseType: 'white', dur: 0.24,  vol: 0.10, filter: 'bandpass', cut: 4200, cutEnd: 7800, q: 4.0 }
        ]
      },
      // 巨大聖斧・断頭台斬撃：「ズバァァン！！／ゴォン！」重厚な鐘の音＋鋭利な刃の断裂音
      axeSlash: {
        layers: [
          { kind: 'noise', noiseType: 'white', dur: 0.22,  vol: 0.42, filter: 'bandpass', cut: 2800, cutEnd: 420, q: 1.5, drive: 22 },
          { kind: 'osc',   wave: 'sawtooth',   dur: 0.28,  vol: 0.26, freq: 320, freqEnd: 48, filter: 'lowpass', cut: 1600, drive: 14 },
          { kind: 'osc',   wave: 'triangle',   dur: 0.52,  vol: 0.20, freq: 587.33, freqEnd: 580, jitter: 0 },
          { kind: 'osc',   wave: 'sine',       dur: 0.34,  vol: 0.40, freq: 130, freqEnd: 32, jitter: 0 }
        ]
      },
      // K.O.決着：「ドォォォン！！」重低音爆発＋長い余韻
      ko: {
        layers: [
          { kind: 'noise', noiseType: 'brown', dur: 0.68,  vol: 0.50, filter: 'lowpass',  cut: 460,  cutEnd: 75,  q: 1.4, drive: 14 },
          { kind: 'noise', noiseType: 'pink',  dur: 0.52,  vol: 0.34, filter: 'bandpass', cut: 1400, cutEnd: 220, q: 1.0, drive: 12 },
          { kind: 'osc',   wave: 'sine',       dur: 0.55,  vol: 0.48, freq: 130, freqEnd: 26, jitter: 0 },
          { kind: 'osc',   wave: 'sawtooth',   dur: 0.35,  vol: 0.18, delay: 0.03, freq: 190, freqEnd: 38, filter: 'lowpass', cut: 600, jitter: 0 }
        ]
      }
    };

    const _seNoiseCache = {};
    const _seDriveCache = {};

    function ensureAudio() {
      if (!AC) {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        const comp = AC.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 14;
        comp.ratio.value = 6;
        comp.attack.value = 0.003;
        comp.release.value = 0.12;
        const master = AC.createGain();
        master.gain.value = SE_CONFIG.masterVol;
        comp.connect(master);
        master.connect(AC.destination);
        AC_OUT = comp;
        AC._masterGain = master;
      }
      if (AC.state === 'suspended') AC.resume();
      if (AC._masterGain) AC._masterGain.gain.value = SE_CONFIG.masterVol;
      return AC;
    }

    function getNoiseBuffer(ac, noiseType) {
      const key = noiseType || 'white';
      if (_seNoiseCache[key] && _seNoiseCache[key].sampleRate === ac.sampleRate) return _seNoiseCache[key];
      const len = Math.max(1024, Math.floor(ac.sampleRate * (SE_CONFIG.noiseSec || 1.5)));
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      if (key === 'pink') {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.1538520;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.0168980;
          d[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.14));
          b6 = w * 0.115926;
        }
      } else if (key === 'brown') {
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.025 * w) / 1.025;
          d[i] = Math.max(-1, Math.min(1, last * 3.4));
        }
      } else {
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      _seNoiseCache[key] = buf;
      return buf;
    }

    function getDistortionCurve(amount) {
      const k = Math.max(1, Math.round(amount));
      if (_seDriveCache[k]) return _seDriveCache[k];
      const n = 256, curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
      }
      _seDriveCache[k] = curve;
      return curve;
    }

    function playSeLayer(ac, dest, layer, baseTime, opts) {
      const delay = layer.delay || 0;
      const t0 = baseTime + delay;
      if (typeof layer.fn === 'function') {
        layer.fn(ac, dest, t0, opts);
        return;
      }
      const dur = Math.max(0.015, layer.dur || 0.1);
      const atk = Math.min(dur * 0.45, layer.attack !== undefined ? layer.attack : 0.002);
      const vol = Math.max(0.0005, (layer.vol !== undefined ? layer.vol : 0.2) * (opts && opts.vol !== undefined ? opts.vol : 1));
      const jitAmt = layer.jitter !== undefined ? layer.jitter : SE_CONFIG.pitchJitter;
      const pitchMul = (opts && opts.pitch ? opts.pitch : 1) * (jitAmt ? (1 + (Math.random() * 2 - 1) * jitAmt) : 1);

      let src;
      if (layer.kind === 'noise') {
        src = ac.createBufferSource();
        src.buffer = getNoiseBuffer(ac, layer.noiseType || 'white');
        src.loop = true;
      } else {
        src = ac.createOscillator();
        src.type = layer.wave || 'sine';
        const f0 = Math.max(20, (layer.freq || 220) * pitchMul);
        src.frequency.setValueAtTime(f0, t0);
        if (layer.freqEnd !== undefined) {
          const f1 = Math.max(20, layer.freqEnd * pitchMul);
          if (layer.freqCurve === 'lin') src.frequency.linearRampToValueAtTime(f1, t0 + dur);
          else src.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
        }
        if (layer.detune) src.detune.setValueAtTime(layer.detune, t0);
      }

      let node = src;
      if (layer.filter) {
        const flt = ac.createBiquadFilter();
        flt.type = layer.filter;
        const c0 = Math.max(30, Math.min(18000, (layer.cut || 1200) * pitchMul));
        flt.frequency.setValueAtTime(c0, t0);
        if (layer.cutEnd !== undefined) {
          const c1 = Math.max(30, Math.min(18000, layer.cutEnd * pitchMul));
          flt.frequency.exponentialRampToValueAtTime(c1, t0 + dur);
        }
        if (layer.q !== undefined) flt.Q.setValueAtTime(layer.q, t0);
        node.connect(flt);
        node = flt;
      }
      if (layer.drive > 0) {
        const shaper = ac.createWaveShaper();
        shaper.curve = getDistortionCurve(layer.drive);
        shaper.oversample = '2x';
        node.connect(shaper);
        node = shaper;
      }

      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + atk);
      if (layer.decay === 'lin') gain.gain.linearRampToValueAtTime(0.0001, t0 + dur);
      else gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      node.connect(gain);

      if (opts && typeof opts.pan === 'number' && ac.createStereoPanner) {
        const panner = ac.createStereoPanner();
        panner.pan.setValueAtTime(Math.max(-1, Math.min(1, opts.pan)), t0);
        gain.connect(panner);
        panner.connect(dest);
      } else {
        gain.connect(dest);
      }

      if (layer.kind === 'noise') {
        const randOff = Math.random() * Math.max(0.05, src.buffer.duration - 0.1);
        src.start(t0, randOff);
      } else {
        src.start(t0);
      }
      src.stop(t0 + dur + 0.02);
    }

    function se(type, opts) {
      if (!SND || IS_ROLLBACK) return;
      const recipe = typeof type === 'string' ? SE_RECIPES[type] : type;
      if (!recipe || !recipe.layers) return;
      try {
        const ac = ensureAudio();
        const now = ac.currentTime;
        const rOpts = recipe.vol !== undefined
          ? Object.assign({}, opts, { vol: (opts && opts.vol !== undefined ? opts.vol : 1) * recipe.vol })
          : opts;
        for (const layer of recipe.layers) {
          playSeLayer(ac, AC_OUT || ac.destination, layer, now, rOpts);
        }
      } catch (e) { }
    }

    /* ╔════════════════════════════════════════════════════════════════════════════════════╗
       ║ 【調整】キャラボイス設定（const VOICE_CONFIG / VOICE_FILES）— voice/ フォルダ枠組み ║
       ╚════════════════════════════════════════════════════════════════════════════════════╝
       用意した音声ファイル（.wav / .mp3 / .ogg 等）を index.html と同じ場所の voice/ フォルダへ
       配置するだけで自動的に再生されます。未配置のファイルはエラーを出さず静かにスキップします。

       フォルダ構成の例:
         voice/
           char0/  … 弾キャラ (id:0)
           char1/  … 肉弾キャラ (id:1)
           char2/  … 特殊キャラ (id:2)
           char3/  … 修羅キャラ (id:3)
           char4/  … 疾風キャラ (id:4)
           char5/  … 聖斧キャラ (id:5)

       ※各項目は 'super.wav'（単体）でも ['light1.wav', 'light2.wav']（ランダム配列）でも指定できます。
       ※拡張子を変えたい場合はファイル名を .mp3 等に書き換えるか、下の拡張子指定を変更してください。
       ※コンソールで testVoice(0, 'super') や testVoice(3, 'move', 'FS') を実行して再生テストできます。
    */
    const VOICE_CONFIG = {
      enabled: true,       // ボイス再生 ON/OFF（画面の「ボイス:ON/OFF」ボタンでも切替可）
      baseDir: 'voice/',   // 音声ファイルを置く親フォルダ（末尾に / を付ける）
      volume: 0.92,        // ボイス音量 (0〜1)
      cooldownMs: 280,     // 同一キャラの連続再生を抑える最低間隔(ms) ※高優先度(必殺/超必/KO)は即割り込み
      normalChance: 0.50,  // 通常技の掛け声を鳴らす確率（0〜1）
      hitChance: 0.72      // 軽被弾ボイスを鳴らす確率（強被弾・吹き飛び・KOは100%）
    };
    try {
      const savedVo = localStorage.getItem('fgt2d_voice_on');
      if (savedVo === '0' || savedVo === '1') VOICE_CONFIG.enabled = (savedVo === '1');
    } catch (e) { }

    const VOICE_FILES = [
      // id: 0 弾キャラ (voice/char0/)
      {
        dir: 'char0/',
        intro:     ['intro.wav'],
        light:     ['light1.wav', 'light2.wav'],
        heavy:     ['heavy1.wav', 'heavy2.wav'],
        throw:     ['throw.wav'],
        gb:        ['gb.wav'],
        rev:       ['rev.wav'],
        moves: {
          NS:  ['NS.wav'],  NSM: ['NSM.wav'], FS: ['FS.wav'], DS: ['DS.wav'], BS: ['BS.wav'],
          XN:  ['XN.wav'],  XF:  ['XF.wav'],  XD: ['XD.wav'], XB: ['XB.wav']
        },
        super:     ['super.wav'],
        hurt:      ['hurt1.wav', 'hurt2.wav'],
        hurtHeavy: ['hurt_heavy1.wav', 'hurt_heavy2.wav'],
        ko:        ['ko.wav'],
        win:       ['win.wav']
      },
      // id: 1 肉弾キャラ (voice/char1/)
      {
        dir: 'char1/',
        intro:     ['intro.wav'],
        light:     ['light1.wav', 'light2.wav'],
        heavy:     ['heavy1.wav', 'heavy2.wav'],
        throw:     ['throw.wav'],
        gb:        ['gb.wav'],
        rev:       ['rev.wav'],
        moves: {
          NPM: ['NPM.wav'], NS: ['NS.wav'], FS: ['FS.wav'], DS: ['DS.mp3'], BS: ['BS.wav'],
          XN:  ['XN.wav'],  XF: ['XF.wav'], XD: ['XD.wav'], XB: ['XB.wav'],
          XBSP: ['XBSP.wav'], XBSK: ['XBSK.wav']
        },
        super:     ['super.wav'],
        hurt:      ['hurt1.wav', 'hurt2.wav'],
        hurtHeavy: ['hurt_heavy1.wav', 'hurt_heavy2.wav'],
        ko:        ['ko.wav'],
        win:       ['win.wav']
      },
      // id: 2 特殊キャラ (voice/char2/)
      {
        dir: 'char2/',
        intro:     ['intro.wav'],
        light:     ['light1.wav', 'light2.wav'],
        heavy:     ['heavy1.wav', 'heavy2.wav'],
        throw:     ['throw.wav'],
        gb:        ['gb.wav'],
        rev:       ['rev.wav'],
        moves: {
          NS:  ['NS.wav'],  NSM: ['NSM.wav'], FS: ['FS.wav'], DS: ['DS.wav'], BS: ['BS.wav'],
          XN:  ['XN.wav'],  XF:  ['XF.wav'],  XD: ['XD.wav'], XB: ['XB.wav']
        },
        super:     ['super.wav'],
        hurt:      ['hurt1.wav', 'hurt2.wav'],
        hurtHeavy: ['hurt_heavy1.wav', 'hurt_heavy2.wav'],
        ko:        ['ko.wav'],
        win:       ['win.wav']
      },
      // id: 3 修羅キャラ (voice/char3/)
      {
        dir: 'char3/',
        intro:     ['intro.wav'],
        light:     ['light1.wav', 'light2.wav'],
        heavy:     ['heavy1.wav', 'heavy2.wav'],
        throw:     ['throw.wav'],
        gb:        ['gb.wav'],
        rev:       ['rev.wav'],
        moves: {
          JDK: ['JDK.wav'], NS: ['NS.wav'], NSM: ['NSM.wav'], AS: ['AS.wav'], FS: ['FS.wav'], DS: ['DS.wav'], BS: ['BS.wav'],
          XN:  ['XN.wav'],  XF: ['XF.wav'], XD:  ['XD.wav'],  XB: ['XB.wav'], XAS: ['XAS.wav']
        },
        super:     ['super.wav'],
        hurt:      ['hurt1.wav', 'hurt2.wav'],
        hurtHeavy: ['hurt_heavy1.wav', 'hurt_heavy2.wav'],
        ko:        ['ko.wav'],
        win:       ['win.wav']
      },
      // id: 4 疾風キャラ (voice/char4/)
      {
        dir: 'char4/',
        intro:     ['intro.wav'],
        light:     ['light1.wav', 'light2.wav'],
        heavy:     ['heavy1.wav', 'heavy2.wav'],
        throw:     ['throw.wav'],
        gb:        ['gb.wav'],
        rev:       ['rev.wav'],
        parry:     ['parry.wav'],
        moves: {
          NS:  ['NS.wav'],  NSP: ['NSP.wav'], NSK: ['NSK.wav'], FS: ['FS.wav'], FSM: ['FSM.wav'],
          DS:  ['DS.wav'],  DSP: ['DSP.wav'], BS:  ['BS.wav'],
          XN:  ['XN.wav'],  XNP: ['XNP.wav'], XNK: ['XNK.wav'], XF: ['XF.wav'],
          XD:  ['XD.wav'],  XDP: ['XDP.wav'], XB:  ['XB.wav']
        },
        super:     ['super.wav'],
        hurt:      ['hurt1.wav', 'hurt2.wav'],
        hurtHeavy: ['hurt_heavy1.wav', 'hurt_heavy2.wav'],
        ko:        ['ko.wav'],
        win:       ['win.wav']
      },
      // id: 5 聖斧キャラ (voice/char5/)
      {
        dir: 'char5/',
        intro:     ['intro.wav'],
        light:     ['light1.wav', 'light2.wav'],
        heavy:     ['heavy1.wav', 'heavy2.wav'],
        throw:     ['throw.wav'],
        gb:        ['gb.wav'],
        rev:       ['rev.wav'],
        moves: {
          NS:  ['NS.wav'],  NSM: ['NSM.wav'], FS: ['FS.wav'], DS: ['DS.wav'], BS: ['BS.wav'],
          XN:  ['XN.wav'],  XF:  ['XF.wav'],  XD: ['XD.wav'], XB: ['XB.wav']
        },
        super:     ['super.wav'],
        hurt:      ['hurt1.wav', 'hurt2.wav'],
        hurtHeavy: ['hurt_heavy1.wav', 'hurt_heavy2.wav'],
        ko:        ['ko.wav'],
        win:       ['win.wav']
      },
      // id: 6 進化キャラ・ミメシス・クローヴ (voice/char6/)
      {
        dir: 'char6/',
        intro:     ['intro.wav'],
        light:     ['light1.wav', 'light2.wav'],
        heavy:     ['heavy1.wav', 'heavy2.wav'],
        throw:     ['throw.wav'],
        gb:        ['gb.wav'],
        rev:       ['rev.wav'],
        moves: {
          NS:  ['NS.wav'],  NSM: ['NSM.wav'], FS: ['FS.wav'], DS: ['DS.wav'], BS: ['BS.wav'],
          XN:  ['XN.wav'],  XF:  ['XF.wav'],  XD: ['XD.wav'], XB: ['XB.wav']
        },
        super:     ['super.wav'],
        hurt:      ['hurt1.wav', 'hurt2.wav'],
        hurtHeavy: ['hurt_heavy1.wav', 'hurt_heavy2.wav'],
        ko:        ['ko.wav'],
        win:       ['win.wav']
      }
    ];

    const VOICE_PRIORITY = {
      light: 1, heavy: 1,
      hurt: 2, throw: 2, intro: 2,
      hurtHeavy: 3,
      move: 4, gb: 4, rev: 4, parry: 4,
      super: 5,
      ko: 6, win: 6
    };

    // 音声ファイル再生の内部状態（ロールバック・同期チェックサムとは完全分離）
    const _voiceState = {
      lastMs: { 1: 0, 2: 0 },
      lastPri: { 1: 0, 2: 0 },
      playing: { 1: null, 2: null }
    };
    const _voiceAudioCache = {};
    const _voiceMissing = new Set(); // 未配置ファイルの再リクエストを防止

    function stopAllVoices() {
      for (const side of [1, 2]) {
        const a = _voiceState.playing[side];
        if (a) {
          try { a.pause(); a.currentTime = 0; } catch (e) { }
          _voiceState.playing[side] = null;
        }
      }
    }

    function resolveVoiceUrl(dir, file) {
      if (!file) return '';
      if (/^(https?:|data:|blob:|\/)/i.test(file)) return file;
      return (VOICE_CONFIG.baseDir || 'voice/') + (dir || '') + file;
    }

    function playVoiceFile(url, side, priority) {
      if (!url || _voiceMissing.has(url)) return false;
      try {
        // 同一キャラの前の再生を優先度に応じて割り込み停止
        const cur = _voiceState.playing[side];
        if (cur && !cur.ended && !cur.paused) {
          if (priority >= (_voiceState.lastPri[side] || 0) || priority >= 4) {
            try { cur.pause(); cur.currentTime = 0; } catch (e) { }
          } else {
            return false;
          }
        }
        const clip = new Audio(url);
        clip.preload = 'auto';
        clip.volume = Math.max(0, Math.min(1, VOICE_CONFIG.volume));
        clip.addEventListener('error', () => {
          _voiceMissing.add(url);
          if (_voiceState.playing[side] === clip) _voiceState.playing[side] = null;
        });
        clip.addEventListener('ended', () => {
          if (_voiceState.playing[side] === clip) _voiceState.playing[side] = null;
        });
        _voiceState.playing[side] = clip;
        const pr = clip.play();
        if (pr && typeof pr.catch === 'function') {
          pr.catch(() => { if (_voiceState.playing[side] === clip) _voiceState.playing[side] = null; });
        }
        return true;
      } catch (e) {
        return false;
      }
    }

    function speakVoice(pOrCid, category, opts) {
      if (!SND || !VOICE_CONFIG.enabled || IS_ROLLBACK) return '';
      const isObj = pOrCid && typeof pOrCid === 'object';
      const cid = isObj ? pOrCid.cid : Number(pOrCid || 0);
      const side = isObj ? (pOrCid === P ? 1 : 2) : 1;
      const vf = VOICE_FILES[cid];
      if (!vf) return '';

      const pri = VOICE_PRIORITY[category] || 1;
      const nowMs = performance.now();
      const force = !!(opts && opts.force);
      if (!force) {
        if (category === 'light' && Math.random() > VOICE_CONFIG.normalChance) return '';
        if (category === 'heavy' && Math.random() > Math.min(1, VOICE_CONFIG.normalChance + 0.25)) return '';
        if (category === 'hurt' && Math.random() > VOICE_CONFIG.hitChance) return '';
        const elapsed = nowMs - (_voiceState.lastMs[side] || 0);
        if (elapsed < VOICE_CONFIG.cooldownMs && pri < 4 && pri <= (_voiceState.lastPri[side] || 0)) return '';
      }

      let pool = null;
      if (category === 'move' && opts && opts.moveKey && vf.moves && vf.moves[opts.moveKey]) {
        pool = vf.moves[opts.moveKey];
      } else {
        pool = vf[category];
      }
      if (!pool) return '';
      const list = (Array.isArray(pool) ? pool : [pool])
        .map(f => resolveVoiceUrl(vf.dir, f))
        .filter(u => u && !_voiceMissing.has(u));
      if (!list.length) return '';

      const url = list[Math.floor(Math.random() * list.length)];
      if (playVoiceFile(url, side, pri)) {
        _voiceState.lastMs[side] = nowMs;
        _voiceState.lastPri[side] = pri;
        return url;
      }
      return '';
    }

    // コンソール試聴用: 例 testVoice(0, 'super') / testVoice(3, 'move', 'FS')
    // ファイルを追加した直後にキャッシュを消して再読込したい場合は resetVoiceCache()
    function testVoice(cid, category, moveKey) {
      return speakVoice(cid || 0, category || 'super', { moveKey, force: true });
    }
    function resetVoiceCache() {
      _voiceMissing.clear();
      for (const k in _voiceAudioCache) delete _voiceAudioCache[k];
    }

    /* ╔════════════════════════════════════════════════════════════════════════════════════╗
       ║ 【調整】技データ表（const CHARS）— 凡例                                          ║
       ╚════════════════════════════════════════════════════════════════════════════════════╝
       技のキー（左側の名前）の意味
         NP/FP/DP/BP = P(パンチ)の  N=ニュートラル F=前 D=しゃがみ B=後ろ   例: DP = しゃがみP
         NK/FK/DK/BK = K(キック)       NS/FS/DS/BS = SP(必殺技)
         NSM = 5SPをタメた版(最大タメ後) / NPM = 肉弾キャラのタメP
         XN/XF/XD/XB = EX版(EXボタン+方向)   BSP/BSK/XBSP/XBSK = ダッシュスルー中のP/K派生
         JP/JK = ジャンプP/K   GB = ガードブレイク(前+S)   SUP = 超必殺技   T = 通常投げ   REV = 無敵切り返し

       基本の数値
         n   : 技名（画面表示）
         s   : 発生フレーム（出してから判定が出るまで）  ← 小さいほど速い
         a   : 持続フレーム（判定が残る長さ）
         t   : 全体フレーム（出し始めてから動けるまで） ← 小さいほど隙が小さい
         d   : ダメージ（体力 10000 が満タン）
         r   : リーチ倍率（CW=40pxの何倍か。 先端 = 40 + r×40 px）
         backR: 後ろ側にも判定を出す倍率（ジャンプKなど）
         h   : 攻撃の高さ  'h'=上段(立ちもしゃがみも防げる) 'm'=中段(立ちガード) 'l'=下段(しゃがみガード)
         g   : ガード時の有利不利フレーム（マイナス=不利）    v : ヒット時の有利フレーム
         kd  : ダウンさせる技の「ダウン時間」の基準（大きいほど長く倒れる。実際の長さは TUNE.kdScale 倍）
         mv  : その技の間に前へ進む速度 px/F（マイナスなら後ろへ）
         chip: ガードされても削れるダメージ

       キャンセル・派生
         c   : 1 = ヒット/ガードした時に必殺技(SP)・超必殺・EX へキャンセルできる通常技（＋しゃがみ可）
         exC : 1 = ヒット/ガードした時に超必殺へキャンセルできる必殺技
         rapid: 1 = 小技の連打キャンセル（ヒット/ガード後に同じ技をP連打で再発動）
         dashDerive: ダッシュスルー中に P/K で派生する技の指定

       特殊な動き・性質
         air : 1 = 空中技   hop: 1 = 飛び上がりながら出す   up: 1 = 打ち上げ(サマーソルト系)
         antiAir: 1 = 対空パンチ（腕を振り上げ、体の前〜頭上に判定が出る。範囲は HB.antiAir*、長さは r）
         aaPartInv: N = 出始めから N フレームの間、「頭と腕」だけ空中の相手の攻撃が当たらない（部位は HB.aaPartInvParts）
         rapidTo: ['BP'] = ヒット/ガード後、すぐに指定の技（例: 後ろP）を入力するとキャンセルして出る（先行入力も有効）
         inv : この技の出始め N フレームは完全無敵   aaInv: 〃 対空(空中の相手)に対してのみ無敵
         projInv: 〃 飛び道具に対してのみ無敵（弾抜け）
         mvAfterStart: 1 = 発生(s)までその場で溜めてから、発生と同時に前進する
         lowWindup: 1 = 発生前に低く構える(やられ判定が低くなる)   lowSlide: 1 = スライディング(常に低いやられ判定)
         crossupGuard: 1 = 近距離でガードされたら相手の裏に抜ける   noPush: 1 = ガードされても自分が下がらない
         pushFar: 1 = ヒット時に相手を遠くへ押す
         gb  : ガードブレイク技(ガード中の相手をガード不能にする。値=ガードブレイク硬直フレーム)

       投げ
         th: 1 = 投げ技（※投げ技は、キャンセルで出すことも、キャンセルすることもできません）   thType: 'slam'(叩きつけ) / 'suplex'(背後へ) / 'drain'(ゲージ強奪)
         cmd: 1 = コマンド投げ(出した瞬間に掴む。通常投げは10Fの投げ抜け猶予あり)
         steal: ゲージ強奪量

       飛び道具・特殊
         fb  : 出る飛び道具の種類（下の FBS の名前）    stockAdd/stockMax/needStock: 特殊キャラのブーメランストック関連
         chaos: 1 = カオス・ジェネレーター    rev: 1 = 無敵切り返し    superLock: （未使用の予約。効果なし）

       ★新しい技の属性をいじる時の注意：オンライン対戦は両者が同じ版である必要があります。
    */
    const CHARS = [
      {
        id: 0, name: '弾キャラ', role: '砲台・遠距離制圧', spd: 3.2, col: '#4aa3ff',
        chKey: 'NS', chTo: 'NSM', superName: 'ギガ・ブラスター', gbName: 'ショックブロー',
        M: {
          NP:  { n: 'ヘビーブロー',         s: 14, a: 3,  t: 42, d: 1000, r: 1.1,  h: 'h', g: -8,  v: 2,  c: 1 },
          FP:  { n: 'フック',         s: 13, a: 3,  t: 38, d: 650,  r: 0.7,  h: 'm', g: -4,  v: 2,  c: 1 },
          DP:  { n: 'ロージャブ',           s: 4,  a: 2,  t: 14, d: 300,  r: 0.5,  h: 'h', g: -3,   v: 4,  c: 1, rapid: 1 },
          BP:  { n: 'アッパーカット',       s: 9, a: 3,  t: 30, d: 850,  r: 0.8,  h: 'h', g: -6,  v: 0,  kd: 120, c: 1 },
          NK:  { n: 'ミドルキック',         s: 8,  a: 3,  t: 32, d: 600,  r: 0.96, h: 'h', g: 1,   v: 3,  },
          FK:  { n: 'ロング前蹴り',         s: 13, a: 3,  t: 35, d: 800,  r: 1.2, h: 'h', g: 1,   v: 3,  },
          DK:  { n: 'ローキック',           s: 9,  a: 3,  t: 38, d: 600,  r: 1.3,  h: 'l', g: 1,   v: 0,  kd: 80,  },
          BK:  { n: '引きスライディング',   s: 14, a: 6,  t: 34, d: 600,  r: 1.05, h: 'l', g: 1,   v: 0,  kd: 110, mv: -2,  },
          JP:  { n: 'ジャンプP',            s: 5,  a: 4,  t: 24, d: 850,  r: .95,  h: 'm', g: 4,  v: 14,  air: 1 },
          JK:  { n: 'ジャンプK',            s: 7,  a: 6,  t: 28, d: 550,  r: 0.7, backR: 0.25, h: 'm', g: 3, v: 13, air: 1 },
          NS:  { n: '地上弾',               s: 15, a: 0,  t: 42, fb: 'z_norm', },
          NSM: { n: 'メガ・キャノン',       s: 1,  a: 0,  t: 12,  fb: 'z_mega',  },
          FS:  { n: 'ライジングアッパー',   s: 5,  a: 10, t: 65, d: 1000, r: 0.2, h: 'h', g: -40, v: 0,  kd: 135, up: 1, aaInv: 12},
          DS:  { n: 'エア・シューター',     s: 15, a: 0,  t: 30, fb: 'z_air', hop: 1,  },
          BS:  { n: 'エナジーナックル',     s: 23, a: 5,  t: 29, d: 1000, r: 1.6, h: 'h', g: 5,   v: 10, chip: 800, projClash: 1},
          XN:  { n: 'EX地上弾',             s: 5,  a: 0,  t: 16, fb: 'z_ex' },
          XF:  { n: 'EXライジングアッパー', s: 3,  a: 10, t: 60, d: 1300, r: 1.25, h: 'h', g: -44, v: 0,  kd: 165, up: 1, inv: 14, wallBounceAa: 1 },
          XD:  { n: 'EXエア・シューター',   s: 9,  a: 0,  t: 25, fb: 'z_air_ex', hop: 1 },
          XB:  { n: 'EXエナジーナックル',   s: 6,  a: 8,  t: 22, d: 1300, r: 1.85, h: 'h', g: 11,  v: 22, chip: 1040, projClash: 1 },
          GB:  { n: 'ショックブロー(GB)',   s: 28, a: 3,  t: 54, d: 1000, r: 1.5,  h: 'h', kd: 95,  gb: 60, armor: 2 },
          SUP: { n: 'ギガ・ブラスター',     s: 22, a: 0, t: 62, fb: 'z_sup', inv: 26 },
          T:   { n: '投げ',                 s: 5,  a: 3,  t: 35, d: 1000, r: .3,   th: 1, thType: 'slam', kd: 50 },
          REV: { n: '無敵切り返し',         s: 1,  a: 6,  t: 40, d: 0,    r: 1.9,  h: 'h', inv: 40, rev: 1 }
        }
      },
      {
        id: 1, name: '肉弾キャラ', role: 'インファイター・一発逆転', spd: 6.75, col: '#ff6b6b',
        chKey: 'NP', chTo: 'NPM', superName: 'ファイナル・ブレイカー', gbName: 'ヘビーナックル',
        M: {
          NP:  { n: 'スマッシュ',               s: 6,  a: 3,  t: 30, d: 1250, r: 0.8, h: 'h', g: -7,  v: 3,  c: 1 },
          NPM: { n: 'ギガント・インパクト',     s: 1, a: 8,  t: 30, d: 3300, r: 1.3, h: 'h', g: 4,   v: 0,  chip: 300, c: 1 },   // ダウンしない(kd削除)
          FP:  { n: '肘打ち',             s: 8, a: 3,  t: 36, d: 850,  r: 1.4,  h: 'm', g: -4,  v: 2,  c: 1 },
          DP:  { n: 'ショートパンチ',           s: 4,  a: 2,  t: 10, d: 350,  r: 0.65, h: 'h', g: -2,   v: 6,  c: 1, rapid: 1 },
          BP:  { n: 'ヘビーボディブロー',       s: 7,  a: 3,  t: 34, d: 1050, r: 0.7,  h: 'h', g: -4,  v: 3,  c: 1, noPush: 1 },
          NK:  { n: 'ハイキック',               s: 6,  a: 3,  t: 33, d: 850,  r: 1.1,    h: 'h', g: 1,   v: 3, },
          FK:  { n: '膝蹴り',                   s: 9,  a: 3,  t: 31, d: 1100, r: 1,  h: 'h', g: 1,   v: 3,  mv: 1.5},
          DK:  { n: 'ローキック',               s: 5,  a: 3,  t: 16, d: 480,  r: 0.8,  h: 'l', g: -1,   v: 9, rapid: 1, rapidTo: ['BP']},   // rapidTo:['BP'] = ヒット/ガード後すぐ後ろPを押すとキャンセルして後ろPが出る
          BK:  { n: 'バックスピンキック',       s: 9,  a: 3,  t: 33, d: 1200, r: 1.3,    h: 'h', g: 1,   v: 3,  mv: -1.5, },
          JP:  { n: 'ジャンプP',                s: 5,  a: 4,  t: 24, d: 1050, r: 1.0,  h: 'm', g: 4,  v: 14,  air: 1 },
          JK:  { n: 'ジャンプK',                s: 6,  a: 6,  t: 28, d: 700,  r: 1, backR: 0.2, h: 'm', g: 3, v: 13, air: 1 },
          NS:  { n: 'ショルダータックル',       s: 22, a: 7,  t: 38, d: 1150, r: 0.1, h: 'h', g: 7,   v: 9,  mv: 19, mvAfterStart: 1, exC: 1 },
          FS:  { n: 'サマーソルト',             s: 5,  a: 7,  t: 53, d: 1350, r: 1.25, h: 'h', g: -32, v: 0,  kd: 85, up: 1, aaInv: 8 ,pushFar: 1},
          DS:  { n: 'デストロイサプレックス',   s: 8,  a: 2,  t: 74, d: 2500, r: 1.8, th: 1, thType: 'suplex', cmd: 1, pushFar: 1, kd: 32,pushFar: 1 },
          BS:  { n: 'ダッシュステップ',   s: 5,  t: 13, mv: 10},
          XN:  { n: 'EXショルダータックル',     s: 10, a: 12,  t: 25, d: 1500, r: 0.01,  h: 'h', g: 7,   v: 18, mv: 32, mvAfterStart: 1 },
          XF:  { n: 'EXサマーソルト',           s: 3,  a: 7,  t: 51, d: 1600, r: 1.3,  h: 'h', g: -32, v: 0,  kd: 83, up: 1, inv: 12 ,pushFar: 1,pushFar: 1},
          XD:  { n: 'EXデストロイサプレックス', s: 5,  a: 2,  t: 76, d: 3300, r: 2.1,  th: 1, thType: 'suplex', cmd: 1, kd: 35 , pushFar: 1},
          XB:  { n: 'EXダッシュスルー',         s: 1,  a: 20, t: 20, mv: 9.4,  projInv: 22, dashDerive: { P: 'XBSP', K: 'XBSK' } },
          XBSP:{ n: 'EXラッシュフック',   s: 5,  a: 3,  t: 24, d: 1200, r: 2.15, h: 'm', g: -4,  v: 9 },
          XBSK:{ n: 'EXラッシュスライディング', s: 5,  a: 5,  t: 26, d: 1200, r: 1.8,  h: 'l', g: 5,  v: 0,  kd: 52, mv: 8, lowSlide: 1 },
          GB:  { n: 'ヘビーナックル(GB)',       s: 25, a: 3,  t: 52, d: 1000, r: 1.95, h: 'h', kd: 95,  gb: 60, mv: 2.2, armor: 2 },
          SUP: { n: 'ファイナル・ブレイカー',   s: 5,  a: 10,  t: 65, d: 4300, r: 2.35, h: 'h', g: -45, v: 0,  kd: 95, inv: 16, mv: 12, superLock: 'breaker' },
          T:   { n: '投げ',                     s: 5,  a: 3,  t: 35, d: 1000, r: 0.5, th: 1, thType: 'slam', kd: 60 },
          REV: { n: '無敵切り返し',             s: 1,  a: 6,  t: 40, d: 0,    r: 1.9,  h: 'h', inv: 40, rev: 1 }
        }
      },
      {
        id: 2, name: '特殊キャラ', role: '弾キラー・ハメ特化', spd: 2.2, col: '#c07aff',
        chKey: 'NS', chTo: 'NSM', superName: 'カオス・ジェネレーター', gbName: 'ロングブレイカー',
        M: {
          NP:  { n: '大振りなぎ払い',             s: 16, a: 4,  t: 46, d: 1000, r: 0.98,  h: 'h', g: -9,  v: 2,  c: 1 },
          FP:  { n: 'ロングハンド',         s: 14, a: 3,  t: 38, d: 650,  r: 0.7,  h: 'm', g: -5,  v: 2,  c: 1 },
          DP:  { n: 'つっつきパンチ',             s: 5,  a: 2,  t: 15, d: 300,  r: 0.3,  h: 'h', g: -1,  v: 2,  c: 1, rapid: 1 },
          BP:  { n: 'ハーフハート',             s: 8,  a: 6,  t: 35, d: 700,  r: 0.4, h: 'h', g: -4,  v: 3,  pushFar: 1, c: 1, antiAir: 1, aaPartInv: 15 },   // aaPartInv:15 = 出始め〜持続終了(15F)の間、頭と腕は空中の相手の攻撃が当たらない
   // antiAir:1 = 腕を振り上げて頭上にも当たる(最低限の対空)
          NK:  { n: 'フロントキック',             s: 9,  a: 3,  t: 33, d: 600,  r: 1.0,  h: 'h', g: 1,   v: 3,   },
          FK:  { n: '踏みつけ',             s: 13, a: 3,  t: 35, d: 700,  r: 0.78,  h: 'm', g: 1,   v: 3,  mv: 1.4,  },
          DK:  { n: '影払い',                     s: 9,  a: 3,  t: 38, d: 600,  r: 1.04,  h: 'l', g: 1,   v: 0,  kd: 110,  },
          BK:  { n: '引き足キック',               s: 13, a: 3,  t: 34, d: 550,  r: 1.01,  h: 'h', g: 1,   v: 2,  mv: -1.8,  },
          JP:  { n: 'ジャンプP',                  s: 5,  a: 4,  t: 24, d: 850,  r: 1.0,  h: 'm', g: 4,  v: 14,  air: 1 },
          JK:  { n: 'ジャンプK',                  s: 7,  a: 6,  t: 28, d: 550,  r: 0.65,  backR: 0.3, h: 'm', g: 3, v: 13, air: 1 },
          NS:  { n: 'ブーメランストック',         s: 7,  a: 0,  t: 26, stockAdd: 1 },
          NSM: { n: 'タメブーメラン', s: 2,  a: 0,  t: 10, fb: 's_boom_chg', needStock: 1, exC: 1 },//これだけ特別
          FS:  { n: 'ブーメランスロー',           s: 7,  a: 0,  t: 14, fb: 's_boom', needStock: 1 },
          DS:  { n: 'エナジーソウ', s: 8,  a: 5,  t: 58, d: 500, r: 1.5, th: 1, thType: 'drain', cmd: 1, steal: .75, hitStockAdd: 1, hitLvAdd: 1, kd: 62, pushFar: 1 },
          BS:  { n: 'シャドウスライド',   s: 17,  a: 4, t: 48, d: 700,  r: 0.44,  h: 'l', g: -16, v: 0,  kd: 77, mv: 4.2, projInv: 24, lowSlide: 1, crossupGuard: 1, exC: 1 },
          XN:  { n: 'EXブーメランストック', s: 5, a: 0, t: 16, stockMax: 1 },
          XF:  { n: 'EXブーメランスロー',         s: 6,  a: 0,  t: 12, fb: 's_boom_ex', needStock: 1 },
          XD:  { n: 'EXエナジーソウ', s: 20, a: 20,  t: 56, d: 750, r: 1.15, th: 1, thType: 'drain', cmd: 1, steal: 1.5, hitStockMax: 1, hitLvAdd: 1, pushFar: 1, kd: 65, mv: 10, mvEnd: 20, armor: 1, armorStart: 5, upperArmor: 1 },
          XB:  { n: 'EXシャドウスライド',         s: 6,  a: 20, t: 30, d: 950,  r: 1.8,  h: 'l', g: -8,  v: 0,  kd: 92, mv: 9.5, projInv: 24, lowSlide: 1, crossupGuard: 1 },
          GB:  { n: 'ロングブレイカー(GB)',       s: 28, a: 3,  t: 54, d: 1000, r: 2.3,  h: 'h', kd: 95,  gb: 60, exC: 1, armor: 2 },
          SUP: { n: 'カオス・ジェネレーター',     s: 1,  a: 0,  t: 18, inv: 18, chaos: 1 },
          T:   { n: '投げ',                       s: 5,  a: 3,  t: 35, d: 1000, r: .3,   th: 1, thType: 'slam', kd: 60 },
          REV: { n: '無敵切り返し',               s: 1,  a: 6,  t: 40, d: 0,    r: 1.9,  h: 'h', inv: 44, rev: 1 }
        }
      },
      {
        id: 3, name: '修羅キャラ', role: '近中距離ラッシュ・コマンド特化', spd: 4.6, maxHp: 9000, col: '#ff922b',
        chKey: 'NS', chTo: 'NSM', superName: '滅殺・天衝', gbName: '砕岩掌', hasCmd: 1,
        M: {
          NP:  { n: '剛拳',                 s: 7,  a: 3,  t: 28, d: 1150, r: 0.7,  h: 'h', g: -5,  v: 3,  c: 1 },
          FP:  { n: '兜割り',         s: 12, a: 3,  t: 36, d: 900,  r: 0.85, h: 'm', g: -3,  v: 3,  c: 1 },
          DP:  { n: '疾風突き',             s: 4,  a: 2,  t: 12, d: 380,  r: 0.55, h: 'h', g: -2,  v: 5,  c: 1, rapid: 1 },
          BP:  { n: '剛烈双拳',    s: 15, a: 3,  t: 44, d: 1050, r: 0.78, h: 'h', g: -5,  v: 6,  c: 1, mv: 2.0, mvEnd: 24, lightPush: 1, doublePunch: 1, hit2: { s: 24, a: 4, d: 1350, r: 0.9, h: 'h', g: -4, v: 5 } },
          NK:  { n: '双旋廻し蹴り',    s: 6,  a: 3,  t: 31, d: 500,  r: 1.05, h: 'h', g: -1,  v: 5,  mv: 2.4, mvEnd: 20, lightPush: 1, spinDoubleKick: 1, hit2: { s: 15, a: 3, d: 650, r: 0.85, h: 'h', g: -1, v: 5, lightPush: 1 } },
          FK:  { n: '踏み込み蹴り',         s: 8,  a: 3,  t: 30, d: 1050, r: 0.6,  h: 'h', g: 0,   v: 4,  mv: 2.2 },
          DK:  { n: '薙ぎ払い',             s: 7,  a: 3,  t: 33, d: 800,  r: 1.26, h: 'l', g: -6,  v: 0,  kd: 95 },
          BK:  { n: '昇天脚',         s: 8,  a: 5,  t: 29, d: 1000, r: 0.65, h: 'h', g: -4,  v: 3,  antiAir: 1, aaPartInv: 15, highAntiAirKick: 1 ,spinLaunch: 1},
          JP:  { n: 'ジャンプP',            s: 5,  a: 4,  t: 24, d: 1000, r: 1.0,  h: 'm', g: 4,  v: 14,  air: 1 },
          JK:  { n: 'ジャンプK',            s: 6,  a: 6,  t: 28, d: 800,  r: 0.73,  backR: 0.2, h: 'm', g: -3, v: 3, air: 1 },
          JDK: { n: '天墜脚',       s: 6,  a: 18, t: 28, d: 950,  r: 0.65,  h: 'm', g: 2,   v: 6,  air: 1, dive: 1 },
          NS:  { n: '焔波',                 s: 11, a: 0,  t: 32, fb: 'a_norm', exC: 1 },
          NSM: { n: '業炎波',         s: 2,  a: 0,  t: 16, fb: 'a_flame', exC: 1 },
          AS:  { n: '空裂波',               s: 8,  a: 0,  t: 26, fb: 'a_air', air: 1 },
          FS:  { n: '昇焔拳',               s: 4,  a: 10, t: 54, d: 1350, r: 1.1,  h: 'h', g: -32, v: 0,  kd: 110, up: 1, aaInv: 11 ,exC: 1,spinLaunch: 1, spinVy: -1.0, spinVx: 1.75},
          DS:  { n: '影歩',       s: 1,  a: 0,  t: 34, mv: 5.5, strikeInv: 8, projInv: 8, crossupGuard: 1, ghost: 1 },
          BS:  { n: '旋風脚',               s: 11, a: 12, t: 50, d: 800, r: 0.3, h: 'h', g: -18, v: 0,  kd: 85,  mv: 18, mvAfterStart: 1, exC: 1, spinKick: 1, floatY: -45, spinLaunch: 1, spinVy: -6.8, spinVx: 0.85, legProjInv: 23 },
          XN:  { n: 'EX焔波',               s: 7,  a: 0,  t: 22, fb: 'a_ex' },
          XF:  { n: 'EX昇焔拳',             s: 3,  a: 10, t: 58, d: 1700, r: 1.15, h: 'h', g: -40, v: 0,  kd: 135, up: 1, inv: 14 ,exC: 1,spinLaunch: 1, spinVy: -10.0, spinVx: 2.15},
          XD:  { n: 'EX影歩',               s: 1,  a: 0,  t: 20, mv: 10.5, inv: 18, crossupGuard: 1, ghost: 1 },
          XB:  { n: 'EX旋風脚',             s: 8,  a: 14, t: 42, d: 1300, r: 1.1,  h: 'h', g: -14, v: 0,  kd: 100, mv: 6.8, mvAfterStart: 1, spinKick: 1, floatY: -70, spinLaunch: 1, spinVy: -7.7, spinVx: 0.7, legProjInv: 22 },
          XAS: { n: 'EX空裂波',             s: 6,  a: 0,  t: 22, fb: 'a_air_ex', air: 1 },
          GB:  { n: '砕岩掌(GB)',           s: 26, a: 3,  t: 52, d: 1000, r: 1.6,  h: 'h', kd: 95,  gb: 60, mv: 1.6, armor: 2 },
          SUP: { n: '滅殺・天衝',           s: 5,  a: 14, t: 52, d: 3900, r: 1.25, th: 1, thType: 'shun', cmd: 1, inv: 16, mv: 14, mvAfterStart: 1, kd: 75 },
          T:   { n: '投げ',                 s: 5,  a: 3,  t: 35, d: 1100, r: .85,  th: 1, thType: 'slam', kd: 55 },
          REV: { n: '無敵切り返し',         s: 1,  a: 6,  t: 40, d: 0,    r: 1.9,  h: 'h', inv: 40, rev: 1 }
        }
      },
      {
        id: 4, name: '疾風キャラ', role: '高速ダッシュ・当て身・間合い操作', spd: 1.6, maxHp: 10000, col: '#38d9a9',
        chKey: 'FS', chTo: 'FSM', superName: 'テンペスト・ブレイク', gbName: 'ソニックブレイカー',
        M: {
          NP:  { n: 'ストレート',               s: 8,  a: 3,  t: 30, d: 950,  r: 0.6, h: 'h', g: -5,  v: 3,  c: 1 },
          FP:  { n: '振り下ろし(中段)',         s: 13, a: 3,  t: 36, d: 700,  r: 0.4,  h: 'm', g: -4,  v: 2,  c: 1 },
          DP:  { n: 'クイックジャブ',           s: 4,  a: 2,  t: 13, d: 300,  r: 0.5, h: 'h', g: -2,  v: 5,  c: 1, rapid: 1 },
          BP:  { n: 'アッパーエルボー(対空)',   s: 8,  a: 5,  t: 31, d: 800,  r: 1.1,  h: 'h', g: -5,  v: 3,  c: 1, antiAir: 1, aaPartInv: 15 },
          NK:  { n: 'サイドキック',             s: 8,  a: 3,  t: 30, d: 700,  r: 0.75,  h: 'h', g: 0,   v: 3 },
          FK:  { n: 'ステップミドル',           s: 11, a: 3,  t: 33, d: 850,  r: 0.6,  h: 'h', g: 1,   v: 3,  mv: 1.6 },
          DK:  { n: '足払い',                   s: 8,  a: 3,  t: 36, d: 650,  r: 0.97,  h: 'l', g: -5,  v: 0,  kd: 90 },
          BK:  { n: '引き蹴り',                 s: 10, a: 3,  t: 32, d: 650,  r: 1.15, h: 'h', g: 1,   v: 2,  mv: -1.6 },
          JP:  { n: 'ジャンプP',                s: 5,  a: 4,  t: 24, d: 850,  r: 1.0,  h: 'm', g: -4,  v: 4,  air: 1 },
          JK:  { n: 'ジャンプK',                s: 6,  a: 6,  t: 28, d: 600,  r: 0.75,  backR: 0.45, h: 'm', g: -3, v: 3, air: 1 },
          NS:  { n: '疾風ダッシュ',             s: 1,  a: 0,  toggleDash: 1, dashFwd: 8.2, dashBack: 6.8, dashDerive: { P: 'NSP', K: 'NSK', S: 'NSB' } },
          NSB: { n: 'ダッシュブレーキ',         s: 1,  a: 0,  t: 7, mv: -1.5, mvEnd: 3 },
          NSP: { n: '高速ダイビングプレス',     s: 19, a: 16,  t: 48, d: 1050, r: 1.5,  h: 'm', g: 3,  v: 10,  mv: 8.8, mvEnd: 18, divePress: 1, highDive: 1, divePeakY: -108, diveRise: 10, diveHold: 12 ,kd: 70},
          NSK: { n: 'エア・ダイブグラブ',       s: 19, a: 5,  t: 58, d: 1700, r: 1.45, th: 1, thType: 'diveGrab', cmd: 1, mv: 5.8, mvEnd: 18, highDive: 1, divePeakY: -108, diveRise: 10, diveHold: 12, kd: 75 },
          FS:  { n: 'フリッカー',               s: 6,  a: 1,  t: 32, d: 950,  r: 2.85, h: 'h', g: -8,  v: 3,  flicker: 1, exC: 1 , projClash: 1},
          FSM: { n: 'マグネットフリッカー', s: 2, a: 4, t: 30, d: 1200, r: 3.85, h: 'h', g: 4, v: 14, pullTo: 15, guardPull: 27, flicker: 1, exC: 1, projClash: 1 },
          DS:  { n: 'カウンターショック', s: 3, a: 6, t: 62, parry: 1, parryStart: 3, parryEnd: 9, parryTo: 'DSP' },
          DSP: { n: 'カウンター衝撃波',         s: 1,  a: 6,  t: 30, d: 1000, r: 2.2,  backR: 2.2, h: 'h', g: 0, v: 0, kd: 95, pushFar: 1, inv: 30, revWave: 1 },
          BS:  { n: 'ダブルニー',               s: 11, a: 4,  t: 48, d: 450,  r: 0.55, h: 'l', g: -3,  v: 4,  mv: 6.4, mvEnd: 22, lightPush: 1, doubleKnee: 1, exC: 1, hit2: { s: 18, a: 4, d: 550, r: 0.5, h: 'l', g: -3, v: 3 } },
          XN:  { n: 'EX疾風ダッシュ',           s: 1,  a: 0,   toggleDash: 1, dashFwd: 10.4, dashBack: 9.6, armor: 2, armorStart: 1, armorEnd: 91, dashDerive: { P: 'XNP', K: 'XNK', S: 'NSB' } },
          XNP: { n: 'EX高速ダイビングプレス',   s: 13, a: 6,  t: 34, d: 1250, r: 1.65, h: 'm', g: 5,   v: 16,  mv: 6.8, mvEnd: 15, divePress: 1, highDive: 1, divePeakY: -118, diveRise: 8, diveHold: 10 ,kd: 82},
          XNK: { n: 'EXエア・ダイブグラブ',     s: 13, a: 5,  t: 54, d: 2200, r: 1.55, th: 1, thType: 'diveGrab', cmd: 1, mv: 6.8, mvEnd: 15, highDive: 1, divePeakY: -118, diveRise: 8, diveHold: 10, kd: 82 },
          XF:  { n: 'EXフリッカー',             s: 6,  a: 3,  t: 28, d: 1350,  r: 3.55, h: 'h', g: 2,   v: 10, pullTo: 15, guardPull: 27, flicker: 1 },
          XD:  { n: 'EXカウンターショック', s: 0, a: 8, t: 58, parry: 1, parryStart: 0, parryEnd: 8, parryTo: 'XDP' },
          XDP: { n: 'EXカウンター衝撃波',       s: 1,  a: 6,  t: 28, d: 1350, r: 2.4,  backR: 2.4, h: 'h', g: 0, v: 0, kd: 115, pushFar: 1, inv: 28, revWave: 1 },
          XB:  { n: 'EXダブルニー',             s: 8,  a: 4,  t: 33, d: 600,  r: 0.95, h: 'l', g: 2,   v: 8,  mv: 8.8, mvEnd: 20, lightPush: 1, doubleKnee: 1, hit2: { s: 15, a: 4, d: 750, r: 0.6, h: 'l', g: 2, v: 6, spinLaunch: 1, spinVy: -3.8, spinVx: 0.75 } },
          GB:  { n: 'ソニックブレイカー(GB)',   s: 26, a: 3,  t: 52, d: 1000, r: 1.7,  h: 'h', kd: 95,  gb: 60, mv: 1.8, armor: 2 },
          SUP: { n: 'テンペスト・ブレイク',     s: 5,  a: 12, t: 58, d: 3800, r: 1.65, th: 1, thType: 'tempest', cmd: 1, kd: 85, inv: 16, mv: 16, mvAfterStart: 1 },
          T:   { n: '投げ',                     s: 5,  a: 3,  t: 35, d: 1000, r: 3,  th: 1, thType: 'slam', kd: 55 ,flicker: 1},
          REV: { n: '無敵切り返し',             s: 1,  a: 6,  t: 40, d: 0,    r: 1.9,  h: 'h', inv: 40, rev: 1 }
        }
      },
      {
        id: 5, name: '聖斧キャラ', fullName: 'メリル・ホープレイズ', title: '慈愛と断罪の聖斧執行官', role: '聖斧アーマー・回復・処刑', spd: 2.4, maxHp: 10500, col: '#f2c94c',
        chKey: 'NS', chTo: 'NSM', superName: 'ラスト・ジャッジメント', gbName: '破戒の断罪',
        M: {
          NP:  { n: '聖書ストレート',           s: 6,  a: 3,  t: 24, d: 850,  r: 0.55, h: 'h', g: -4,  v: 3,  c: 1, bibleAtk: 1 },
          FP:  { n: '聖書振り下ろし',     s: 14, a: 3,  t: 36, d: 750,  r: 0.35, h: 'm', g: -4,  v: 2,  c: 1, bibleAtk: 1 },
          DP:  { n: '聖書角打ち',               s: 4,  a: 2,  t: 13, d: 320,  r: 0.65, h: 'h', g: -2,  v: 5,  c: 1, rapid: 1, bibleAtk: 1 },
          BP:  { n: '懺悔の鐘',           s: 8,  a: 5,  t: 32, d: 850,  r: 1.25, h: 'h', g: -5,  v: 3,  c: 1, antiAir: 1, aaPartInv: 15, axeAtk: 1 , axeUpper: 1},
          NK:  { n: '聖斧・横薙ぎ',             s: 15, a: 8,  t: 57, d: 950,  r: 2.6, h: 'h', g: -8,  v: 3,  chip: 220, armor: 1, armorStart: 8, axeAtk: 1, axeSweep: 1,axeSlam: 1},
          FK:  { n: '大斧・叩きつけ',           s: 19, a: 8,  t: 54, d: 1150, r: 2.5, h: 'h', g: -6,  v: 5,  mv: 1.4, mvEnd: 18, chip: 320, armor: 1, armorStart: 5, axeAtk: 1, axeSlam: 1 },
          DK:  { n: '低空刈り払い',             s: 16, a: 8,  t: 48, d: 800,  r: 2.5, h: 'l', g: -7,  v: 0,  kd: 95, axeAtk: 1, axeLow: 1 },
          BK:  { n: '柄突き・距離離し',         s: 11, a: 6,  t: 58, d: 750,  r: 2.85, h: 'h', g: -10,  v: 3,  mv: -1.6, pushFar: 1, axeAtk: 1,axeSlam: 1 },
          JP:  { n: '空中聖書打ち',             s: 5,  a: 6,  t: 24, d: 850,  r: 1.0,  h: 'm', g: -4,  v: 4,  air: 1, bibleAtk: 1 },
          JK:  { n: '空中大斧落とし',           s: 28,  a: 8, t: 40, d: 1950,  r: 2.65,  h: 'm', g: 10,   v: 26,  air: 1, dive: 1,axeAtk: 1,axeSlam: 1,armor: 1, armorStart: 15},
          NS:  { n: '断罪の片手薙ぎ',           s: 18, a: 8,  t: 56, d: 1150, r: 2.75, h: 'h', g: -7,  v: 0,  kd: 92, pushFar: 1, chip: 420, armor: 1, armorStart: 4, exC: 1, axeAtk: 1, axeSweep: 1 ,axeSlam: 1},
          NSM: { n: '大審判・一閃',             s: 10, a: 13,  t: 38, d: 2850, r: 2.95, h: 'h', g: 6,  v: 0,  mv: 14.8, mvEnd: 12, kd: 115, spinLaunch: 1, spinVy: -8.6, spinVx: 1.1, chip: 750, armor: 2, armorStart: 0, exC: 1, axeAtk: 1, axeUpper: 1 },
          FS:  { n: '慈悲の鉄槌(中段)',         s: 24, a: 4,  t: 58, d: 1150, r: 2.55, h: 'm', g: -10,  v: 6,  mv: 3.2, mvEnd: 20, chip: 380, armor: 1, armorStart: 5, projInv: 18, exC: 1, axeAtk: 1, axeSlam: 1 },
          DS:  { n: 'ヒーリング(聖光の祈り)',   s: 26, a: 0,  t: 56, heal: 250, pray: 1 },
          BS:  { n: '贖罪の斬り上げ(対空)',     s: 14,  a: 9,  t: 62, d: 1850, r: 1.65, h: 'h', g: -28, v: 0,  kd: 105, up: 1, aaInv: 12, axeAtk: 1 },
          XN:  { n: 'EX断罪の片手薙ぎ',         s: 11, a: 9,  t: 38, d: 1500, r: 3.65, h: 'h', g: -4,  v: 0,  kd: 110, pushFar: 1, mv: 3.4, mvEnd: 12, chip: 560, armor: 2, armorStart: 1, axeAtk: 1, axeSweep: 1 },
          XF:  { n: 'EX慈悲の鉄槌(中段)',       s: 15, a: 8,  t: 40, d: 1400, r: 3.0,  h: 'm', g: -5,  v: 0,  kd: 95, mv: 4.6, mvEnd: 15, chip: 500, armor: 2, armorStart: 1, projInv: 15, spinLaunch: 1, spinVy: -6.9, spinVx: 0.65, axeAtk: 1, axeSlam: 1 },
          XD:  { n: 'EXヒーリング(聖光衝撃)',   s: 10, a: 6,  t: 30, d: 0,  r: 1.95, backR: 1.95, h: 'h', g: -10, v: 0, kd: 75, pushFar: 1, heal: 1000, pray: 1, armor: 1, armorStart: 3, armorEnd: 6, revWave: 1 },
          XB:  { n: 'EX贖罪の斬り上げ',         s: 10,  a: 10, t: 56, d: 2200, r: 2.75, h: 'h', g: -36, v: 0,  kd: 125, up: 1, inv: 14, axeAtk: 1 },
          GB:  { n: '破戒の断罪(GB)',           s: 26, a: 3,  t: 52, d: 1000, r: 2.1,  h: 'h', kd: 95,  gb: 60, mv: 1.6, armor: 2, axeAtk: 1, axeSlam: 1 },
          SUP: { n: 'ラスト・ジャッジメント',   s: 7,  a: 10, t: 58, d: 4000, r: 2.35, h: 'h', g: -32, v: 0,  kd: 105, inv: 16, mv: 9, mvAfterStart: 1, chip: 800, superLock: 'guillotine', axeAtk: 1, axeSweep: 1 },
          T:   { n: '投げ',                     s: 5,  a: 3,  t: 35, d: 1000, r: .95,  th: 1, thType: 'slam', kd: 55 },
          REV: { n: '無敵切り返し',             s: 1,  a: 6,  t: 40, d: 0,    r: 1.9,  h: 'h', inv: 40, rev: 1 }
        }
      },
      {
        id: 6, name: '進化キャラ', fullName: 'ミメシス・クローヴ', title: '人類を見下す禁忌の進化者(ネオ・サピエンス)', role: '自由模倣カスタム・完全進化(12秒覚醒)', spd: 3.2, maxHp: 8000, col: '#00e5ff',
        chKey: 'NS', chTo: 'NSM', superName: '完全進化', gbName: '模倣ブレイク', isNeo: 1,
        M: {
          NP:  { n: '模倣ブロー',               s: 14, a: 3,  t: 42, d: 1000, r: 1.1,  h: 'h', g: -8,  v: 2,  c: 1 },
          FP:  { n: '模倣フック',               s: 13, a: 3,  t: 38, d: 650,  r: 0.7,  h: 'm', g: -4,  v: 2,  c: 1 },
          DP:  { n: '模倣ジャブ',               s: 4,  a: 2,  t: 14, d: 300,  r: 0.5,  h: 'h', g: -3,  v: 4,  c: 1, rapid: 1 },
          BP:  { n: '模倣アッパー',             s: 9,  a: 3,  t: 30, d: 850,  r: 0.8,  h: 'h', g: -6,  v: 0,  kd: 120, c: 1 },
          NK:  { n: '模倣ミドル',               s: 8,  a: 3,  t: 32, d: 600,  r: 0.96, h: 'h', g: 1,   v: 3 },
          FK:  { n: '模倣前蹴り',               s: 13, a: 3,  t: 35, d: 800,  r: 1.2,  h: 'h', g: 1,   v: 3 },
          DK:  { n: '模倣ローキック',           s: 9,  a: 3,  t: 38, d: 600,  r: 1.3,  h: 'l', g: 1,   v: 0,  kd: 80 },
          BK:  { n: '模倣スライディング',       s: 14, a: 6,  t: 34, d: 600,  r: 1.05, h: 'l', g: 1,   v: 0,  kd: 110, mv: -2 },
          JP:  { n: 'ジャンプP',                s: 5,  a: 4,  t: 24, d: 850,  r: .95,  h: 'm', g: 4,   v: 14, air: 1 },
          JK:  { n: 'ジャンプK',                s: 7,  a: 6,  t: 28, d: 550,  r: 0.7,  backR: 0.25, h: 'm', g: 3, v: 13, air: 1 },
          NS:  { n: '地上弾',                   s: 15, a: 0,  t: 42, fb: 'z_norm' },
          NSM: { n: 'メガ・キャノン',           s: 1,  a: 0,  t: 12, fb: 'z_mega' },
          FS:  { n: 'ライジングアッパー',       s: 5,  a: 10, t: 65, d: 1000, r: 0.2,  h: 'h', g: -40, v: 0,  kd: 135, up: 1, aaInv: 12 },
          DS:  { n: 'エア・シューター',         s: 15, a: 0,  t: 30, fb: 'z_air', hop: 1 },
          BS:  { n: 'エナジーナックル',         s: 23, a: 5,  t: 29, d: 1000, r: 1.6,  h: 'h', g: 5,   v: 10, chip: 800, projClash: 1 },
          XN:  { n: 'EX地上弾',                 s: 5,  a: 0,  t: 16, fb: 'z_ex' },
          XF:  { n: 'EXライジングアッパー',     s: 3,  a: 10, t: 60, d: 1300, r: 1.25, h: 'h', g: -44, v: 0,  kd: 165, up: 1, inv: 14, wallBounceAa: 1 },
          XD:  { n: 'EXエア・シューター',       s: 9,  a: 0,  t: 25, fb: 'z_air_ex', hop: 1 },
          XB:  { n: 'EXエナジーナックル',       s: 6,  a: 8,  t: 22, d: 1300, r: 1.85, h: 'h', g: 11,  v: 22, chip: 1040, projClash: 1 },
          GB:  { n: 'ショックブロー(GB)',       s: 28, a: 3,  t: 54, d: 1000, r: 1.5,  h: 'h', kd: 95,  gb: 60, armor: 2 },
          SUP: { n: '完全進化',                 s: 1,  a: 0,  t: 9, inv: 9, neoEvo: 1 },
          T:   { n: '投げ',                     s: 5,  a: 3,  t: 35, d: 1000, r: .3,   th: 1, thType: 'slam', kd: 55 },
          REV: { n: '無敵切り返し',             s: 1,  a: 6,  t: 40, d: 0,    r: 1.9,  h: 'h', inv: 40, rev: 1 }
        }
      }];
    // フルネーム・二つ名メタデータ（ストーリー＆UI表示用）
    const CHAR_LORE_META = [
      { fullName: 'ニコラス・ストライフ', title: '蒼き照準の兵器人間', city: 'タナヴェ／ノヴェム', faction: '中央政府' },
      { fullName: 'ロベル・ルイーダ',     title: '鎖を引きちぎる紅蓮の拳', city: 'タナヴェ下町スラム', faction: '反抗・脱走' },
      { fullName: 'ノクス・ナイブス',     title: '教会の闇から這い出た刃の蒐集家', city: 'セムバ暗部', faction: '離反・異端' },
      { fullName: 'セツナ・ジン',         title: '滅びし辺境より来たる紅蓮の鬼神', city: '霧の辺境プテム', faction: '古流「焔流」' },
      { fullName: 'アベリル・ゼファー',   title: '貴族街を嗤う音速の運び屋', city: '商業都市ガスタ', faction: '裏社会の運び屋' },
      { fullName: 'メリル・ホープレイズ', title: '慈愛と断罪の聖斧執行官', city: '宗教都市セムバ大聖堂', faction: '教会最高戦力' },
      { fullName: 'ミメシス・クローヴ',   title: '人類を見下す禁忌の進化者(ネオ・サピエンス)', city: '鋼鉄都市ノヴェム地下実験棟', faction: '中央政府（人体実験主任）' }
    ];
    for (const c of CHARS) {
      if (CHAR_LORE_META[c.id]) Object.assign(c, CHAR_LORE_META[c.id]);
      for (const k in c.M) c.M[k].k = k;
    }

    /* ╔═════════════════════════════════════════════════════════════════════╗
       ║ 【調整】飛び道具（const FBS）— 凡例                               ║
       ╚═════════════════════════════════════════════════════════════════════╝
         pwr : 弾の強さ。飛び道具同士がぶつかると、pwr が小さい方が消える（同じなら相殺）
         d   : ダメージ        h : 高さ判定(h/m/l)       g : ガード時の有利不利    v : ヒット時の有利
         kd  : ダウンさせる場合のダウン時間基準           spd : 弾の速度(px/F)      vy : 斜め下へ飛ぶ速度
         rad : 弾の当たり判定の半径(px)                   col : 色
         one : 1 = 画面に同時に1個まで（弾キャラのみ。特殊キャラは対象外）  twice: 1 = 少し後にもう1発
         beam: 1 = ビーム(超必殺)          boom: 1 = ブーメラン(行って戻る)
         retSpd: ブーメランの戻る速度      maxLife: ブーメランが戻り始めるまでのフレーム
         gDrain: ガードされた時に相手のゲージを減らす量   chip: ガードされても削れるダメージ
    */
    const FBS = {
      z_norm:    { pwr: 1, d: 700,  h: 'h', g: 20, v: 32, spd: 10.2, rad: 10, col: '#ffb347', one: 1, chip: 350 },
      z_ex:      { pwr: 2, d: 1000, h: 'h', g: 30, v: 32, kd: 70, spd: 30,   rad: 12, col: '#6fe3ff', twice: 1, chip: 500 },
      z_mega:    { pwr: 3, d: 1050, h: 'h', g: 50, v: 36, spd: 3.8,   rad: 22, col: '#ff7a45', one: 1, chip: 525 },
      z_air:     { pwr: 1, d: 700,  h: 'l', g: 15, v: 28, spd: 6,    vy: 5,   rad: 10, col: '#ffb347', one: 1, chip: 350 },
      z_air_ex:  { pwr: 2, d: 850,  h: 'm', g: 30, v: 50, spd: 7.5,  vy: 5.4, rad: 11, col: '#6fe3ff', twice: 1, chip: 425 },
      z_sup:     { pwr: 10, d: 3000, h: 'h', g: 30, v: 0,  kd: 68, spd: 28,   rad: 26, col: '#4aa3ff', beam: 1, chip: 1500 },
      s_boom:    { pwr: 0, useLvPwr: 1, minPwr: 0, d: 550,  h: 'h', g: 16, v: 22, spd: 3,    retSpd: 4.2, maxLife: 74, rad: 11, col: '#c07aff', boom: 1, gDrain: .1, chip: 0 },
      s_boom_ex: { pwr: 0, useLvPwr: 1, minPwr: 1, d: 750,  h: 'h', g: 18, v: 24, spd: 5.8,  retSpd: 5.0, maxLife: 74, rad: 14, col: '#ff77e9', boom: 1, gDrain: .2, chip: 0 },
      s_boom_chg:{ pwr: 0, useLvPwr: 1, minPwr: 2, d: 800,  h: 'h', g: 24, v: 28, spd: 5.2,  retSpd: 4.5, maxLife: 74, rad: 16, col: '#ffe250', boom: 1, gDrain: .35, chip: 0 },
      s_chaos_m: { pwr: 0, useLvPwr: 1, minPwr: 2, d: 800,  h: 'm', g: 14, v: 18, spd: 6.4,  rad: 12, col: '#ff6b9d', chip: 0 },
      s_chaos_l: { pwr: 0, useLvPwr: 1, minPwr: 2, d: 800,  h: 'l', g: 14, v: 18, spd: 6.4,  rad: 12, col: '#5ce1e6', chip: 0 },
      a_norm:    { pwr: 1, d: 800,  h: 'h', g: 16, v: 29, spd: 8.5,  rad: 10, col: '#ff922b', one: 1, maxDist: 100 },
      a_flame:   { pwr: 2, d: 1300, h: 'h', g: 30, v: 0,  kd: 80, spd: 10.5, rad: 15, col: '#ff4d4d', one: 1, chip: 100 },
      a_ex:      { pwr: 2, d: 1100, h: 'h', g: 26, v: 30, kd: 70, spd: 13,   rad: 12, col: '#ffd34d', twice: 1, maxDist: 380 },
      a_air:     { pwr: 1, d: 750,  h: 'm', g: 12, v: 20, spd: 6.5,  vy: 5.2, rad: 9,  col: '#ff922b', one: 1 },
      a_air_ex:  { pwr: 2, d: 950,  h: 'm', g: 22, v: 34, spd: 7.5,  vy: 5.6, rad: 11, col: '#ffd34d', twice: 1 }
    };

    /* =========================================================================
       ネオ・サピエンス（ミメシス・クローヴ / id: 6）カスタム構成＆動的わざ合成システム
       ・ボディ（0〜5の6キャラから1体）：体力80%・通常技・ジャンプ攻撃(天墜脚含む)・歩き速度・GB・投げ
       ・SP技（NS / FS / DS / BS の4枠）：0〜5の同コマンド技から自由に選択（EX版・派生技・タメ派生が自動付属）
       ・模倣技の威力は 80%（超必殺「完全進化」12秒＝720F の間はペナルティ解除＋1.2倍、6技ダウン無効、補正下限1%）
       ・修羅のコマンド技(hasCmd)は対象外（簡易SP入力のみで発動）
       ========================================================================= */
    const NEO_CID = 6;
    const NEO_EVO_FRAMES = 720;     // 12秒（60fps × 12s = 720F）
    const NEO_MIMIC_MUL = 0.8;      // 通常時の模倣ダメージ・回復80%ペナルティ
    const NEO_EVO_MUL = 1.2;        // 完全進化中のダメージ・回復1.2倍（ペナルティ解除後100%に対して1.2倍）
    const NEO_EVO_MIN_SCALE = 0.01; // 完全進化中のコンボ補正下限 1%

    const NEO_SLOT_BUNDLES = {
      NS: ['NS', 'XN', 'NSM', 'NSP', 'NSK', 'NSB', 'XNP', 'XNK'],
      FS: ['FS', 'XF', 'FSM'],
      DS: ['DS', 'XD', 'DSP', 'XDP'],
      BS: ['BS', 'XB', 'BSP', 'BSK', 'XBSP', 'XBSK']
    };
    const NEO_BODY_KEYS = ['NP', 'NPM', 'FP', 'DP', 'BP', 'NK', 'FK', 'DK', 'BK', 'JP', 'JK', 'JDK', 'GB', 'T', 'REV'];

    function mkDefaultNeoCfg() {
      return { body: 0, NS: 0, FS: 1, DS: 4, BS: 3 };
    }
    function sanitizeNeoCfg(raw) {
      const clampBase = (v, def) => {
        const n = Number(v);
        return (Number.isInteger(n) && n >= 0 && n <= 5) ? n : def;
      };
      const r = (raw && typeof raw === 'object') ? raw : {};
      return {
        body: clampBase(r.body, 0),
        NS:   clampBase(r.NS !== undefined ? r.NS : r.ns, 0),
        FS:   clampBase(r.FS !== undefined ? r.FS : r.fs, 1),
        DS:   clampBase(r.DS !== undefined ? r.DS : r.ds, 4),
        BS:   clampBase(r.BS !== undefined ? r.BS : r.bs, 3)
      };
    }
    const NEO_CFG = {
      p1: mkDefaultNeoCfg(),
      p2: { body: 1, NS: 3, FS: 5, DS: 2, BS: 4 }
    };
    const NET_NEO = { p1: null, p2: null };
    try {
      const savedNeo = JSON.parse(localStorage.getItem('fgt2d_neo_cfg') || 'null');
      if (savedNeo && typeof savedNeo === 'object') {
        if (savedNeo.p1) NEO_CFG.p1 = sanitizeNeoCfg(savedNeo.p1);
        if (savedNeo.p2) NEO_CFG.p2 = sanitizeNeoCfg(savedNeo.p2);
      }
    } catch (e) { }
    function saveNeoCfg() {
      try { localStorage.setItem('fgt2d_neo_cfg', JSON.stringify(NEO_CFG)); } catch (e) { }
    }
    function getNeoSlotCfg(side) {
      const key = side === 2 ? 'p2' : 'p1';
      NEO_CFG[key] = sanitizeNeoCfg(NEO_CFG[key]);
      return NEO_CFG[key];
    }

    const _neoBuildCache = new Map();
    function buildNeoProfile(rawCfg) {
      const cfg = sanitizeNeoCfg(rawCfg);
      const sig = `${cfg.body}_${cfg.NS}_${cfg.FS}_${cfg.DS}_${cfg.BS}`;
      if (_neoBuildCache.has(sig)) return _neoBuildCache.get(sig);

      const bodyChar = CHARS[cfg.body] || CHARS[0];
      const maxHp = Math.round((bodyChar.maxHp || 10000) * 0.8);
      const spd = bodyChar.spd;
      const M = {};
      const chMap = {};

      // 1. ボディ技（通常技・ジャンプ攻撃・天墜脚・GB・投げ・切り返し）のコピー
      for (const k of NEO_BODY_KEYS) {
        if (bodyChar.M[k]) {
          M[k] = Object.assign({}, bodyChar.M[k], { k, _srcCid: cfg.body });
        }
      }
      if (bodyChar.chKey === 'NP' && bodyChar.M.NPM) {
        chMap.NP = 'NPM';
      }

      // 2. SP 4枠（NS / FS / DS / BS）＋EX版＋派生技＋タメ派生のコピー
      const slotAssign = [
        ['NS', cfg.NS],
        ['FS', cfg.FS],
        ['DS', cfg.DS],
        ['BS', cfg.BS]
      ];
      for (const [slotKey, srcCid] of slotAssign) {
        const srcChar = CHARS[srcCid] || CHARS[0];
        const keys = NEO_SLOT_BUNDLES[slotKey];
        for (const k of keys) {
          if (srcChar.M[k]) {
            M[k] = Object.assign({}, srcChar.M[k], { k, _srcCid: srcCid });
          }
        }
        if (srcChar.chKey === slotKey && srcChar.chTo && M[srcChar.chTo]) {
          chMap[slotKey] = srcChar.chTo;
        }
      }

      // 3. 超必殺技「完全進化」（固定）
      M.SUP = Object.assign({}, CHARS[NEO_CID].M.SUP, { k: 'SUP', _srcCid: NEO_CID });

      // ブーメランストックを使う技があるか判定
      const usesBoom = (cfg.NS === 2 || cfg.FS === 2 || cfg.DS === 2);
      const hasStockBuilder = (cfg.NS === 2 || cfg.DS === 2); // NSまたはDSがノクスなら自力補充あり

      const prof = {
        sig,
        cfg,
        maxHp,
        spd,
        M,
        chMap,
        gbName: (M.GB && M.GB.n) || 'ショックブロー(GB)',
        superName: '完全進化',
        usesBoom,
        initStock: usesBoom ? (hasStockBuilder ? 1 : 4) : 0
      };
      _neoBuildCache.set(sig, prof);
      return prof;
    }

    function getMoveTable(p) {
      if (p && p.cid === NEO_CID && p.neoProf) return p.neoProf.M;
      return CHARS[p ? p.cid : 0].M;
    }
    function getMoveSrcCid(p, m) {
      if (m && m._srcCid !== undefined) return m._srcCid;
      return p ? p.cid : 0;
    }
    function getChargeTargetKey(p, key) {
      if (!p) return null;
      if (p.cid === NEO_CID && p.neoProf) return p.neoProf.chMap[key] || null;
      const C0 = CHARS[p.cid];
      return (C0 && C0.chKey === key) ? C0.chTo : null;
    }
    function fighterUsesBoomStock(p) {
      if (!p) return false;
      if (p.cid === 2) return true;
      return !!(p.cid === NEO_CID && p.neoProf && p.neoProf.usesBoom);
    }
    function getAtkDmgMul(p) {
      if (!p || p.cid !== NEO_CID) return 1;
      return (p.evoT > 0) ? NEO_EVO_MUL : NEO_MIMIC_MUL;
    }
    function formatNeoSummary(rawCfg, shortMode) {
      const c = sanitizeNeoCfg(rawCfg);
      const sName = id => (CHARS[id] ? CHARS[id].name.replace('キャラ', '') : '?');
      if (shortMode) {
        return `体:${sName(c.body)} / 5S:${sName(c.NS)} 6S:${sName(c.FS)} 2S:${sName(c.DS)} 4S:${sName(c.BS)}`;
      }
      const bChar = CHARS[c.body] || CHARS[0];
      const hp80 = Math.round((bChar.maxHp || 10000) * 0.8);
      return `ボディ:${bChar.name}(HP ${hp80}) ／ 5SP:${CHARS[c.NS].M.NS.n} ／ 6SP:${CHARS[c.FS].M.FS.n} ／ 2SP:${CHARS[c.DS].M.DS.n} ／ 4SP:${CHARS[c.BS].M.BS.n}`;
    }

    let cSel = [0, 1];
    const mk = (x, cid, neoCfgOverride) => {
      const isNeo = (cid === NEO_CID);
      const neoProf = isNeo ? buildNeoProfile(neoCfgOverride || NEO_CFG.p1) : null;
      const mh = isNeo ? neoProf.maxHp : (CHARS[cid].maxHp || 10000);
      return {
        x, y: 0, vy: 0, vx: 0, jx: 0, f: 1, hp: mh, rhp: mh, maxHp: mh, g: 0, s: 'i', t: 0, dnMax: 50, supCd: 0, m: null, fr: 0, cmb: 0,
        cid, c: CHARS[cid].col, fb: 0, n: '', cr: 0, gd: 0, inL: 0, inR: 0, hit: 0, gw: 0, airUsed: 0, airFbUsed: 0,
        stock: cid === 2 ? 1 : (isNeo ? neoProf.initStock : 0), boomLv: 0, bkTap: 0, prevBk: 0, thWin: 0, thBy: null, thM: null, thDir: 1,
        thType: 'slam', thDur: 28, thTarget: null, thBaseX: 0, thStartX: 0, thStartY: 0, thEndX: 0, fbFired: 0,
        chaosQ: 0, chaosT: 0, chaosIdx: 0, pop: '', popT: 0, w: 0, cf: 0,
        cd: 0, dn: 0, cs: 0, pun: false, lsid: 0, cmbSids: [], mid: 0, twT: 0, twK: '', twSid: 0, chaosSid: 0, wakeupBuf: null, spinHits: 0, spinKd: 0, spinStun: 0, exGlow: 0,
        armLeft: 0, armFlash: 0, cmdBonus: 0, justWoke: 0, dirHist: [], shunSeq: [], pend: [],
        pullAnimT: 0, pullAnimMax: 12, pulledT: 0, pulledMax: 10, pulledFromX: 0, pulledToX: 0,
        crossDive: 0, crossDir: 1,
        neoCfg: isNeo ? neoProf.cfg : null,
        neoProf: neoProf,
        evoT: 0
      };
    };
    const mkAiState = () => ({
      t: 0, a: 'x', f: 0,
      plan: 'neutral', planT: 0, mixIdx: 0,
      chargeGoal: 0, bstepSeq: 0, dashGoal: '', dashBack: 0,
      seenMid: -1, reactAct: '', seenFbSid: -1, fbAct: '',
      seenAir: 0, airAct: '', seenThrow: 0, techAct: 0,
      seenWake: 0, wakeAct: '', seenOki: 0, okiAct: '',
      seenComboMid: -1, fbSpam: 0, fbSpamDec: 0
    });
    let P = mk(210, 0), E = mk(430, 1);
    let fbs = [], sparks = [], ph = 0, pt = 0, msg = '', rw = [0, 0], ai = mkAiState(), FR = 0, pnT = 0, cutT = 0, cutTxt = '', cutCol = '#fff', cutSide = 0, cutCid = 0, goT = 0, koSlowT = 0, endType = '', winSide = -1;
    let T = TUNE.roundFrames, HS = 0, SHK = 0, SID = 0;

    function canSuper(p) { return p.g >= 4 && p.supCd <= 0 }
    // 特殊キャラ(id:2)の弾レベルによる成長補正（歩き速度+1/Lv、被ダメージ 1.0→0.9→0.8→0.7倍）
    const SPECIAL_DEF_DMG_MUL = [1, 0.9, 0.8, 0.7];
    function getDefDmgMul(p) {
      if (!p || !fighterUsesBoomStock(p)) return 1;
      if (p.cid !== 2 && !(p.cid === NEO_CID && p.boomLv > 0)) return 1;
      const lv = Math.min(3, Math.max(0, p.boomLv || 0));
      return SPECIAL_DEF_DMG_MUL[lv];
    }
    function getWalkSpd(p) {
      let spd = (p.cid === NEO_CID && p.neoProf) ? p.neoProf.spd : CHARS[p.cid].spd;
      if (p.cid === 2 || (p.cid === NEO_CID && p.boomLv > 0)) spd += Math.min(3, Math.max(0, p.boomLv || 0));
      if (p.cid === NEO_CID && p.evoT > 0) spd += 1.2;
      return spd;
    }

    const mkInp = () => ({ l: 0, r: 0, u: 0, d: 0, pr: {}, h: {}, buf: [] });
    const LOC = mkInp(), LOC2 = mkInp(), I = mkInp(), CI = mkInp();
    const BTN_KEYS = ['P', 'K', 'S', 'T', 'X', 'SYS'];

    const CPU_LV_LABELS = {
      1: 'Lv.1 入門',
      2: 'Lv.2 弱',
      3: 'Lv.3 やや弱',
      4: 'Lv.4 普通',
      5: 'Lv.5 やや強',
      6: 'Lv.6 強',
      7: 'Lv.7 達人',
      8: 'Lv.8 最強'
    };
    const CPU_LV_SHORT = { 1: 'Lv.1', 2: 'Lv.2', 3: 'Lv.3', 4: 'Lv.4', 5: 'Lv.5', 6: 'Lv.6', 7: 'Lv.7', 8: 'Lv.8' };
    const LOCAL_VS = {
      active: 0,
      vsCpu: 1,
      modeAuto: 1,
      cpuLv: 4,
      c2: 1,
      c2Rand: 0,
      assign: 0,
      swapPads: 0,
      resLockT: 0
    };

    const TRN = {
      pos: 0, dummy: 0, guard: 0, rev: 0, tech: 0, counter: 0, autoHp: 1, gaugeMode: 1,
      infStock: 0, keyLog: 1, infoHud: 1, ctrl2P: 0, recState: 0, recLoop: 1,
      recData: [], recIdx: 0, recWait: 0, prev2Rec: 0, guardHitCnt: 0, randBlk: 0,
      prevES: 'i', maxComboDmg: 0, lastDmg: 0, lastScale: 100
    };

    const KEY_LOG = [];
    function pushKeyLog(inp) {
      if (NET.active || LOCAL_VS.active || !TRN.keyLog) return;
      const lr = inp.l && inp.r;
      const l = lr ? 0 : inp.l, r = lr ? 0 : inp.r;
      let dir = '・';
      if (inp.u && l) dir = '↖';
      else if (inp.u && r) dir = '↗';
      else if (inp.u) dir = '↑';
      else if (inp.d && l) dir = '↙';
      else if (inp.d && r) dir = '↘';
      else if (inp.d) dir = '↓';
      else if (l) dir = '←';
      else if (r) dir = '→';

      const bs = [];
      if (inp.h.P) bs.push('P');
      if (inp.h.K) bs.push('K');
      if (inp.h.S) bs.push('SP');
      if (inp.h.T) bs.push('投');
      if (inp.h.X) bs.push('EX');
      if (inp.h.SYS) bs.push('S');
      const sig = dir + '|' + bs.join('+');
      if (KEY_LOG.length && KEY_LOG[0].sig === sig) {
        if (KEY_LOG[0].frames < 999) KEY_LOG[0].frames++;
      } else {
        KEY_LOG.unshift({ sig, dir, btns: bs, frames: 1 });
        if (KEY_LOG.length > 12) KEY_LOG.pop();
      }
    }

