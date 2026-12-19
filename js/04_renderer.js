    /* =========================================================================
       軽量パーツ分割スプライト（256x256px テクスチャアトラス / 3倍解像度）
       assets/char0_zoner.webp(.png), char1_brawler, char2_trick を自動読込。
       画像が無いキャラは従来の棒人間で自動描画されます。
       ========================================================================= */
    const SPRITE_SCALE = 3;
    const SPRITE_ATLAS = {
      head:    { x: 0,   y: 0,   w: 80, h: 80,  px: 40, py: 44 },
      headAtk: { x: 84,  y: 0,   w: 80, h: 80,  px: 40, py: 44 },
      headDmg: { x: 168, y: 0,   w: 80, h: 80,  px: 40, py: 44 },
      torso:   { x: 0,   y: 84,  w: 72, h: 116, px: 36, py: 102, len: 90 },
      armUp:   { x: 76,  y: 84,  w: 40, h: 72,  px: 20, py: 12,  len: 45 },
      armLo:   { x: 120, y: 84,  w: 44, h: 76,  px: 22, py: 12,  len: 45 },
      legUp:   { x: 168, y: 84,  w: 40, h: 84,  px: 20, py: 12,  len: 57 },
      legLo:   { x: 212, y: 84,  w: 44, h: 84,  px: 18, py: 12,  len: 57 },
      proj:    { x: 80,  y: 176, w: 72, h: 72,  px: 36, py: 36 },
      projEx:  { x: 160, y: 176, w: 72, h: 72,  px: 36, py: 36 }
    };
    const CHAR_IMG_BASE = ['assets/char0_zoner', 'assets/char1_brawler', 'assets/char2_trick', 'assets/char3_shura', 'assets/char4_gale', 'assets/char5_sister', 'assets/char6_neo'];
    const SPRITES = [null, null, null, null, null, null, null];
    function makeNeoCutinDataUrl() {
      try {
        const cv = document.createElement('canvas');
        cv.width = 320; cv.height = 180;
        const g = cv.getContext('2d');
        g.imageSmoothingEnabled = false;
        // 深淵のバイオラボ背景グラデーション
        const bg = g.createLinearGradient(0, 0, 320, 180);
        bg.addColorStop(0, '#040a18');
        bg.addColorStop(0.55, '#09182e');
        bg.addColorStop(1, '#120826');
        g.fillStyle = bg;
        g.fillRect(0, 0, 320, 180);
        // 背景六角グリッド＆DNA二重らせんストランド
        g.strokeStyle = 'rgba(0,229,255,0.16)';
        g.lineWidth = 1;
        for (let x = 0; x < 320; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 180); g.stroke(); }
        for (let y = 0; y < 180; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(320, y); g.stroke(); }
        for (let i = 0; i < 36; i++) {
          const y = i * 5.2;
          const x1 = 56 + Math.sin(i * 0.34) * 24;
          const x2 = 56 - Math.sin(i * 0.34) * 24;
          g.strokeStyle = 'rgba(0,229,255,0.32)';
          g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke();
          g.fillStyle = '#00e5ff'; g.fillRect(x1 - 2, y - 2, 4, 4);
          g.fillStyle = '#c07aff'; g.fillRect(x2 - 2, y - 2, 4, 4);
        }
        // 背後発光ハロー
        const rg = g.createRadialGradient(168, 86, 8, 168, 86, 98);
        rg.addColorStop(0, 'rgba(0,229,255,0.42)');
        rg.addColorStop(0.6, 'rgba(124,58,237,0.16)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rg;
        g.fillRect(0, 0, 320, 180);
        // ミメシス・クローヴ ピクセルポートレート（白銀ハイカラー白衣＋冷酷な銀白髪＋シアン発光モノクルバイザー）
        const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x * 3, y * 3, w * 3, h * 3); };
        // ハイカラー白衣＆肩章
        px(34, 40, 44, 20, '#0d1322');
        px(32, 43, 48, 17, '#e6eef8');
        px(35, 43, 42, 17, '#f8fbff');
        px(47, 42, 18, 18, '#131b2e');
        px(38, 36, 7, 10, '#dce7f5');
        px(67, 36, 7, 10, '#c8d6ea');
        // 胸元のタナヴェ・生体コア＆シアン神経回路ライン
        px(53, 48, 6, 6, '#00e5ff');
        px(54, 49, 4, 4, '#ffffff');
        px(38, 46, 2, 12, '#00e5ff');
        px(72, 46, 2, 12, '#00e5ff');
        // 首・シャープな輪郭（冷白肌）
        px(51, 34, 10, 9, '#d8d5e2');
        px(46, 17, 20, 18, '#eceaf4');
        px(48, 35, 16, 3, '#dedbe8');
        px(51, 38, 10, 2, '#cbc7d8');
        px(46, 19, 3, 14, '#cbc7d8');
        // 銀白のアシンメトリー長髪・前髪
        px(43, 8, 26, 10, '#cbd5e1');
        px(46, 6, 20, 5, '#f1f5f9');
        px(41, 13, 6, 22, '#94a3b8');
        px(43, 14, 4, 18, '#e2e8f0');
        px(65, 13, 5, 21, '#94a3b8');
        px(48, 15, 3, 6, '#f8fafc');
        px(55, 15, 3, 7, '#e2e8f0');
        px(61, 15, 3, 5, '#cbd5e1');
        // 右目：冷徹なシアン発光瞳 / 左目：ネオ・サピエンス解析モノクルバイザー
        px(48, 23, 5, 1, '#475569');
        px(49, 25, 4, 3, '#0f172a');
        px(50, 25, 2, 2, '#00e5ff');
        px(50, 25, 1, 1, '#ffffff');
        // 解析バイザー（左目側）
        px(57, 22, 11, 6, '#091526');
        px(58, 23, 9, 4, '#00e5ff');
        px(59, 24, 5, 2, '#ffffff');
        px(67, 23, 3, 2, '#94a3b8');
        // 鼻筋と人類を見下す不敵な薄笑い
        px(55, 28, 1, 3, '#b8b4c7');
        px(52, 33, 8, 1, '#64748b');
        px(59, 32, 2, 1, '#64748b');
        // HUD装飾テキスト
        g.fillStyle = 'rgba(0,229,255,0.82)';
        g.font = 'bold 10px monospace';
        g.fillText('NEO-SAPIENS // MIMESIS CLOVE', 132, 168);
        return cv.toDataURL('image/png');
      } catch (e) {
        return 'assets/char0_cutin.jpg';
      }
    }
    const CUTIN_URLS = [
      'assets/char0_cutin.jpg',
      'assets/char1_cutin.jpg',
      'assets/char2_cutin.jpg',
      'assets/char3_cutin.jpg',
      'assets/char4_cutin.jpg',
      'assets/meryl_cutin.jpg',
      makeNeoCutinDataUrl()
    ];
    const CUTIN_IMGS = CUTIN_URLS.map(url => {
      const im = new Image();
      im.decoding = 'async';
      im.src = url;
      return im;
    });
    function getCutinImg(cid) {
      const im = CUTIN_IMGS[cid];
      return (im && im.complete && im.naturalWidth > 0) ? im : null;
    }

    function buildCharSprite(img) {
      const mkTint = (fill) => {
        const cv = document.createElement('canvas');
        cv.width = 256; cv.height = 256;
        const cx = cv.getContext('2d');
        cx.drawImage(img, 0, 0, 256, 256);
        if (fill) {
          cx.globalCompositeOperation = 'source-atop';
          cx.fillStyle = fill;
          cx.fillRect(0, 0, 256, 256);
          cx.globalCompositeOperation = 'source-over';
        }
        return cv;
      };
      const base = mkTint(null);
      const dark = mkTint('rgba(0,0,0,0.28)');
      const hit = mkTint('rgba(255,255,255,0.72)');
      const gb = mkTint('rgba(255,122,69,0.65)');

      const hasPixels = (cell) => {
        try {
          const data = base.getContext('2d').getImageData(cell.x, cell.y, cell.w, cell.h).data;
          for (let i = 3; i < data.length; i += 4) if (data[i] > 16) return true;
        } catch (e) { }
        return false;
      };
      return {
        base, dark, hit, gb,
        hasHeadAtk: hasPixels(SPRITE_ATLAS.headAtk),
        hasHeadDmg: hasPixels(SPRITE_ATLAS.headDmg),
        hasProj: hasPixels(SPRITE_ATLAS.proj),
        hasProjEx: hasPixels(SPRITE_ATLAS.projEx)
      };
    }

    function loadCharSpriteUrl(cid, url, fallbackUrl) {
      const img = new Image();
      img.onload = () => { SPRITES[cid] = buildCharSprite(img); };
      img.onerror = () => {
        if (fallbackUrl) loadCharSpriteUrl(cid, fallbackUrl, null);
      };
      img.src = url;
    }

    function initCharSprites() {
      // 標準で内蔵ドット絵レンダラーを使用（「🎨 1P画像テスト読込」からの手動読込のみ有効）
    }
    initCharSprites();

    function drawLimbSprite(img, cell, x1, y1, x2, y2) {
      const dx = x2 - x1, dy = y2 - y1, dist = Math.hypot(dx, dy);
      if (dist < 0.1) return;
      X.save();
      X.translate(x1, y1);
      X.rotate(-Math.atan2(dx, dy));
      X.scale(1 / SPRITE_SCALE, dist / cell.len);
      X.drawImage(img, cell.x, cell.y, cell.w, cell.h, -cell.px, -cell.py, cell.w, cell.h);
      X.restore();
    }

    function drawTorsoSprite(img, cell, hx, hy, sxp, syp) {
      const dx = sxp - hx, dy = syp - hy, dist = Math.hypot(dx, dy);
      if (dist < 0.1) return;
      X.save();
      X.translate(hx, hy);
      X.rotate(Math.atan2(dx, -dy));
      X.scale(1 / SPRITE_SCALE, dist / cell.len);
      X.drawImage(img, cell.x, cell.y, cell.w, cell.h, -cell.px, -cell.py, cell.w, cell.h);
      X.restore();
    }

    function drawHeadSprite(img, cell, hx, hy, tiltAng) {
      const sc = 1 / SPRITE_SCALE;
      X.save();
      X.translate(hx, hy);
      if (tiltAng) X.rotate(tiltAng);
      X.scale(sc, sc);
      X.drawImage(img, cell.x, cell.y, cell.w, cell.h, -cell.px, -cell.py, cell.w, cell.h);
      X.restore();
    }

    /* =========================================================================
       キャラクター見た目・装備・カラーカスタマイズ（キャラ別保存＋特殊弾数標準搭載）
       ========================================================================= */
    const VIS_PRESETS = [
      { id: 'def',  name: '標準',                   col: '' },
      { id: 'blu',  name: 'コバルト',               col: '#4aa3ff' },
      { id: 'red',  name: 'クリムゾン',             col: '#ff5252' },
      { id: 'pur',  name: 'バイオレット',           col: '#c07aff' },
      { id: 'org',  name: 'ブレイズ',               col: '#ff922b' },
      { id: 'grn',  name: 'エメラルド',             col: '#38d9a9' },
      { id: 'gld',  name: 'ゴールド',               col: '#ffd34d' },
      { id: 'pnk',  name: 'マゼンタ',               col: '#ff77e9' },
      { id: 'cyn',  name: 'シアン',                 col: '#3bc9db' },
      { id: 'wht',  name: 'シルバー',               col: '#e9ecef' },
      { id: 'cgld', name: '🏆 チャンピオンゴールド', col: '#ffbe0b', reqRank: 1 },
      { id: 'lplt', name: '🏆 レジェンドプラチナ',   col: '#d8f5ff', reqRank: 50 }
    ];
    const VIS_STYLES = [
      ['classic', '標準ドット', 0], ['outline', '白フチドット', 0], ['neon', 'ネオンドット', 0], ['ink', '墨絵ドット', 0], ['armor', '重装メカ', 0],
      ['prism', '🏆 プリズム神話', 50], ['stick', '棒人間(旧)', 0]
    ];
    const VIS_HEADS = [
      ['auto', 'キャラ標準', 0], ['none', 'なし', 0], ['veil', '修道ヴェール', 0], ['visor', 'バイザー', 0], ['band', '鉢巻き', 0], ['hood', 'フード', 0],
      ['spiky', 'トゲ髪', 0], ['crown', '王冠', 0], ['horns', '鬼の角', 0], ['halo', '天使の輪', 0], ['hat', '浪人笠', 0],
      ['shades', 'サングラス', 0], ['cat', 'ネコ耳', 0], ['laurel', '🏆 勝利の月桂冠', 5]
    ];
    const VIS_BACKS = [
      ['auto', 'キャラ標準', 0], ['none', 'なし', 0], ['veil_back', '聖堂ヴェール', 0], ['scarf', 'マフラー', 0], ['cape', 'マント', 0],
      ['belt', '黒帯', 0], ['wings', '翼', 0], ['jet', 'スラスター', 0], ['tail', 'しっぽ', 0], ['royal_cape', '🏆 覇王マント', 15]
    ];
    const VIS_HANDS = [
      ['auto', 'キャラ標準', 0], ['none', 'なし', 0], ['holy_axe', '聖斧＆聖書', 0], ['cannon', 'キャノン', 0], ['glove', 'グローブ', 0],
      ['wrap', 'バンテージ', 0], ['claw', '光クロー', 0], ['blade', '光ブレード', 0]
    ];
    const VIS_AURAS = [
      ['auto', 'キャラ標準', 0], ['none', 'なし', 0], ['holy', '聖光十字', 0], ['flame', '闘気炎', 0], ['elec', '雷電', 0],
      ['ring', '魔法陣', 0], ['petals', '桜吹雪', 0], ['dark', '漆黒波動', 0], ['champion_aura', '🏆 覇者の極光', 30]
    ];
    const CHAR_VIS_DEFAULTS = {
      0: { head: 'visor',  back: 'jet',       hand: 'cannon',   aura: 'none',  accCol: '#6fe3ff' },
      1: { head: 'band',   back: 'none',      hand: 'glove',    aura: 'none',  accCol: '#f1f5f9' },
      2: { head: 'hood',   back: 'scarf',     hand: 'none',     aura: 'dark',  accCol: '#ff77e9' },
      3: { head: 'spiky',  back: 'belt',      hand: 'wrap',     aura: 'flame', accCol: '#ff922b' },
      4: { head: 'shades', back: 'scarf',     hand: 'claw',     aura: 'elec',  accCol: '#ffe250' },
      5: { head: 'veil',   back: 'veil_back', hand: 'holy_axe', aura: 'holy',  accCol: '#f2c94c' },
      6: { head: 'visor',  back: 'cape',      hand: 'claw',     aura: 'ring',  accCol: '#00e5ff' }
    };
    const mkVisDef = () => ({ style: 'classic', color: '', accCol: '', head: 'auto', back: 'auto', hand: 'auto', aura: 'auto' });
    const VIS_CFG = {
      p1: { 0: mkVisDef(), 1: mkVisDef(), 2: mkVisDef(), 3: mkVisDef(), 4: mkVisDef(), 5: mkVisDef(), 6: mkVisDef() },
      p2: { 0: mkVisDef(), 1: mkVisDef(), 2: mkVisDef(), 3: mkVisDef(), 4: mkVisDef(), 5: mkVisDef(), 6: mkVisDef() }
    };
    const NET_VIS = { p1: null, p2: null };
    try {
      const sv = JSON.parse(localStorage.getItem('fgt2d_vis_cfg') || 'null');
      if (sv) {
        for (const sk of ['p1', 'p2']) {
          const src = sv[sk];
          if (!src || typeof src !== 'object') continue;
          if (src[0] && typeof src[0] === 'object') {
            for (let cid = 0; cid < CHARS.length; cid++) {
              if (src[cid]) Object.assign(VIS_CFG[sk][cid], src[cid]);
            }
          } else if ('style' in src || 'color' in src) {
            // 旧バージョン(v4.2.0)設定からの自動移行
            for (let cid = 0; cid < CHARS.length; cid++) {
              if (src.style) VIS_CFG[sk][cid].style = src.style;
              if (src.color) VIS_CFG[sk][cid].color = src.color;
            }
          }
        }
      }
    } catch (e) { }
    function saveVisCfg() {
      try { localStorage.setItem('fgt2d_vis_cfg', JSON.stringify(VIS_CFG)); } catch (e) { }
    }
    function getVisSlot(side, cid) {
      const grp = VIS_CFG[side === 2 ? 'p2' : 'p1'];
      return grp[cid] || grp[0];
    }
    function hexToRgb(hex) {
      const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
      if (!m) return [128, 128, 128];
      const n = parseInt(m[1], 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    function rgbaStr(hex, a) {
      const [r, g, b] = hexToRgb(hex);
      return `rgba(${r},${g},${b},${a.toFixed(3)})`;
    }
    function colorDist(a, b) {
      const ra = hexToRgb(a), rb = hexToRgb(b);
      return Math.hypot(ra[0] - rb[0], ra[1] - rb[1], ra[2] - rb[2]);
    }
    function resolveVis(cfg, cid, mirrorRim) {
      const d = CHAR_VIS_DEFAULTS[cid] || CHAR_VIS_DEFAULTS[0];
      const c = cfg || {};
      return {
        style: c.style || 'classic',
        color: c.color || CHARS[cid].col,
        hasCustomCol: !!c.color,
        accCol: c.accCol || d.accCol,
        head: (!c.head || c.head === 'auto') ? d.head : c.head,
        back: (!c.back || c.back === 'auto') ? d.back : c.back,
        hand: (!c.hand || c.hand === 'auto') ? d.hand : c.hand,
        aura: (!c.aura || c.aura === 'auto') ? d.aura : c.aura,
        mirrorRim: !!mirrorRim
      };
    }
    function getFighterVis(p) {
      const isP1 = (p === P);
      let cfg;
      if (NET.active || NET.spectate) {
        cfg = isP1 ? (NET_VIS.p1 || getVisSlot(1, p.cid)) : (NET_VIS.p2 || getVisSlot(2, p.cid));
      } else {
        cfg = isP1 ? getVisSlot(1, p.cid) : getVisSlot(2, p.cid);
      }
      const baseCol = (cfg && cfg.color) ? cfg.color : CHARS[p.cid].col;
      let mirrorRim = false;
      if (!isP1 && P && E) {
        const p1Cfg = (NET.active || NET.spectate) ? (NET_VIS.p1 || getVisSlot(1, P.cid)) : getVisSlot(1, P.cid);
        const p1Col = (p1Cfg && p1Cfg.color) ? p1Cfg.color : CHARS[P.cid].col;
        if (colorDist(p1Col, baseCol) < 65) mirrorRim = true;
      }
      return resolveVis(cfg, p.cid, mirrorRim);
    }

    // ★特殊キャラ（およびノクス弾を模倣中のネオ・サピエンス）標準搭載：背面ブーメラン（弾ストック 0〜4個を常時わかりやすく表示）
    function drawTricksterStockOrbs(ctx, p, po, isPreview) {
      if (!fighterUsesBoomStock(p)) return;
      const sy = po.sy;
      const stk = isPreview ? 3 : Math.max(0, Math.min(4, p.stock || 0));
      const slots = [
        { ox: -22, oy: sy - 16 },
        { ox: -30, oy: sy - 1 },
        { ox: -27, oy: sy + 15 },
        { ox: -17, oy: sy + 27 }
      ];
      ctx.save();
      for (let bi = 0; bi < 4; bi++) {
        const sl = slots[bi];
        const bob = Math.sin(FR * 0.14 + bi * 1.1) * 2.2;
        const bx = sl.ox, by = sl.oy + bob;
        if (bi < stk) {
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(FR * 0.24 + bi * 0.8);
          // 見やすい縁取り＋光る回転ブーメラン（MAX4個時は金色ハイライト）
          const isMax = stk >= 4;
          ctx.fillStyle = 'rgba(12,10,24,0.85)';
          ctx.fillRect(-6.4, -2.5, 12.8, 5);
          ctx.fillRect(-2.5, -6.4, 5, 12.8);
          ctx.fillStyle = isMax ? '#ffe250' : '#e5b8ff';
          ctx.fillRect(-5.2, -1.5, 10.4, 3);
          ctx.fillRect(-1.5, -5.2, 3, 10.4);
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, 7); ctx.fill();
          ctx.restore();
        } else {
          // 空きスロット（残りの空きがパッとわかる控えめなリング）
          ctx.strokeStyle = 'rgba(205,165,255,0.24)';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(bx, by, 3.6, 0, 7); ctx.stroke();
        }
      }
      ctx.restore();
    }

    function drawStyledStick(ctx, p, po, vis, col, isPreview) {
      const sx = po.ln, sy = po.sy, hy = po.hy;
      const cid = p.cid;
      const st = vis.style || 'classic';
      const acc = vis.accCol || CHARS[cid].col;
      const baseW = cid === 1 ? 8.8 : cid === 3 ? 7.6 : 7.0;
      const hx = sx * 1.2 + 2, headY = sy - 12;

      const legF = limbPts(0, hy, po.lF[0], 19 + po.extK * .45, po.lF[1], 19 + po.extK * .55);
      const legB = limbPts(0, hy, po.lB[0], 19 + po.extB * .45, po.lB[1], 19 + po.extB * .55);
      const armB = limbPts(sx, sy + 3, po.aB[0], 15, po.aB[1], 15);
      const armF = limbPts(sx, sy + 3, po.aF[0], 15 + po.extF * .45, po.aF[1], 15 + po.extF * .55);

      const strokeSkeleton = (lw, strokeCol) => {
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(0, hy); ctx.lineTo(sx, sy);
        ctx.moveTo(0, hy); ctx.lineTo(legF.j.x, legF.j.y); ctx.lineTo(legF.e.x, legF.e.y);
        ctx.moveTo(0, hy); ctx.lineTo(legB.j.x, legB.j.y); ctx.lineTo(legB.e.x, legB.e.y);
        ctx.moveTo(sx, sy + 3); ctx.lineTo(armB.j.x, armB.j.y); ctx.lineTo(armB.e.x, armB.e.y);
        ctx.moveTo(sx, sy + 3); ctx.lineTo(armF.j.x, armF.j.y); ctx.lineTo(armF.e.x, armF.e.y);
        ctx.stroke();
      };

      // ===== 1. オーラ・エフェクト（最背面） =====
      ctx.save();
      if (vis.aura === 'flame') {
        const pulse = 0.28 + 0.09 * Math.sin(FR * 0.22);
        const grd = ctx.createRadialGradient(sx * 0.5, sy + 14, 4, sx * 0.5, sy + 14, 38);
        grd.addColorStop(0, rgbaStr(acc, pulse));
        grd.addColorStop(1, rgbaStr(acc, 0));
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(sx * 0.5, sy + 14, 38, 0, 7); ctx.fill();
        for (let fi = 0; fi < 5; fi++) {
          const ph = ((FR * 0.07 + fi * 0.2) % 1);
          const fx = sx * 0.5 + Math.sin(FR * 0.16 + fi * 2.1) * 16;
          const fy = hy + 6 - ph * 64;
          ctx.fillStyle = rgbaStr(acc, (1 - ph) * 0.55);
          ctx.beginPath(); ctx.arc(fx, fy, (1 - ph) * 5.2 + 1.5, 0, 7); ctx.fill();
        }
      } else if (vis.aura === 'elec') {
        ctx.strokeStyle = acc; ctx.lineWidth = 1.8;
        for (let ei = 0; ei < 3; ei++) {
          const a0 = FR * 0.18 + ei * 2.1;
          const x0 = sx * 0.4 + Math.cos(a0) * 18, y0 = sy + 12 + Math.sin(a0) * 26;
          const xm = x0 + Math.cos(a0 + 1.3) * 10, ym = y0 - 8 + Math.sin(FR * 0.5 + ei) * 6;
          const x1 = xm + Math.cos(a0 - 0.8) * 11, y1 = ym - 9;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(xm, ym); ctx.lineTo(x1, y1); ctx.stroke();
        }
      } else if (vis.aura === 'ring') {
        ctx.save();
        ctx.translate(sx * 0.3, sy + 10);
        ctx.rotate(FR * 0.04);
        ctx.strokeStyle = rgbaStr(acc, 0.55); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.stroke();
        ctx.beginPath();
        for (let ri = 0; ri < 6; ri++) {
          const ang = ri * Math.PI / 3;
          const rx = Math.cos(ang) * 26, ry = Math.sin(ang) * 26;
          if (ri === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
        }
        ctx.closePath(); ctx.stroke();
        ctx.restore();
      } else if (vis.aura === 'petals') {
        for (let pi = 0; pi < 6; pi++) {
          const ph = ((FR * 0.03 + pi * 0.17) % 1);
          const px = Math.sin(FR * 0.08 + pi * 1.9) * 26;
          const py = sy - 22 + ph * 68;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(FR * 0.12 + pi);
          ctx.fillStyle = rgbaStr(acc, (1 - Math.abs(ph - 0.5) * 1.6) * 0.85);
          ctx.beginPath(); ctx.ellipse(0, 0, 4.2, 2.2, 0, 0, 7); ctx.fill();
          ctx.restore();
        }
      } else if (vis.aura === 'dark') {
        const pulse = 0.45 + 0.12 * Math.sin(FR * 0.18);
        const grd = ctx.createRadialGradient(sx * 0.4, sy + 12, 6, sx * 0.4, sy + 12, 36);
        grd.addColorStop(0, `rgba(10,6,20,${pulse.toFixed(2)})`);
        grd.addColorStop(0.65, rgbaStr(acc, 0.28));
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(sx * 0.4, sy + 12, 36, 0, 7); ctx.fill();
        for (let di = 0; di < 4; di++) {
          const ang = FR * 0.09 + di * 1.57;
          ctx.fillStyle = '#0b0816';
          ctx.strokeStyle = acc; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(Math.cos(ang) * 24, sy + 12 + Math.sin(ang) * 22, 3.2, 0, 7); ctx.fill(); ctx.stroke();
        }
      } else if (vis.aura === 'holy') {
        const pulse = 0.36 + 0.12 * Math.sin(FR * 0.16);
        const grd = ctx.createRadialGradient(sx * 0.3, sy + 12, 4, sx * 0.3, sy + 12, 40);
        grd.addColorStop(0, `rgba(255,243,191,${pulse.toFixed(2)})`);
        grd.addColorStop(0.6, rgbaStr(acc, 0.25));
        grd.addColorStop(1, 'rgba(242,201,76,0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(sx * 0.3, sy + 12, 40, 0, 7); ctx.fill();
        ctx.strokeStyle = acc; ctx.lineWidth = 1.6;
        for (let hi = 0; hi < 4; hi++) {
          const ph = ((FR * 0.025 + hi * 0.25) % 1);
          const hx0 = sx * 0.3 + Math.sin(FR * 0.07 + hi * 1.8) * 20;
          const hy0 = hy + 6 - ph * 64;
          ctx.beginPath();
          ctx.moveTo(hx0 - 3, hy0); ctx.lineTo(hx0 + 3, hy0);
          ctx.moveTo(hx0, hy0 - 3); ctx.lineTo(hx0, hy0 + 4);
          ctx.stroke();
        }
      } else if (vis.aura === 'champion_aura') {
        const pulse = 0.42 + 0.14 * Math.sin(FR * 0.2);
        const grd = ctx.createRadialGradient(sx * 0.4, sy + 10, 4, sx * 0.4, sy + 10, 44);
        grd.addColorStop(0, `rgba(255,226,80,${pulse.toFixed(2)})`);
        grd.addColorStop(0.55, rgbaStr(acc, 0.34));
        grd.addColorStop(1, 'rgba(255,211,77,0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(sx * 0.4, sy + 10, 44, 0, 7); ctx.fill();
        ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 1.6;
        for (let ci = 0; ci < 6; ci++) {
          const ang = FR * 0.08 + ci * (Math.PI / 3);
          const rx = sx * 0.3 + Math.cos(ang) * 28, ry = sy + 12 + Math.sin(ang) * 32;
          ctx.fillStyle = ci % 2 === 0 ? '#ffd34d' : '#fff';
          ctx.beginPath(); ctx.arc(rx, ry, 2.3, 0, 7); ctx.fill();
        }
      }
      ctx.restore();

      // ===== 2. 背中装備（マント・翼・スラスター・しっぽ：本体の奥側） =====
      const wave = Math.sin(FR * 0.24) * 3.5;
      ctx.save();
      if (vis.back === 'cape' || vis.back === 'veil_back') {
        ctx.fillStyle = rgbaStr(acc, 0.86);
        ctx.strokeStyle = '#0d0e14'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx - 2, sy + 1);
        ctx.quadraticCurveTo(sx - 18, sy + 16 + wave, sx - 28, hy + 18 + wave * 1.3);
        ctx.lineTo(sx - 12, hy + 22 - wave * 0.6);
        ctx.quadraticCurveTo(sx - 4, sy + 16, sx + 2, sy + 4);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (vis.back === 'wings') {
        const flap = Math.sin(FR * 0.2) * 5;
        ctx.fillStyle = rgbaStr(acc, 0.38);
        ctx.strokeStyle = acc; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx - 2, sy + 6);
        ctx.quadraticCurveTo(sx - 22, sy - 18 + flap, sx - 32, sy - 6 + flap);
        ctx.quadraticCurveTo(sx - 22, sy + 6 + flap * 0.5, sx - 26, sy + 16 + flap * 0.4);
        ctx.quadraticCurveTo(sx - 12, sy + 14, sx - 2, sy + 12);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (vis.back === 'jet') {
        ctx.fillStyle = '#252b40';
        ctx.strokeStyle = acc; ctx.lineWidth = 1.6;
        ctx.fillRect(sx - 12, sy + 3, 9, 17);
        ctx.strokeRect(sx - 12, sy + 3, 9, 17);
        const jetLen = 6 + Math.abs(Math.sin(FR * 0.45)) * 6;
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.moveTo(sx - 10, sy + 20); ctx.lineTo(sx - 5, sy + 20); ctx.lineTo(sx - 8, sy + 20 + jetLen);
        ctx.closePath(); ctx.fill();
      } else if (vis.back === 'tail') {
        ctx.strokeStyle = col; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-2, hy);
        ctx.quadraticCurveTo(-16, hy + 2 + wave, -24, hy - 8 - wave * 0.8);
        ctx.stroke();
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.moveTo(-24, hy - 8 - wave * 0.8);
        ctx.lineTo(-30, hy - 12 - wave * 0.8);
        ctx.lineTo(-27, hy - 4 - wave * 0.8);
        ctx.closePath(); ctx.fill();
      } else if (vis.back === 'royal_cape') {
        ctx.fillStyle = rgbaStr(acc, 0.92);
        ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sx - 2, sy + 1);
        ctx.quadraticCurveTo(sx - 22, sy + 15 + wave, sx - 34, hy + 20 + wave * 1.4);
        ctx.lineTo(sx - 14, hy + 25 - wave * 0.5);
        ctx.quadraticCurveTo(sx - 5, sy + 17, sx + 3, sy + 5);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff5cc';
        ctx.fillRect(sx - 6, sy, 10, 4);
      }
      ctx.restore();

      // ===== 3. 描写スタイル別の本体描画 =====
      ctx.save();
      if (vis.mirrorRim) {
        strokeSkeleton(baseW + 3.4, '#ffd34d');
      }
      if (st === 'prism') {
        const hue = (FR * 4) % 360;
        const pCol = `hsl(${hue}, 95%, 64%)`;
        const pCol2 = `hsl(${(hue + 110) % 360}, 95%, 72%)`;
        ctx.shadowColor = pCol;
        ctx.shadowBlur = 14;
        strokeSkeleton(baseW + 2.2, pCol);
        ctx.shadowBlur = 0;
        strokeSkeleton(baseW * 0.45, pCol2);
        ctx.fillStyle = pCol;
        ctx.beginPath(); ctx.arc(hx, headY, 10.8, 0, 7); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(hx, headY, 10.8, 0, 7); ctx.stroke();
      } else if (st === 'neon') {
        ctx.shadowColor = col;
        ctx.shadowBlur = 12;
        strokeSkeleton(baseW + 1.5, col);
        ctx.shadowBlur = 0;
        strokeSkeleton(Math.max(2.2, baseW * 0.34), '#ffffff');
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(hx, headY, 10.5, 0, 7); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(hx, headY, 10.5, 0, 7); ctx.stroke();
      } else if (st === 'ink') {
        strokeSkeleton(baseW + 4.2, '#07080d');
        strokeSkeleton(baseW + 1.8, '#f1f3f5');
        strokeSkeleton(baseW - 0.6, col);
        ctx.fillStyle = '#07080d';
        ctx.beginPath(); ctx.arc(hx, headY, 12.2, 0, 7); ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(hx, headY, 9.8, 0, 7); ctx.fill();
      } else if (st === 'outline') {
        strokeSkeleton(baseW + 3.6, '#ffffff');
        strokeSkeleton(baseW + 1.6, '#0d0e14');
        strokeSkeleton(baseW - 0.4, col);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(hx, headY, 12.0, 0, 7); ctx.fill();
        ctx.fillStyle = '#0d0e14';
        ctx.beginPath(); ctx.arc(hx, headY, 10.8, 0, 7); ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(hx, headY, 9.4, 0, 7); ctx.fill();
      } else if (st === 'armor') {
        strokeSkeleton(baseW + 2.4, '#1b1f2e');
        strokeSkeleton(baseW - 0.5, col);
        ctx.fillStyle = '#252a3d';
        ctx.strokeStyle = col; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx - 6, sy + 2); ctx.lineTo(sx + 8, sy + 2);
        ctx.lineTo(5, hy - 3); ctx.lineTo(-5, hy - 3); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e9ecef';
        for (const jp of [legF.j, legB.j, armF.j, armB.j, { x: sx, y: sy + 3 }]) {
          ctx.beginPath(); ctx.arc(jp.x, jp.y, 2.7, 0, 7); ctx.fill();
        }
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(hx, headY, 10.5, 0, 7); ctx.fill();
        ctx.strokeStyle = '#e9ecef'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(hx, headY, 10.5, -2.4, 0.4); ctx.stroke();
      } else {
        strokeSkeleton(baseW, col);
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(hx, headY, 10, 0, 7); ctx.fill();
      }
      ctx.restore();

      // 目（基本）
      ctx.fillStyle = '#fff';
      ctx.fillRect(hx + 4, headY - 3, 4, 4);

      // ===== 4. 首・腰装備（マフラー・黒帯：本体の手前側） =====
      ctx.save();
      if (vis.back === 'scarf') {
        ctx.strokeStyle = acc; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx + 5, sy + 1);
        ctx.lineTo(sx - 5, sy + 2);
        ctx.quadraticCurveTo(sx - 16, sy + 6 + wave, sx - 28, sy + 4 - wave * 0.7);
        ctx.stroke();
      } else if (vis.back === 'belt') {
        ctx.strokeStyle = '#111'; ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.moveTo(-6, hy - 2); ctx.lineTo(6, hy - 2);
        ctx.moveTo(-4, hy - 1); ctx.quadraticCurveTo(-14, hy + 4 + wave * 0.7, -22, hy + 9 + wave * 0.7);
        ctx.stroke();
        ctx.strokeStyle = acc; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-5, hy - 2); ctx.lineTo(5, hy - 2);
        ctx.moveTo(-4, hy - 1); ctx.quadraticCurveTo(-14, hy + 4 + wave * 0.7, -22, hy + 9 + wave * 0.7);
        ctx.stroke();
      }
      ctx.restore();

      // ===== 5. 頭・顔装備 =====
      ctx.save();
      if (vis.head === 'visor') {
        ctx.fillStyle = acc;
        ctx.fillRect(hx + 1, headY - 4.5, 10.5, 4.5);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
        ctx.strokeRect(hx + 1, headY - 4.5, 10.5, 4.5);
      } else if (vis.head === 'band') {
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(hx - 10, headY - 5); ctx.lineTo(hx + 10, headY - 5); ctx.stroke();
        ctx.strokeStyle = acc; ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(hx - 9, headY - 5);
        ctx.quadraticCurveTo(hx - 17, headY - 4 + wave, hx - 24, headY + 1 + wave);
        ctx.moveTo(hx - 9, headY - 4);
        ctx.quadraticCurveTo(hx - 15, headY + 1 - wave * 0.6, hx - 21, headY + 6 - wave * 0.6);
        ctx.stroke();
      } else if (vis.head === 'hood') {
        ctx.fillStyle = '#1b1829';
        ctx.strokeStyle = acc; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(hx - 12, headY - 2);
        ctx.lineTo(hx - 4, headY - 14);
        ctx.lineTo(hx + 10, headY - 9);
        ctx.lineTo(hx - 6, headY + 4);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (vis.head === 'spiky') {
        ctx.fillStyle = '#1a1210';
        ctx.strokeStyle = acc; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(hx - 9, headY - 4);
        ctx.lineTo(hx - 16, headY - 13);
        ctx.lineTo(hx - 5, headY - 10);
        ctx.lineTo(hx - 6, headY - 20);
        ctx.lineTo(hx + 2, headY - 11);
        ctx.lineTo(hx + 10, headY - 16);
        ctx.lineTo(hx + 9, headY - 6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (vis.head === 'crown') {
        ctx.fillStyle = '#ffd34d';
        ctx.strokeStyle = '#7a4b00'; ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(hx - 8, headY - 9);
        ctx.lineTo(hx - 9, headY - 18);
        ctx.lineTo(hx - 3, headY - 13);
        ctx.lineTo(hx + 1, headY - 20);
        ctx.lineTo(hx + 5, headY - 13);
        ctx.lineTo(hx + 9, headY - 17);
        ctx.lineTo(hx + 8, headY - 9);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = acc;
        ctx.beginPath(); ctx.arc(hx + 1, headY - 12, 2, 0, 7); ctx.fill();
      } else if (vis.head === 'horns') {
        ctx.fillStyle = acc;
        ctx.strokeStyle = '#111'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(hx - 2, headY - 9); ctx.quadraticCurveTo(hx - 6, headY - 20, hx - 14, headY - 21);
        ctx.quadraticCurveTo(hx - 8, headY - 15, hx - 6, headY - 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(hx + 3, headY - 9); ctx.quadraticCurveTo(hx + 9, headY - 19, hx + 15, headY - 18);
        ctx.quadraticCurveTo(hx + 9, headY - 14, hx + 7, headY - 8); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (vis.head === 'halo') {
        ctx.strokeStyle = acc; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(hx, headY - 16 + Math.sin(FR * 0.16) * 1.5, 11, 3.2, 0, 0, 7); ctx.stroke();
      } else if (vis.head === 'hat') {
        ctx.fillStyle = '#d4a359';
        ctx.strokeStyle = '#5c3d12'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(hx - 19, headY - 6);
        ctx.lineTo(hx, headY - 19);
        ctx.lineTo(hx + 19, headY - 6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = acc; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(hx - 8, headY - 9); ctx.lineTo(hx + 8, headY - 9); ctx.stroke();
      } else if (vis.head === 'shades') {
        ctx.fillStyle = '#0b0c12';
        ctx.strokeStyle = acc; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(hx + 1, headY - 4.5); ctx.lineTo(hx + 11.5, headY - 5);
        ctx.lineTo(hx + 10.5, headY + 0.5); ctx.lineTo(hx + 2, headY); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(hx + 4, headY - 3.5); ctx.lineTo(hx + 6.5, headY - 1); ctx.stroke();
      } else if (vis.head === 'cat') {
        for (const ox of [-5, 5]) {
          ctx.fillStyle = col; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(hx + ox - 4, headY - 8);
          ctx.lineTo(hx + ox, headY - 18);
          ctx.lineTo(hx + ox + 4, headY - 8);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = acc;
          ctx.beginPath();
          ctx.moveTo(hx + ox - 2, headY - 9);
          ctx.lineTo(hx + ox, headY - 15);
          ctx.lineTo(hx + ox + 2, headY - 9);
          ctx.closePath(); ctx.fill();
        }
      } else if (vis.head === 'veil') {
        ctx.fillStyle = '#191c2b';
        ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(hx - 12, headY - 3);
        ctx.lineTo(hx - 3, headY - 14);
        ctx.lineTo(hx + 10, headY - 10);
        ctx.lineTo(hx - 6, headY + 6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(hx - 2, headY - 11, 10, 3);
      } else if (vis.head === 'laurel') {
        ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(hx, headY - 5, 11.5, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        ctx.fillStyle = '#ffe066';
        for (let li = -2; li <= 2; li++) {
          const a = -Math.PI / 2 + li * 0.42;
          ctx.beginPath();
          ctx.ellipse(hx + Math.cos(a) * 12, headY - 5 + Math.sin(a) * 10, 3.2, 1.5, a + 0.6, 0, 7);
          ctx.fill();
        }
      }
      ctx.restore();

      // ===== 6. 手・腕装備 =====
      ctx.save();
      const stickHandEq = (!isPreview && cid === NEO_CID && ((p.s === 'atk' || p.s === 'ch') && p.m && (p.m.axeAtk || p.m.bibleAtk || p.m.heal || p.m.pray))) ? 'holy_axe' : vis.hand;
      if (stickHandEq === 'cannon') {
        const adx = armF.e.x - armF.j.x, ady = armF.e.y - armF.j.y;
        const aang = Math.atan2(ady, adx);
        ctx.save();
        ctx.translate(armF.e.x, armF.e.y);
        ctx.rotate(aang);
        ctx.fillStyle = '#252b40';
        ctx.strokeStyle = acc; ctx.lineWidth = 1.6;
        ctx.fillRect(-10, -5, 14, 10);
        ctx.strokeRect(-10, -5, 14, 10);
        ctx.fillStyle = acc;
        ctx.fillRect(2, -3, 3, 6);
        ctx.restore();
      } else if (vis.hand === 'glove') {
        for (const hand of [armB.e, armF.e]) {
          ctx.fillStyle = '#fff';
          ctx.strokeStyle = acc; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(hand.x, hand.y, 6.4, 0, 7); ctx.fill(); ctx.stroke();
        }
      } else if (vis.hand === 'wrap') {
        for (const arm of [armB, armF]) {
          const adx = arm.e.x - arm.j.x, ady = arm.e.y - arm.j.y;
          const aang = Math.atan2(ady, adx);
          ctx.save();
          ctx.translate(arm.e.x, arm.e.y);
          ctx.rotate(aang);
          ctx.fillStyle = '#f1f3f5';
          ctx.strokeStyle = acc; ctx.lineWidth = 1.3;
          ctx.fillRect(-8, -3.5, 9, 7);
          ctx.strokeRect(-8, -3.5, 9, 7);
          ctx.restore();
        }
      } else if (vis.hand === 'claw') {
        const adx = armF.e.x - armF.j.x, ady = armF.e.y - armF.j.y;
        const aang = Math.atan2(ady, adx);
        ctx.save();
        ctx.translate(armF.e.x, armF.e.y);
        ctx.rotate(aang);
        ctx.strokeStyle = acc; ctx.lineWidth = 1.8;
        for (const cy of [-4, 0, 4]) {
          ctx.beginPath(); ctx.moveTo(-2, cy); ctx.lineTo(11, cy * 1.15); ctx.stroke();
        }
        ctx.restore();
      } else if (stickHandEq === 'holy_axe') {
        // 左手：金属装丁の聖書
        ctx.save();
        ctx.translate(armB.e.x, armB.e.y);
        ctx.fillStyle = '#5c1d2e'; ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 1.6;
        ctx.fillRect(-3, -9, 7, 15); ctx.strokeRect(-3, -9, 7, 15);
        ctx.restore();
        // 右手：巨大聖斧
        const adx = armF.e.x - armF.j.x, ady = armF.e.y - armF.j.y;
        const aang = Math.atan2(ady, adx);
        ctx.save();
        ctx.translate(armF.e.x, armF.e.y);
        ctx.rotate(aang);
        ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(108, 0); ctx.stroke();
        ctx.fillStyle = '#e8eef7'; ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(84, 0); ctx.lineTo(100, -18); ctx.quadraticCurveTo(108, 0, 100, 18); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (vis.hand === 'blade') {
        const adx = armF.e.x - armF.j.x, ady = armF.e.y - armF.j.y;
        const aang = Math.atan2(ady, adx);
        ctx.save();
        ctx.translate(armF.e.x, armF.e.y);
        ctx.rotate(aang);
        ctx.fillStyle = rgbaStr(acc, 0.88);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-3, -3.5); ctx.lineTo(18, 0); ctx.lineTo(-3, 3.5); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    /* =========================================================================
       内蔵ドット絵ファイター＆飛び道具レンダラー（本格格ゲー頭身・全6キャラ固有造形＆参考イラスト準拠）
       ・横視点だった旧棒人間骨格に立体的なスリークォーター（斜め前向き）胸郭幅・肩幅・骨盤幅を与え、
         格闘ゲームとして最も見栄えと視認性に優れた約5頭身（28x28高精細ドットヘッド＋メリハリのある
         逆三角形・砂時計シルエット）へ全面刷新。
       ・聖斧キャラ「メリル・ホープレイズ」(cid=5)は『assets/聖斧イメージ.jpg』を忠実に再現：
         漆黒のタイト修道ドレス（砂時計くびれ＆豊かなバストライン・深いハイスリット）、
         純白ハイネックウィンプル＆丸く開いた白胸当て＆優美なアーチの純白額バンド、波打つ金髪ウェーブロング、
         涼しげで妖艶なエメラルド瞳、フリル付き純白カフス、透け感のある黒ストッキング（両脚とも美しく視認）＆
         アンクルストラップ付黒ハイヒール、左手聖書＆右手の大断罪聖斧（シャープな三日月刃）を描画。
       ・他5キャラ（ニコラス／ロベル／ノクス／セツナ／アベリル）も公式パーツデザイン準拠の胸板・衣装・
         顔立ちへと全面ブラッシュアップ。当たり判定・ゲームロジックへの影響はゼロ。
       ========================================================================= */
    const PixelFighter = (() => {
      const DOT = 1; // 1ドット = 内部キャンバス 1x1 px（高解像ドット絵）
      const BW = 420, BH = 284;   // 長柄の聖斧が欠けないようバッファ拡大
      const OX = 210, OY = 240; // 足元原点(0,0)のドット座標（巨大聖斧の大振りも欠けない広域バッファ）

      // ★iOS Safari対策：drawImageが遅延実行されるため、1枚のcanvasを1P/2Pで共有すると
      //   後から描いたキャラの絵で上書きされ、両者が同じモーションに見える。キャラごとに専用canvasを持つ。
      const _pxCvMap = new WeakMap();
      function getPxCv(p) {
        let c = _pxCvMap.get(p);
        if (!c) {
          const cv = document.createElement('canvas');
          cv.width = BW; cv.height = BH;
          c = { cv, ctx: cv.getContext('2d') };
          _pxCvMap.set(p, c);
        }
        return c;
      }
      const pxImg = document.createElement('canvas').getContext('2d').createImageData(BW, BH);
      const pxMain = new Uint32Array(pxImg.data.buffer);
      const pxLayer = new Uint32Array(BW * BH);
      const pxTmp = new Uint32Array(BW * BH);

      // 飛び道具用ミニバッファ (96x68 ドット = 96x68 px)
      const PW = 96, PH = 68;
      const prCv = document.createElement('canvas');
      prCv.width = PW; prCv.height = PH;
      const prCtx = prCv.getContext('2d');
      const prImg = prCtx.createImageData(PW, PH);
      const prMain = new Uint32Array(prImg.data.buffer);
      const prLayer = new Uint32Array(PW * PH);

      const isLE = new Uint8Array(new Uint32Array([0x11223344]).buffer)[0] === 0x44;
      const pack = isLE
        ? (r, g, b, a = 255) => (((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0
        : (r, g, b, a = 255) => (((r & 255) << 24) | ((g & 255) << 16) | ((b & 255) << 8) | (a & 255)) >>> 0;

      const clamp255 = v => v < 0 ? 0 : v > 255 ? 255 : (v + 0.5) | 0;
      function packHex(hex, a = 255) {
        const [r, g, b] = hexToRgb(hex);
        return pack(r, g, b, a);
      }
      function shadeHex(hex, mul, add = 0) {
        const [r, g, b] = hexToRgb(hex);
        return pack(clamp255(r * mul + add), clamp255(g * mul + add), clamp255(b * mul + add), 255);
      }
      function mixHex(h1, h2, t) {
        const a = hexToRgb(h1), b = hexToRgb(h2);
        const toH = v => clamp255(v).toString(16).padStart(2, '0');
        return '#' + toH(a[0] + (b[0] - a[0]) * t) + toH(a[1] + (b[1] - a[1]) * t) + toH(a[2] + (b[2] - a[2]) * t);
      }
      function hslToHex(h, s, l) {
        h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        let r = 0, g = 0, b = 0;
        if (h < 60) { r = c; g = x; }
        else if (h < 120) { r = x; g = c; }
        else if (h < 180) { g = c; b = x; }
        else if (h < 240) { g = x; b = c; }
        else if (h < 300) { r = x; b = c; }
        else { r = c; b = x; }
        const toH = v => clamp255((v + m) * 255).toString(16).padStart(2, '0');
        return '#' + toH(r) + toH(g) + toH(b);
      }
      function makeRamp(hex, darkMul = 1.0) {
        return {
          hi: shadeHex(hex, 1.20 * darkMul, 22 * darkMul),
          mid: shadeHex(hex, 1.0 * darkMul, 0),
          sh: shadeHex(hex, 0.70 * darkMul, 0),
          dp: shadeHex(hex, 0.45 * darkMul, 0)
        };
      }
      function pickRamp(ramp, lx) {
        return lx > 0.30 ? ramp.hi : lx < -0.26 ? ramp.sh : ramp.mid;
      }

      const CHAR_BASE_PAL = [
        // 0: 弾キャラ（ニコラス・ストライフ）青×白戦術チェストアーマー＋ヘッドセット＋発光ガントレット
        { main: '#3378f0', sec: '#eef3fb', dark: '#1c283d', pants: '#27406b', boot: '#dce5f2', skin: '#f3c19b', hair: '#232d42', acc: '#64ebff' },
        // 1: 肉弾キャラ（ロベル・ルイーダ）赤×黒ツートンタンクトップ＋赤ハチマキ＋赤バンテージ＋鍛え抜かれた肉体
        { main: '#dc3838', sec: '#2a2e3d', dark: '#171a24', pants: '#bf3034', boot: '#2b2f3d', skin: '#ebac80', hair: '#3b261d', acc: '#ef4444' },
        // 2: 特殊キャラ（ノクス・ナイブス）紫忍装束×クロスベルト＋紫マフラー＆艶やかな紫髪＋魔眼
        { main: '#7a4ceb', sec: '#2e224a', dark: '#171029', pants: '#4e367d', boot: '#342554', skin: '#f2cfb6', hair: '#6c45c4', acc: '#ff6be6' },
        // 3: 修羅キャラ（セツナ・ジン）袖破れ朱色道着×大数珠×黒帯＋逆立ち黒茶髪＆白バンテージ・素足
        { main: '#e85d12', sec: '#2c2320', dark: '#181311', pants: '#d94e0f', boot: '#f0e7d8', skin: '#e6a275', hair: '#362119', acc: '#ff962e' },
        // 4: 疾風キャラ（アベリル・ゼファー）翠緑ノースリーブ道着ベスト×緑マスク＆スカーフ＋黒インナー＆装甲脛当て
        { main: '#2ea876', sec: '#1e302b', dark: '#121f1c', pants: '#27825c', boot: '#233b34', skin: '#f2c19c', hair: '#233138', acc: '#ffe047' },
        // 5: 聖斧キャラ（メリル・ホープレイズ）【聖斧イメージ準拠】艶やかな紫黒修道ドレス×純白ウィンプル×金髪ウェーブロング×透け感黒ストッキング×黒ハイヒール
        { main: '#2c233b', sec: '#f7f8fc', dark: '#161120', pants: '#4a3742', boot: '#171520', skin: '#ffe4d1', hair: '#f2c763', acc: '#f2c94c' },
        // 6: 進化キャラ（ミメシス・クローヴ / ネオ・サピエンス）純白×濃紺の近未来研究白衣＋シアン生体神経ライン＋銀白髪
        { main: '#e8effa', sec: '#162038', dark: '#0b1020', pants: '#1b263e', boot: '#0f172a', skin: '#eceaf6', hair: '#d8e2f0', acc: '#00e5ff' }
      ];

      function buildPalette(cid, vis) {
        const d = CHAR_BASE_PAL[cid] || CHAR_BASE_PAL[0];
        const st = vis.style || 'classic';
        let mainHex = vis.hasCustomCol ? vis.color : d.main;
        let accHex = vis.accCol || d.acc;
        if (st === 'prism') {
          const hue = (FR * 4) % 360;
          mainHex = hslToHex(hue, 90, 58);
          accHex = hslToHex(hue + 115, 95, 68);
        }
        const pantsHex = cid === 5
          ? (vis.hasCustomCol ? mixHex(d.skin, mainHex, 0.62) : '#59434e')
          : ((vis.hasCustomCol || st === 'prism') ? mixHex(mainHex, d.pants, 0.35) : d.pants);
        const hairHex = (cid === 2 && (vis.hasCustomCol || st === 'prism')) ? mixHex(mainHex, '#231c38', 0.42) : d.hair;
        const skinHex = st === 'armor' ? '#4a5568' : d.skin;
        const secHex = st === 'armor' ? '#cbd5e1' : d.sec;

        // シスター専用の黒ストッキング透過ハイライトランプ（中央は肌色がほんのり透け、輪郭は濃い黒ナイロンになる）
        const sheerBase = vis.hasCustomCol && cid === 5 ? mixHex('#231922', mainHex, 0.25) : '#261b26';
        const sheerHi = packHex(mixHex(skinHex, sheerBase, 0.44));
        const sheerMid = packHex(mixHex(skinHex, sheerBase, 0.70));
        const sheerSh = packHex('#1c141e');
        const sheerDp = packHex('#110c12');
        const sheerRamp = { hi: sheerHi, mid: sheerMid, sh: sheerSh, dp: sheerDp };
        const bSheerRamp = {
          hi: shadeHex(mixHex(skinHex, sheerBase, 0.44), 0.76),
          mid: shadeHex(mixHex(skinHex, sheerBase, 0.70), 0.76),
          sh: shadeHex('#1c141e', 0.76),
          dp: sheerDp
        };

        if (st === 'ink') {
          const inkM = mixHex(mainHex, '#e9ecef', 0.35);
          const inkP = mixHex(pantsHex, '#ced4da', 0.32);
          return {
            out: pack(8, 8, 12, 255),
            outerRim: vis.mirrorRim ? packHex('#ffd34d') : pack(241, 243, 245, 255),
            main: makeRamp(inkM), sec: makeRamp('#2b2d36'), dark: makeRamp('#17181e'),
            pants: makeRamp(inkP), boot: makeRamp('#212529'), skin: makeRamp('#ebe2d8'),
            hair: makeRamp('#14151a'), acc: makeRamp(accHex), wrap: makeRamp('#f1f3f5'),
            sheer: makeRamp('#3b3840'), bSheer: makeRamp('#3b3840', 0.75),
            bMain: makeRamp(inkM, 0.75), bSec: makeRamp('#2b2d36', 0.75), bDark: makeRamp('#17181e', 0.75),
            bPants: makeRamp(inkP, 0.75), bBoot: makeRamp('#212529', 0.75), bSkin: makeRamp('#ebe2d8', 0.75),
            bAcc: makeRamp(accHex, 0.78), bWrap: makeRamp('#f1f3f5', 0.75),
            eyeW: pack(255, 255, 255, 255), eyeP: pack(14, 14, 18, 255), mouth: pack(165, 45, 55, 255),
            isMecha: false
          };
        }

        const dk = st === 'neon' ? 0.82 : 1.0;
        let outerRim = 0;
        if (st === 'outline') outerRim = pack(255, 255, 255, 255);
        else if (st === 'neon') outerRim = shadeHex(mainHex, 1.35, 40);
        else if (st === 'prism') outerRim = pack(255, 248, 214, 255);
        if (vis.mirrorRim && !outerRim) outerRim = packHex('#ffd34d');

        return {
          out: pack(12, 13, 22, 255),
          outerRim,
          main: makeRamp(mainHex, dk), sec: makeRamp(secHex, dk), dark: makeRamp(d.dark, dk),
          pants: makeRamp(pantsHex, dk), boot: makeRamp(d.boot, dk), skin: makeRamp(skinHex, dk),
          hair: makeRamp(hairHex, dk), acc: makeRamp(accHex, 1.05), wrap: makeRamp('#eae6df', dk),
          sheer: sheerRamp, bSheer: bSheerRamp,
          bMain: makeRamp(mainHex, 0.76 * dk), bSec: makeRamp(secHex, 0.76 * dk), bDark: makeRamp(d.dark, 0.76 * dk),
          bPants: makeRamp(pantsHex, 0.76 * dk), bBoot: makeRamp(d.boot, 0.76 * dk), bSkin: makeRamp(skinHex, 0.76 * dk),
          bAcc: makeRamp(accHex, 0.78), bWrap: makeRamp('#eae6df', 0.76 * dk),
          eyeW: pack(255, 255, 255, 255), eyeP: pack(18, 20, 32, 255), mouth: pack(196, 68, 82, 255),
          isMecha: st === 'armor'
        };
      }

      function setPx(buf, w, h, x, y, col) {
        if (x >= 0 && x < w && y >= 0 && y < h && col) buf[y * w + x] = col;
      }

      function commitLayer(dst, src, w, h, outCol) {
        for (let y = 1; y < h - 1; y++) {
          const row = y * w;
          for (let x = 1; x < w - 1; x++) {
            const idx = row + x;
            const c = src[idx];
            if (c !== 0) {
              dst[idx] = c;
            } else if (outCol !== 0) {
              if (src[idx - w] !== 0 || src[idx + w] !== 0 || src[idx - 1] !== 0 || src[idx + 1] !== 0) {
                dst[idx] = outCol;
              }
            }
          }
        }
        src.fill(0);
      }

      function drawCapsule(buf, w, h, x1, y1, x2, y2, r1, r2, bandFn) {
        const dx = x2 - x1, dy = y2 - y1;
        const lenSq = dx * dx + dy * dy;
        const len = Math.sqrt(lenSq);
        const maxR = Math.max(r1, r2) + 1.2;
        const minX = Math.max(1, Math.floor(Math.min(x1, x2) - maxR));
        const maxX = Math.min(w - 2, Math.ceil(Math.max(x1, x2) + maxR));
        const minY = Math.max(1, Math.floor(Math.min(y1, y2) - maxR));
        const maxY = Math.min(h - 2, Math.ceil(Math.max(y1, y2) + maxR));
        let nx = 0, ny = -1;
        if (len > 0.001) {
          nx = dy / len; ny = -dx / len;
          if (nx * 0.55 + ny * (-0.83) < 0) { nx = -nx; ny = -ny; }
        }
        for (let py = minY; py <= maxY; py++) {
          const cy = py + 0.5;
          for (let px = minX; px <= maxX; px++) {
            const cx = px + 0.5;
            let t = 0;
            if (lenSq > 0.0001) {
              t = ((cx - x1) * dx + (cy - y1) * dy) / lenSq;
              if (t < 0) t = 0; else if (t > 1) t = 1;
            }
            const qx = x1 + dx * t, qy = y1 + dy * t;
            const r = r1 + (r2 - r1) * t;
            const ox = cx - qx, oy = cy - qy;
            if (ox * ox + oy * oy <= r * r) {
              const invR = r > 0.01 ? 1 / r : 1;
              const v = (ox * nx + oy * ny) * invR;
              const lx = (ox * invR) * 0.58 + (-oy * invR) * 0.81;
              const col = bandFn(t, v, lx);
              if (col) buf[py * w + px] = col;
            }
          }
        }
      }

      function drawBall(buf, w, h, cx0, cy0, r, ramp, hiBoost = 0) {
        const minX = Math.max(1, Math.floor(cx0 - r - 1));
        const maxX = Math.min(w - 2, Math.ceil(cx0 + r + 1));
        const minY = Math.max(1, Math.floor(cy0 - r - 1));
        const maxY = Math.min(h - 2, Math.ceil(cy0 + r + 1));
        for (let py = minY; py <= maxY; py++) {
          for (let px = minX; px <= maxX; px++) {
            const ox = (px + 0.5) - cx0, oy = (py + 0.5) - cy0;
            if (ox * ox + oy * oy <= r * r) {
              const lx = (ox / r) * 0.58 + (-oy / r) * 0.81 + hiBoost;
              buf[py * w + px] = pickRamp(ramp, lx);
            }
          }
        }
      }

      // 任意の凸・凹多角形をラスタライズしてシェーディングする汎用ポリゴン描画（武器刃・聖書・衣装ドレープをシャープに表現）
      function fillPoly(buf, w, h, pts, colFn) {
        let minX = w - 2, maxX = 1, minY = h - 2, maxY = 1;
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
        }
        minX = Math.max(1, Math.floor(minX));
        maxX = Math.min(w - 2, Math.ceil(maxX));
        minY = Math.max(1, Math.floor(minY));
        maxY = Math.min(h - 2, Math.ceil(maxY));
        const n = pts.length;
        for (let py = minY; py <= maxY; py++) {
          const cy = py + 0.5;
          for (let px = minX; px <= maxX; px++) {
            const cx = px + 0.5;
            let inside = false;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const xi = pts[i].x, yi = pts[i].y;
              const xj = pts[j].x, yj = pts[j].y;
              if (((yi > cy) !== (yj > cy)) && (cx < (xj - xi) * (cy - yi) / (yj - yi) + xi)) {
                inside = !inside;
              }
            }
            if (inside) {
              const c = colFn(cx, cy);
              if (c) buf[py * w + px] = c;
            }
          }
        }
      }

      // キャラクターごとの体型・頭身プロファイル（3/4斜め前向きの立体的な肩幅・胸幅・骨盤幅と自然な格ゲー比率）
      const CHAR_PROP = [
        // 0: ニコラス（均整の取れた戦術兵士体型）
        { hipUp: 2.2, shDrop: 1.0, headDrop: 2.2, shSpan: 4.0, hipSpan: 2.3, wHip: 6.4, wWaist: 5.5, wChest: 8.2, rThigh: 4.5, rKnee: 3.4, rAnkle: 2.7, rSh: 3.8, rEl: 3.0, rWr: 3.1, rFist: 3.5 },
        // 1: ロベル（圧倒的な逆三角形のマッシブ肉弾インファイター体型）
        { hipUp: 2.2, shDrop: 0.5, headDrop: 2.0, shSpan: 4.8, hipSpan: 2.6, wHip: 7.0, wWaist: 6.0, wChest: 9.6, rThigh: 5.2, rKnee: 4.0, rAnkle: 3.1, rSh: 4.7, rEl: 3.6, rWr: 3.7, rFist: 4.2 },
        // 2: ノクス（しなやかでシャープな細身暗殺者体型）
        { hipUp: 2.0, shDrop: 1.4, headDrop: 2.3, shSpan: 3.6, hipSpan: 2.1, wHip: 5.9, wWaist: 4.9, wChest: 7.4, rThigh: 4.1, rKnee: 3.1, rAnkle: 2.5, rSh: 3.4, rEl: 2.7, rWr: 2.8, rFist: 3.2 },
        // 3: セツナ（鍛え抜かれた武道家・道着体型）
        { hipUp: 2.2, shDrop: 0.8, headDrop: 2.0, shSpan: 4.5, hipSpan: 2.5, wHip: 6.8, wWaist: 5.8, wChest: 8.9, rThigh: 5.0, rKnee: 3.8, rAnkle: 2.8, rSh: 4.3, rEl: 3.4, rWr: 3.4, rFist: 3.9 },
        // 4: アベリル（俊敏でスタイリッシュなスピードスター体型）
        { hipUp: 2.0, shDrop: 1.2, headDrop: 2.2, shSpan: 3.8, hipSpan: 2.2, wHip: 6.1, wWaist: 5.0, wChest: 7.7, rThigh: 4.2, rKnee: 3.2, rAnkle: 2.6, rSh: 3.5, rEl: 2.8, rWr: 2.9, rFist: 3.3 },
        // 5: メリル（聖斧イメージ完全準拠：華奢な肩・キュッと締まった砂時計ウエスト・豊かで優美なバスト＆丸みのあるヒップ＆すらりとした長脚）
        { hipUp: 2.6, shDrop: 0.5, headDrop: 2.0, shSpan: 2.8, hipSpan: 3.2, wHip: 10.1, wWaist: 2.6, wChest: 8.2, rThigh: 5.6, rKnee: 4.0, rAnkle: 3.0, rSh: 2.65, rEl: 2.1, rWr: 3.2, rFist: 2.35 },
        // 6: ミメシス・クローヴ（長身で理知的かつ不気味な威圧感を放つマッドサイエンティスト／進化者体型）
        { hipUp: 2.3, shDrop: 0.9, headDrop: 2.1, shSpan: 4.1, hipSpan: 2.3, wHip: 6.3, wWaist: 5.1, wChest: 8.1, rThigh: 4.3, rKnee: 3.3, rAnkle: 2.6, rSh: 3.6, rEl: 2.9, rWr: 3.0, rFist: 3.4 }
      ];

      function drawTorso(buf, hx, hy, sx, sy, prop, cid, pal) {
        const dx = sx - hx, dy = sy - hy;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len;
        // 前方（キャラが向いている方向＝右向き座標系）の法線ベクトル（dyは負なので (-uy, ux) = (+, 0)）
        const fxN = -uy, fyN = ux;
        const px0 = hx - ux * (cid === 5 ? 1.8 : 2.4), py0 = hy - uy * (cid === 5 ? 1.8 : 2.4);
        const px1 = sx + ux * 1.5, py1 = sy + uy * 1.5;
        const coreWhite = pack(255, 255, 255, 255);
        const beltBuckle = packHex('#cbd5e1');

        if (cid === 5) {
          // ★聖斧イメージ準拠：漆黒のタイト修道ドレス（ボディラインが美しく際立つ砂時計シルエット）＋丸く開いた純白ウィンプル胸当て
          const wx = hx + dx * 0.44 - fxN * 0.4, wy = hy + dy * 0.44 - fyN * 0.4;
          // 骨盤〜くびれ（丸みのあるヒップから細いくびれへ滑らかに絞る）
          drawCapsule(buf, BW, BH, px0, py0, wx, wy, prop.wHip, prop.wWaist, (t, v, lx) => {
            const drape = Math.sin(t * 20) * 0.10;
            return pickRamp(pal.main, lx + drape);
          });
          // くびれ〜胸元（純白のU字ラウンドウィンプル襟当て）
          drawCapsule(buf, BW, BH, wx, wy, px1, py1, prop.wWaist, prop.wChest, (t, v, lx) => {
            const uCurve = 0.54 + (v - 0.12) * (v - 0.12) * 0.36;
            if (t > uCurve && v > -0.58) {
              if (t < uCurve + 0.07) return pal.sec.sh; // 白ウィンプル下の繊細な影
              return pickRamp(pal.sec, lx + 0.15);
            }
            return pickRamp(pal.main, lx + (t > 0.20 && t < 0.54 && v > 0.05 ? 0.18 : 0));
          });
          // 前方へ立体的に張り出す豊かなバストライン（聖斧イメージの艶やかなハイライトとアンダーの陰影）
          const bx = hx + dx * 0.65 + fxN * 2.85, by = hy + dy * 0.65 + fyN * 2.85;
          const minX = Math.max(1, Math.floor(bx - 6)), maxX = Math.min(BW - 2, Math.ceil(bx + 6));
          const minY = Math.max(1, Math.floor(by - 6)), maxY = Math.min(BH - 2, Math.ceil(by + 6));
          const bRad = 4.15;
          for (let py = minY; py <= maxY; py++) {
            for (let px = minX; px <= maxX; px++) {
              const ox = (px + 0.5) - bx, oy = (py + 0.5) - by;
              if (ox * ox + oy * oy <= bRad * bRad) {
                const lx = (ox / bRad) * 0.62 + (-oy / bRad) * 0.78;
                if ((-oy / bRad) > 0.56) buf[py * BW + px] = pal.sec.sh;
                else buf[py * BW + px] = lx > 0.18 ? pal.main.hi : lx < -0.28 ? pal.main.dp : pal.main.mid;
              }
            }
          }
          return;
        }

        // 男性・他5キャラ：3/4斜め前向きの厚みあるウエスト〜胸板テーパー構造で堂々とした格ゲー体型を実現
        const mx = hx + dx * 0.38, my = hy + dy * 0.38;
        // 下腹部・骨盤・ベルト周り
        drawCapsule(buf, BW, BH, px0, py0, mx, my, prop.wHip, prop.wWaist, (t, v, lx) => {
          if (t < 0.42) return pickRamp(pal.pants, lx - 0.05);
          if (t < 0.76) {
            if (cid === 0 || cid === 1 || pal.isMecha) {
              return (v > 0.12 && v < 0.58) ? beltBuckle : pickRamp(pal.dark, lx);
            }
            if (cid === 2) return Math.abs(t - 0.60) < 0.10 ? pal.main.hi : pickRamp(pal.sec, lx);
            if (cid === 3) return pickRamp(pal.sec, lx); // 黒帯
            if (cid === 4) return pickRamp(pal.main, lx - 0.14); // 道着帯
            if (cid === 6) return (v > 0.12 && v < 0.52) ? pal.acc.hi : pickRamp(pal.sec, lx);
          }
          if (cid === 1) {
            if (v < -0.22 || v > 0.74) return pickRamp(pal.sec, lx);
            const abShade = (Math.abs(v - 0.24) < 0.10) ? -0.20 : 0.08;
            return pickRamp(pal.main, lx + abShade);
          }
          return pickRamp(pal.main, lx);
        });

        // 胸郭・肩周り（立体的な大胸筋・チェストアーマー・道着の襟合わせ）
        drawCapsule(buf, BW, BH, mx, my, px1, py1, prop.wWaist, prop.wChest, (t, v, lx) => {
          if (pal.isMecha) {
            if (t > 0.46 && t < 0.74 && v > 0.14 && v < 0.66) return pal.acc.hi;
            if (t > 0.28 && v > -0.38) return pickRamp(pal.sec, lx + 0.1);
            return pickRamp(pal.main, lx);
          }
          if (cid === 0) {
            // ニコラス：白×青の立体チェストアーマープレート＋発光コア＋ダークインナー腹筋
            if (t > 0.30) {
              if (t > 0.54 && t < 0.70 && v > 0.26 && v < 0.62) return (v > 0.38 && v < 0.50) ? coreWhite : pal.acc.hi;
              if (t > 0.78 && v > -0.20 && v < 0.55) return pickRamp(pal.main, lx);
              if (v > -0.42) return Math.abs(v - 0.18) < 0.07 ? pal.dark.mid : pickRamp(pal.sec, lx + 0.1);
              return pickRamp(pal.dark, lx);
            }
            return (v > -0.15 && v < 0.56) ? pickRamp(pal.dark, lx) : pickRamp(pal.main, lx);
          }
          if (cid === 1) {
            // ロベル：赤×黒サイド切替タンクトップ＋逞しい鎖骨・大胸筋の分割陰影
            if (t > 0.72 && v > -0.18 && v < 0.68) return pickRamp(pal.skin, lx + 0.08);
            if (v < -0.26 || (v > 0.72 && t > 0.45)) return pickRamp(pal.sec, lx);
            const pecSplit = (Math.abs(v - 0.26) < 0.07 && t > 0.35) || (Math.abs(t - 0.42) < 0.06 && v > 0.0 && v < 0.60);
            return pickRamp(pal.main, lx + (pecSplit ? -0.22 : 0.10));
          }
          if (cid === 2) {
            // ノクス：紫忍装束のV字襟合わせ＋斜めクロスレザーハーネス＆銀バックル
            const d1 = Math.abs((t - 0.10) * 1.35 - (v + 0.42));
            const d2 = Math.abs((0.90 - t) * 1.35 - (v + 0.42));
            if (Math.abs(t - 0.50) < 0.09 && Math.abs(v - 0.15) < 0.18) return beltBuckle;
            if (d1 < 0.17 || d2 < 0.17) return pickRamp(pal.dark, lx);
            if (t > 0.66 && Math.abs(v - 0.20) < 0.24) return pickRamp(pal.sec, lx);
            return pickRamp(pal.main, lx);
          }
          if (cid === 3) {
            // セツナ：袖無し破れ朱色道着＋首元の大きな茶数珠ネックレス＋逞しい胸板Vゾーン
            if (t > 0.56 && Math.abs(v - 0.18) < 0.60 && ((Math.floor(t * 10 + v * 7)) % 2 === 0)) {
              return pickRamp(pal.hair, lx + 0.24);
            }
            if (t > 0.32 && v > 0.08 && v < (0.22 + (t - 0.32) * 0.95)) {
              return pickRamp(pal.skin, lx + 0.08);
            }
            if (Math.abs(v - (0.06 + (t - 0.28) * 0.9)) < 0.11 && t > 0.22) return pickRamp(pal.main, lx - 0.22);
            return pickRamp(pal.main, lx);
          }
          if (cid === 6) {
            // ミメシス・クローヴ：純白ハイカラー研究白衣＋濃紺インナースーツ＋胸元のシアン生体コア＆神経ライン
            if (t > 0.52 && t < 0.72 && v > 0.16 && v < 0.52) return (v > 0.28 && v < 0.40) ? coreWhite : pal.acc.hi;
            if (v > 0.08 && v < 0.58) return pickRamp(pal.sec, lx);
            if (Math.abs(v - 0.06) < 0.09 || Math.abs(v - 0.60) < 0.09) return pal.acc.mid;
            return pickRamp(pal.main, lx + 0.08);
          }
          // アベリル(cid=4)：翠緑のノースリーブ道着ベスト＋黒ハイネックインナー
          if (t > 0.38 && v > 0.12 && v < (0.26 + (t - 0.38) * 0.85)) return pickRamp(pal.dark, lx);
          if (Math.abs(v - (0.10 + (t - 0.32) * 0.8)) < 0.12 && t > 0.26) return pal.main.hi;
          return pickRamp(pal.main, lx);
        });
      }

      // 股関節〜太もも〜膝〜すね〜足先を一体レイヤーで描画
      function drawLeg(buf, hx, hy, kx, ky, ax, ay, shinAngDeg, ankleLocalY, grounded, prop, cid, pal, isBack) {
        const pPants = isBack ? pal.bPants : pal.pants;
        const pMain  = isBack ? pal.bMain  : pal.main;
        const pSec   = isBack ? pal.bSec   : pal.sec;
        const pBoot  = isBack ? pal.bBoot  : pal.boot;
        const pSkin  = isBack ? pal.bSkin  : pal.skin;
        const pWrap  = isBack ? pal.bWrap  : pal.wrap;
        const pSheer = isBack ? pal.bSheer : pal.sheer;

        const rHip = prop.rThigh;
        const rKnee = prop.rKnee;
        const rAnkle = prop.rAnkle;

        const effAy = (grounded && ankleLocalY >= -5) ? Math.min(ay, OY - 1.4) : ay;

        // 1. 太もも (Hip -> Knee)
        drawCapsule(buf, BW, BH, hx, hy, kx, ky, rHip, rKnee, (t, v, lx) => {
          if (cid === 5 && !pal.isMecha) {
            // ★聖斧イメージ準拠：ハイスリットからスラリと伸びる透け感黒ストッキング美脚
            if (t < 0.18) return pickRamp(pMain, lx);
            return (lx > 0.14 && Math.abs(v) < 0.56) ? pSheer.hi : (lx < -0.22 || Math.abs(v) > 0.76) ? pSheer.sh : pSheer.mid;
          }
          if (cid === 0 && t > 0.32 && t < 0.70 && v < -0.15) return pickRamp(pal.dark, lx);
          if (cid === 1 && Math.abs(v + 0.15) < 0.30) return pickRamp(pSec, lx);
          if (cid === 2 && t > 0.35 && t < 0.65 && Math.abs(v) < 0.35) return pickRamp(pSec, lx);
          if (cid === 3 && t > 0.80) return ((Math.floor((v + 1) * 6) % 2 === 0)) ? pickRamp(pSkin, lx) : pickRamp(pPants, lx);
          return pickRamp(pPants, lx);
        });

        // 2. すね・ふくらはぎ (Knee -> Ankle)
        drawCapsule(buf, BW, BH, kx, ky, ax, effAy, rKnee + (cid === 0 || cid === 4 ? 0.3 : cid === 5 ? 0.15 : 0.12), rAnkle, (t, v, lx) => {
          if (pal.isMecha) return v > 0 ? pickRamp(pSec, lx + 0.1) : pickRamp(pMain, lx);
          if (cid === 5) {
            // 足首まで継ぎ目のない透け感黒ストッキング＋足首の細い黒アンクルストラップ（白ソックスに見えないよう上品な黒ストラップに）
            if (t > 0.80 && t < 0.88) return pBoot.dp;
            if (t >= 0.88) return pickRamp(pBoot, lx);
            return (lx > 0.16 && Math.abs(v) < 0.52) ? pSheer.hi : (lx < -0.22 || Math.abs(v) > 0.76) ? pSheer.sh : pSheer.mid;
          }
          if (cid === 0) {
            return (t > 0.12 && v > -0.15) ? pickRamp(pBoot, lx + 0.12) : pickRamp(pMain, lx);
          }
          if (cid === 1) {
            if (t < 0.38) return pickRamp(pPants, lx);
            return pickRamp(t > 0.75 ? pSec : pMain, lx + ((Math.floor(t * 14) % 2 === 0) ? 0.12 : -0.14));
          }
          if (cid === 2) {
            if (t < 0.30) return pickRamp(pPants, lx);
            return pickRamp(pSec, lx + ((Math.floor(t * 15) % 2 === 0) ? 0.1 : -0.15));
          }
          if (cid === 3) {
            if (t < 0.42) return pickRamp(pPants, lx);
            if (t < 0.86) return pickRamp(pWrap, lx + ((Math.floor(t * 15) % 2 === 0) ? 0.12 : -0.12));
            return pickRamp(pSkin, lx);
          }
          if (cid === 6) {
            if (Math.abs(v - 0.22) < 0.10 && t > 0.20 && t < 0.82) return pal.acc.mid;
            return t < 0.55 ? pickRamp(pPants, lx) : pickRamp(pBoot, lx);
          }
          return (t > 0.14 && v > 0.02) ? pickRamp(pMain, lx + 0.14) : pickRamp(pSec, lx);
        });

        // 3. 膝ディテール
        const kneeR = rKnee * 0.92;
        if (pal.isMecha || cid === 0) {
          drawBall(buf, BW, BH, kx + 0.35, ky, kneeR, pBoot, 0.18);
        } else if (cid === 5) {
          drawBall(buf, BW, BH, kx + 0.15, ky, kneeR * 0.88, pSheer, 0.12);
        } else if (cid === 1 || cid === 2) {
          drawBall(buf, BW, BH, kx + 0.3, ky, kneeR * 0.92, pSec, 0.08);
        } else if (cid === 3) {
          drawBall(buf, BW, BH, kx, ky, kneeR * 0.92, pPants, 0.08);
        } else {
          drawBall(buf, BW, BH, kx + 0.3, ky, kneeR * 0.92, pMain, 0.12);
        }

        // 4. 靴・ハイヒール・足先
        let hxF, hyF, txF, tyF;
        if (grounded && ankleLocalY >= -5) {
          if (shinAngDeg < -38) {
            hxF = ax - 1.3; hyF = effAy - 1.0;
            txF = ax + (cid === 5 ? 3.4 : 4.0); tyF = Math.min(OY - 1.0, effAy + 0.3);
          } else {
            hxF = ax - (cid === 5 ? 1.1 : 1.4); hyF = effAy + (cid === 5 ? -0.5 : 0.1);
            txF = ax + (cid === 5 ? 3.8 : 4.5); tyF = Math.min(OY - 1.0, effAy + 0.3);
          }
        } else {
          const sAng = Math.atan2(effAy - ky, ax - kx);
          const fAng = sAng - 0.95;
          const cs = Math.cos(fAng), sn = Math.sin(fAng);
          hxF = ax - cs * 1.1; hyF = effAy - sn * 1.1;
          txF = ax + cs * (cid === 5 ? 3.8 : 4.4); tyF = effAy + sn * (cid === 5 ? 3.8 : 4.4);
        }
        drawCapsule(buf, BW, BH, hxF, hyF, txF, tyF, cid === 5 ? 1.95 : 2.4, cid === 5 ? 1.4 : 2.0, (t, v, lx) => {
          if (cid === 5 && !pal.isMecha) {
            // ★聖斧イメージ準拠：艶のある黒エナメル・ポインテッドトゥ・ハイヒール（裏面に紅いレッドソール＆白いツヤ反射）
            if (v < -0.40 && t < 0.62) return packHex('#a61e34');
            if (t > 0.35 && t < 0.72 && v > 0.32) return pSec.hi;
            return pickRamp(pBoot, lx + 0.1);
          }
          if (cid === 3 && !pal.isMecha) return t < 0.42 ? pickRamp(pWrap, lx) : pickRamp(pSkin, lx);
          if (cid === 0 || pal.isMecha) return v < -0.35 ? pal.dark.mid : (t > 0.45 ? pickRamp(pBoot, lx) : pickRamp(pMain, lx));
          if (cid === 1) return t > 0.78 ? pickRamp(pSkin, lx) : (t > 0.35 && t < 0.65 ? pickRamp(pMain, lx) : pickRamp(pBoot, lx));
          return v < -0.4 ? pal.dark.mid : pickRamp(pBoot, lx);
        });
        if (cid === 5 && !pal.isMecha && grounded && ankleLocalY >= -5) {
          const heelX = Math.round(hxF + 0.3), heelY = Math.round(hyF + 0.9);
          setPx(buf, BW, BH, heelX, heelY, pBoot.dp);
          setPx(buf, BW, BH, heelX, Math.min(OY - 1, heelY + 1), pBoot.dp);
        }
      }

      // 肩〜上腕〜肘〜前腕〜拳を一体レイヤーで描画
      function drawArm(buf, sx, sy, ex, ey, wx, wy, prop, cid, pal, isBack, handEquip, extAmt) {
        const pMain = isBack ? pal.bMain : pal.main;
        const pSec  = isBack ? pal.bSec  : pal.sec;
        const pSkin = isBack ? pal.bSkin : pal.skin;
        const pWrap = isBack ? pal.bWrap : pal.wrap;
        const pAcc  = isBack ? pal.bAcc  : pal.acc;
        const pBoot = isBack ? pal.bBoot : pal.boot;

        const punchBoost = (!isBack && extAmt > 8 && cid !== 5) ? Math.min(0.55, (extAmt - 8) * 0.03) : 0;
        const rSh = prop.rSh;
        const rEl = prop.rEl + punchBoost * 0.4;
        const rWr = prop.rWr + punchBoost * 0.8;
        const rFist = (handEquip === 'glove' ? prop.rFist + 0.55 : prop.rFist) + punchBoost;

        // 上腕（三角筋の丸みと衣装袖）
        drawCapsule(buf, BW, BH, sx, sy, ex, ey, rSh, rEl, (t, v, lx) => {
          if (cid === 5 && !pal.isMecha) {
            return pickRamp(pMain, lx + 0.06);
          }
          if (pal.isMecha || cid === 0) {
            if (t < 0.58) return v > -0.1 ? pickRamp(pBoot, lx + 0.14) : pickRamp(pMain, lx);
            return pickRamp(pal.dark, lx);
          }
          if (cid === 1) {
            return (t > 0.48 && t < 0.66) ? pickRamp(pMain, lx) : pickRamp(pSkin, lx + (t < 0.45 ? 0.08 : 0));
          }
          if (cid === 2) return t < 0.46 ? pickRamp(pMain, lx) : pickRamp(pSec, lx);
          if (cid === 3) return (t > 0.52 && t < 0.68) ? pickRamp(pWrap, lx) : pickRamp(pSkin, lx + 0.06);
          if (cid === 6) return Math.abs(t - 0.72) < 0.07 ? pAcc.hi : pickRamp(pMain, lx + 0.08);
          if (t < 0.28) return pickRamp(pMain, lx);
          if (t < 0.62) return pickRamp(pSec, lx);
          return pickRamp(pSkin, lx);
        });

        // 前腕（ガントレット・バンテージ・フリル付き純白カフス）
        drawCapsule(buf, BW, BH, ex, ey, wx, wy, rEl + (cid === 0 ? 0.4 : cid === 5 ? 0.15 : 0.15), rWr + (cid === 0 ? 0.35 : cid === 5 ? 0.42 : 0), (t, v, lx) => {
          if (cid === 5 && !pal.isMecha) {
            // ★聖斧イメージ準拠：手首に向かって上品に広がる純白のフリルカフス袖口（金色の汚れが入らない純白仕立て）
            if (t > 0.58) {
              const frill = (t > 0.82 && Math.abs(Math.sin(v * 9)) > 0.62);
              return frill ? pSec.hi : pickRamp(pSec, lx + 0.16);
            }
            return pickRamp(pMain, lx + 0.04);
          }
          if (handEquip === 'wrap' || cid === 3) {
            if (t < 0.22) return pickRamp(pSkin, lx);
            return pickRamp(pWrap, lx + ((Math.floor(t * 14) % 2 === 0) ? 0.12 : -0.12));
          }
          if (cid === 0 || pal.isMecha) {
            if (t > 0.22 && t < 0.82 && Math.abs(v - 0.1) < 0.28) return pAcc.hi;
            return pickRamp(pMain, lx + 0.1);
          }
          if (cid === 1) {
            if (t < 0.28) return pickRamp(pSkin, lx);
            return pickRamp(pMain, lx + ((Math.floor(t * 14) % 2 === 0) ? 0.12 : -0.12));
          }
          if (cid === 2) {
            if (t < 0.24) return pickRamp(pSkin, lx);
            return pickRamp(pSec, lx + ((Math.floor(t * 14) % 2 === 0) ? 0.1 : -0.14));
          }
          if (cid === 6) {
            if (t > 0.65) return pickRamp(pSec, lx);
            return Math.abs(v - 0.15) < 0.14 ? pAcc.hi : pickRamp(pMain, lx + 0.06);
          }
          if (t < 0.22) return pickRamp(pSkin, lx);
          return Math.abs(v - 0.25) < 0.14 ? pMain.hi : pickRamp(pSec, lx + 0.08);
        });

        const fRamp = cid === 5 ? pSkin : handEquip === 'glove' ? pMain : (cid === 0 || pal.isMecha) ? pMain : cid === 1 ? pMain : cid === 2 ? pSec : cid === 3 ? pSkin : pSec;
        drawBall(buf, BW, BH, wx, wy, rFist, fRamp, 0.12);
        if ((cid === 1 || cid === 2) && !pal.isMecha) {
          setPx(buf, BW, BH, Math.round(wx + 0.9), Math.round(wy), pSkin.hi);
          setPx(buf, BW, BH, Math.round(wx + 0.9), Math.round(wy + 0.9), pSkin.mid);
        } else if (cid === 0 || pal.isMecha) {
          setPx(buf, BW, BH, Math.round(wx), Math.round(wy), pAcc.hi);
        }
      }

      // 28x28 高精細手打ちドット絵ヘッド＆表情
      const HW = 28, HH = 28;
      const headGrid = new Uint32Array(HW * HH);
      function buildHead(cid, expr, pal, headEquip, waveDot) {
        headGrid.fill(0);
        const put = (x, y, c) => { if (x >= 0 && x < HW && y >= 0 && y < HH && c) headGrid[y * HW + x] = c; };
        const rect = (x0, y0, w, h, c) => {
          for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) put(x, y, c);
        };

        if (cid === 5 && !pal.isMecha) {
          // =====================================================================
          // ★聖斧シスター（メリル）専用 28x28 高精細美少女シスターヘッド（聖斧イメージ完全準拠）
          // =====================================================================
          const lash = packHex('#291f2e');
          const brow = shadeHex('#d4a74a', 0.75);
          const irisSh = packHex('#2e6b5e');
          const irisMid = packHex('#52a88c');
          const irisHi = packHex('#a6f0d0');
          const blush = packHex('#f7b5b5');
          const lip = packHex('#e5788c');

          // 0. 背面の黒ベールシルエット＆首元の純白ハイネック修道襟
          if (headEquip === 'veil' || headEquip === 'auto') {
            rect(4, 3, 17, 16, pal.main.dp);
            rect(3, 6, 4, 15, pal.main.sh);
            rect(2, 10, 3, 13, pal.main.mid);
          }
          // 純白ハイネックカラー（顎下〜首元を包む白い修道タートル襟）
          rect(10, 19, 8, 4, pal.sec.mid);
          rect(11, 19, 6, 3, pal.sec.hi);
          rect(10, 19, 7, 1, pal.sec.sh);

          // 1. 美しくシャープな小顔・顎ライン (x: 10..20, y: 9..19)
          rect(10, 9, 10, 7, pal.skin.mid);
          rect(11, 16, 8, 2, pal.skin.mid);
          rect(13, 18, 4, 1, pal.skin.mid);
          rect(13, 9, 7, 6, pal.skin.hi);
          rect(14, 15, 5, 2, pal.skin.hi);
          rect(10, 10, 2, 6, pal.skin.sh);

          // 2. 瞳・まつ毛・唇（聖斧イメージの涼しげで妖艶なエメラルド瞳）
          if (expr === 'dmg') {
            put(13, 11, brow); put(14, 12, brow); put(18, 12, brow); put(19, 11, brow);
            put(13, 13, lash); put(14, 14, lash); put(13, 15, lash);
            put(18, 13, lash); put(17, 14, lash); put(18, 15, lash);
            put(12, 15, blush);
            rect(15, 17, 2, 1, lip);
          } else if (expr === 'pray') {
            put(13, 11, brow); put(14, 11, brow); put(18, 11, brow); put(19, 11, brow);
            rect(13, 14, 3, 1, lash); put(12, 13, lash);
            rect(18, 14, 2, 1, lash);
            put(12, 15, blush);
            rect(15, 17, 2, 1, lip);
          } else if (expr === 'atk') {
            put(13, 11, brow); put(14, 12, brow); put(15, 12, brow);
            put(18, 12, brow); put(19, 11, brow);
            rect(12, 12, 4, 1, lash);
            put(13, 13, pal.eyeW); put(14, 13, irisSh); put(15, 13, irisMid);
            put(13, 14, pal.eyeW); put(14, 14, irisHi); put(15, 14, irisMid);
            put(13, 12, pal.eyeW);
            rect(18, 12, 2, 1, lash);
            put(18, 13, irisSh); put(19, 13, pal.eyeW);
            put(18, 14, irisHi);
            put(12, 15, blush);
            rect(15, 16, 2, 2, lip); put(15, 16, pal.eyeW);
          } else {
            put(13, 11, brow); put(14, 11, brow); put(15, 11, brow);
            put(18, 11, brow); put(19, 11, brow);
            rect(12, 12, 4, 1, lash); put(11, 12, lash);
            put(13, 13, pal.eyeW); put(14, 13, irisSh); put(15, 13, irisMid);
            put(13, 14, pal.eyeW); put(14, 14, irisHi); put(15, 14, irisMid);
            put(13, 12, pal.eyeW);
            rect(18, 12, 2, 1, lash); put(20, 12, lash);
            put(18, 13, irisSh); put(19, 13, pal.eyeW);
            put(18, 14, irisHi); put(19, 14, irisMid);
            put(17, 15, pal.skin.sh);
            put(12, 15, blush); put(19, 15, blush);
            put(15, 17, lip); put(16, 17, lip);
          }

          // 3. 金髪前髪＆頬を包んで胸元へ波打つウェーブロングサイドヘア
          rect(9, 7, 12, 3, pal.hair.mid);
          rect(10, 7, 10, 2, pal.hair.hi);
          put(11, 10, pal.hair.mid); put(12, 10, pal.hair.hi); put(12, 11, pal.hair.mid);
          put(14, 10, pal.hair.hi); put(16, 10, pal.hair.mid); put(17, 10, pal.hair.hi); put(17, 11, pal.hair.mid);
          put(19, 10, pal.hair.mid); put(20, 10, pal.hair.sh); put(20, 11, pal.hair.sh);
          const wy = Math.round(waveDot * 0.5);
          rect(7, 8, 3, 8, pal.hair.mid);
          rect(8, 9, 2, 7, pal.hair.hi);
          rect(6, 15, 3, 6, pal.hair.mid);
          rect(7, 16, 2, 5, pal.hair.hi);
          rect(7, 21, 3, 4 + Math.max(0, wy), pal.hair.mid);
          put(8, 22, pal.hair.hi); put(9, 24 + Math.max(0, wy), pal.hair.hi);
          put(6, 18, pal.hair.sh); put(7, 25 + Math.max(0, wy), pal.hair.sh);
          rect(20, 9, 2, 7, pal.hair.mid);
          rect(21, 14, 2, 6, pal.hair.sh);
          put(20, 11, pal.hair.hi); put(21, 16, pal.hair.mid); put(22, 20, pal.hair.mid);

          // 4. 頭上の修道シスターベール（聖斧イメージ準拠：丸みのある黒ベール外殻＋額を優美なラウンドアーチで包む純白額バンド）
          if (headEquip === 'veil' || headEquip === 'auto') {
            rect(9, 1, 10, 2, pal.main.mid);
            rect(10, 1, 8, 1, pal.main.hi);
            rect(7, 2, 14, 3, pal.main.mid);
            rect(5, 4, 4, 6, pal.main.mid);
            rect(4, 7, 3, 10, pal.main.sh);
            put(21, 4, pal.main.mid); put(21, 5, pal.main.sh); put(22, 6, pal.main.sh); put(22, 7, pal.main.dp);
            // アーチ状に丸みを持たせた純白ヘッドバンド
            rect(10, 3, 9, 1, pal.sec.hi);
            rect(9, 4, 11, 2, pal.sec.hi);
            rect(8, 5, 13, 2, pal.sec.hi);
            rect(9, 6, 11, 1, pal.sec.mid);
            put(8, 6, pal.sec.mid); put(20, 6, pal.sec.mid);
          }
        } else {
          // =====================================================================
          // ★男性・他5キャラ（ニコラス / ロベル / ノクス / セツナ / アベリル）の 28x28 本格格ゲーヘッド
          // =====================================================================
          const collarRamp = (cid === 0 || cid === 2) ? pal.main : cid === 4 ? pal.main : pal.skin;
          rect(9, 19, 8, 4, collarRamp.sh);
          rect(11, 19, 6, 3, collarRamp.mid);

          // 1. 精悍な輪郭・耳・顎ライン (x: 9..20, y: 8..19)
          rect(9, 8, 11, 8, pal.skin.mid);
          rect(10, 16, 9, 2, pal.skin.mid);
          rect(12, 18, 6, 1, pal.skin.sh);
          rect(12, 8, 8, 6, pal.skin.hi);
          rect(13, 14, 6, 3, pal.skin.hi);
          rect(9, 9, 2, 7, pal.skin.sh);
          rect(7, 12, 2, 4, pal.skin.mid);
          put(7, 14, pal.skin.sh); put(8, 13, pal.skin.sh);

          if (pal.isMecha) {
            rect(9, 8, 11, 11, pal.sec.mid);
            rect(11, 8, 9, 4, pal.sec.hi);
            rect(12, 12, 8, 3, expr === 'dmg' ? packHex('#ff4d6d') : pal.acc.hi);
            rect(13, 12, 2, 1, pal.eyeW);
            rect(11, 16, 8, 3, pal.dark.mid);
          } else {
            const browCol = pal.hair.dp;
            const pupilCol = (cid === 2 || cid === 6) ? pal.acc.hi : pal.eyeP;
            if (expr === 'dmg') {
              put(12, 10, browCol); put(13, 11, browCol); put(14, 11, browCol);
              put(18, 11, browCol); put(19, 10, browCol);
              put(12, 12, pal.eyeP); put(13, 13, pal.eyeP); put(14, 13, pal.eyeP); put(12, 14, pal.eyeP);
              put(18, 12, pal.eyeP); put(17, 13, pal.eyeP); put(18, 14, pal.eyeP);
              rect(13, 16, 5, 2, pal.eyeW);
              put(13, 17, pal.skin.sh);
            } else if (expr === 'atk') {
              put(11, 10, browCol); put(12, 10, browCol); put(13, 11, browCol); put(14, 11, browCol);
              put(18, 11, browCol); put(19, 10, browCol);
              rect(12, 12, 3, 2, pal.eyeW); rect(13, 12, 2, 2, pupilCol); put(13, 12, pal.eyeW);
              rect(18, 12, 2, 2, pal.eyeW); put(18, 12, pupilCol); put(18, 13, pupilCol);
              rect(14, 15, 4, 3, pal.mouth);
              rect(14, 15, 3, 1, pal.eyeW);
            } else {
              rect(11, 11, 4, 1, browCol); put(15, 12, browCol);
              rect(18, 11, 2, 1, browCol);
              rect(12, 12, 3, 2, pal.eyeW);
              put(13, 12, pupilCol); put(14, 12, pupilCol); put(13, 13, pupilCol); put(14, 13, pupilCol);
              put(12, 12, pal.eyeW);
              put(18, 12, pupilCol); put(19, 12, pal.eyeW); put(18, 13, pupilCol);
              put(17, 14, pal.skin.sh);
              rect(14, 16, 3, 1, pal.skin.sh);
            }
          }

          // アベリル：鼻〜顎を覆う精悍な翠緑フェイスマスク
          if (cid === 4 && !pal.isMecha) {
            rect(9, 14, 11, 5, pal.main.sh);
            rect(11, 14, 9, 4, pal.main.mid);
            rect(13, 14, 6, 2, pal.main.hi);
            rect(9, 19, 9, 3, pal.main.mid);
          }

          // 3. キャラ別本格ヘアスタイル（丸みやヘルメット感を排し、動きのあるシャープな毛束シルエットへ造形）
          if (pal.isMecha) {
            rect(7, 4, 13, 5, pal.main.mid);
            rect(9, 3, 10, 3, pal.main.hi);
            rect(5, 7, 4, 9, pal.main.sh);
            rect(13, 1, 2, 3, pal.acc.hi);
          } else if (cid === 0) {
            rect(6, 3, 14, 5, pal.hair.mid);
            rect(8, 2, 10, 3, pal.hair.hi);
            rect(5, 6, 4, 9, pal.hair.mid);
            rect(4, 8, 2, 6, pal.hair.sh);
            put(6, 2, pal.hair.mid); put(12, 1, pal.hair.hi); put(16, 2, pal.hair.hi); put(20, 4, pal.hair.mid);
            rect(10, 8, 2, 2, pal.hair.mid); put(11, 10, pal.hair.sh);
            rect(14, 8, 2, 2, pal.hair.hi); put(15, 10, pal.hair.mid);
            rect(18, 8, 3, 2, pal.hair.mid); put(20, 10, pal.hair.sh);
          } else if (cid === 1) {
            rect(6, 3, 14, 5, pal.hair.mid);
            rect(5, 6, 4, 8, pal.hair.sh);
            rect(5, 2, 3, 2, pal.hair.mid); put(4, 1, pal.hair.mid);
            rect(8, 1, 3, 3, pal.hair.hi); put(9, 0, pal.hair.hi);
            rect(12, 0, 3, 3, pal.hair.hi); put(13, 0, pal.hair.hi);
            rect(16, 1, 3, 3, pal.hair.mid); put(18, 1, pal.hair.hi);
            put(20, 3, pal.hair.mid); put(21, 4, pal.hair.sh);
            put(4, 5, pal.hair.sh); put(3, 7, pal.hair.dp);
          } else if (cid === 2) {
            // ノクス：後方へレイヤーが跳ね、片目を掠めるシャープな紫アシンメトリーヘア（丸ヘルメット感を解消）
            rect(7, 3, 12, 5, pal.hair.mid);
            rect(9, 2, 9, 3, pal.hair.hi);
            // 後頭部のシャープなレイヤー毛束
            rect(4, 4, 4, 3, pal.hair.mid); put(2, 4, pal.hair.mid); put(3, 3, pal.hair.hi);
            rect(3, 7, 5, 3, pal.hair.sh); put(1, 7, pal.hair.sh);
            rect(5, 10, 4, 6, pal.hair.sh); put(4, 12, pal.hair.dp);
            // 頭頂の軽いハネ毛
            put(11, 1, pal.hair.hi); put(15, 1, pal.hair.hi); put(19, 3, pal.hair.mid);
            // 目元へ斜めに落ちるクールな前髪タッセル
            rect(10, 8, 2, 4, pal.hair.mid); put(9, 12, pal.hair.sh);
            rect(15, 8, 2, 4, pal.hair.hi); put(16, 12, pal.hair.mid); put(16, 13, pal.hair.sh);
            rect(19, 7, 2, 5, pal.hair.mid); put(21, 9, pal.hair.sh); put(21, 11, pal.hair.sh);
            // 首元の紫マフラー襟
            rect(7, 18, 12, 4, pal.main.mid);
            rect(9, 18, 9, 2, pal.main.hi);
          } else if (cid === 3) {
            rect(6, 4, 13, 5, pal.hair.mid);
            rect(5, 6, 4, 10, pal.hair.sh);
            rect(2, 3, 4, 3, pal.hair.mid); put(1, 2, pal.hair.sh);
            rect(4, 1, 4, 4, pal.hair.hi); put(3, 0, pal.hair.mid);
            rect(8, 0, 4, 4, pal.hair.hi);
            rect(12, 1, 4, 4, pal.hair.hi); put(14, 0, pal.hair.hi);
            rect(16, 2, 4, 3, pal.hair.mid); put(19, 1, pal.hair.mid);
            rect(2, 7, 3, 3, pal.hair.sh); put(1, 8, pal.hair.dp);
            rect(3, 11, 2, 3, pal.hair.dp);
            put(11, 9, pal.hair.mid); put(16, 9, pal.hair.mid); put(19, 8, pal.hair.sh);
          } else if (cid === 6) {
            // ミメシス・クローヴ：流麗な銀白アシンメトリーヘア＋ハイカラー研究白衣の立ち襟
            rect(6, 3, 14, 5, pal.hair.mid);
            rect(8, 2, 11, 3, pal.hair.hi);
            rect(4, 6, 5, 11, pal.hair.mid);
            rect(3, 9, 3, 9, pal.hair.sh);
            put(10, 1, pal.hair.hi); put(15, 1, pal.hair.hi);
            rect(10, 8, 2, 4, pal.hair.hi);
            rect(15, 8, 2, 5, pal.hair.mid); put(16, 12, pal.hair.sh);
            rect(19, 7, 2, 6, pal.hair.mid); put(20, 11, pal.hair.sh);
            // 白衣ハイカラー立ち襟＋シアン発光ライン
            rect(7, 17, 4, 5, pal.main.hi);
            rect(18, 18, 3, 4, pal.main.mid);
            put(10, 18, pal.acc.hi); put(18, 19, pal.acc.hi);
          } else {
            rect(6, 3, 14, 5, pal.hair.mid);
            rect(8, 2, 10, 3, pal.hair.hi);
            rect(5, 6, 4, 9, pal.hair.sh);
            rect(3, 5, 3, 3, pal.hair.mid); put(2, 6, pal.hair.sh);
            put(7, 1, pal.hair.mid); put(11, 1, pal.hair.hi); put(15, 1, pal.hair.hi);
            rect(10, 8, 2, 3, pal.hair.mid);
            rect(14, 8, 2, 2, pal.hair.hi);
            rect(17, 8, 3, 3, pal.hair.mid); put(20, 9, pal.hair.sh);
          }
        }

        // 4. 頭・顔カスタム装備オーバーレイ
        if (headEquip === 'veil' && cid !== 5) {
          rect(6, 1, 14, 3, pal.main.mid);
          rect(8, 3, 12, 3, pal.sec.hi);
          rect(3, 4, 4, 14, pal.main.sh);
        } else if (headEquip === 'visor') {
          rect(9, 2, 3, 6, pal.sec.hi);
          rect(6, 10, 4, 5, pal.sec.hi);
          rect(7, 11, 2, 3, pal.acc.hi);
          put(9, 15, pal.dark.mid); put(10, 16, pal.dark.mid); put(11, 16, pal.dark.mid);
        } else if (headEquip === 'band') {
          const wy = Math.round(waveDot * 0.8);
          const bandR = cid === 1 && !pal.isMecha ? pal.main : pal.acc;
          rect(7, 7, 13, 3, bandR.mid);
          rect(10, 7, 9, 1, bandR.hi);
          rect(7, 9, 13, 1, bandR.sh);
          rect(4, 8 + wy, 3, 2, bandR.mid); rect(1, 9 + wy, 3, 2, bandR.hi);
          rect(3, 11 - wy, 3, 2, bandR.sh); rect(1, 13 - wy, 2, 2, bandR.dp);
        } else if (headEquip === 'hood' && cid !== 2) {
          rect(6, 2, 14, 4, pal.sec.hi);
          rect(3, 4, 4, 13, pal.sec.mid);
          rect(2, 6, 2, 8, pal.sec.sh);
        } else if (headEquip === 'shades' && cid !== 4) {
          rect(11, 11, 9, 3, pal.dark.dp);
          put(12, 11, pal.acc.hi); put(15, 11, pal.eyeW); put(18, 11, pal.acc.mid);
        } else if (headEquip === 'crown') {
          rect(9, 2, 10, 3, pal.acc.mid);
          put(9, 0, pal.acc.hi); put(9, 1, pal.acc.hi);
          put(14, 0, pal.acc.hi); put(14, 1, pal.acc.hi);
          put(18, 0, pal.acc.hi); put(18, 1, pal.acc.hi);
          put(14, 3, pal.eyeW);
        } else if (headEquip === 'horns') {
          rect(7, 2, 2, 3, pal.acc.mid); rect(5, 0, 2, 2, pal.acc.hi);
          rect(18, 2, 2, 3, pal.acc.mid); rect(20, 0, 2, 2, pal.acc.hi);
        } else if (headEquip === 'halo') {
          const hy = Math.round(waveDot * 0.5);
          rect(8, Math.max(0, 1 + hy), 11, 1, pal.acc.hi);
          put(7, Math.max(0, 2 + hy), pal.acc.mid); put(19, Math.max(0, 2 + hy), pal.acc.mid);
        } else if (headEquip === 'hat') {
          rect(2, 6, 23, 2, packHex('#c9974c'));
          rect(6, 4, 15, 2, packHex('#dfb165'));
          rect(10, 2, 7, 2, packHex('#f3ca82'));
          rect(8, 5, 11, 1, pal.acc.mid);
        } else if (headEquip === 'cat') {
          rect(8, 1, 3, 3, pal.main.hi); put(9, 2, pal.acc.hi);
          rect(17, 1, 3, 3, pal.main.hi); put(18, 2, pal.acc.hi);
        } else if (headEquip === 'laurel') {
          const gld = packHex('#ffd34d'), gHi = packHex('#fff3bf');
          put(7, 10, gld); put(7, 8, gHi); put(9, 6, gld); put(12, 5, gHi); put(15, 5, gld); put(18, 6, gHi);
        }
      }

      function stampHead(buf, hxDot, hyDot, tiltRad) {
        const pivX = 13.5, pivY = 13.5;
        if (Math.abs(tiltRad) < 0.42) {
          const ox = Math.round(hxDot - pivX + Math.sin(tiltRad) * 1.4);
          const oy = Math.round(hyDot - pivY);
          for (let y = 0; y < HH; y++) {
            for (let x = 0; x < HW; x++) {
              const c = headGrid[y * HW + x];
              if (c) setPx(buf, BW, BH, ox + x, oy + y, c);
            }
          }
        } else {
          const cs = Math.cos(-tiltRad), sn = Math.sin(-tiltRad);
          const rad = 16;
          const x0 = Math.max(1, Math.floor(hxDot - rad)), x1 = Math.min(BW - 2, Math.ceil(hxDot + rad));
          const y0 = Math.max(1, Math.floor(hyDot - rad)), y1 = Math.min(BH - 2, Math.ceil(hyDot + rad));
          for (let py = y0; py <= y1; py++) {
            for (let px = x0; px <= x1; px++) {
              const dx = (px + 0.5) - hxDot, dy = (py + 0.5) - hyDot;
              const sx = Math.floor(dx * cs - dy * sn + pivX);
              const sy = Math.floor(dx * sn + dy * cs + pivY);
              if (sx >= 0 && sx < HW && sy >= 0 && sy < HH) {
                const c = headGrid[sy * HW + sx];
                if (c) buf[py * BW + px] = c;
              }
            }
          }
        }
      }

      // ドット調背面オーラ描画
      function drawPixelAura(ctx, po, vis) {
        if (!vis.aura || vis.aura === 'none') return;
        const sx = po.ln, sy = po.sy, hy = po.hy;
        const acc = vis.accCol || '#6fe3ff';
        const snap = v => Math.round(v / DOT) * DOT;
        ctx.save();
        if (vis.aura === 'flame') {
          for (let fi = 0; fi < 7; fi++) {
            const ph = ((FR * 0.07 + fi * 0.143) % 1);
            const fx = snap(sx * 0.4 + Math.sin(FR * 0.18 + fi * 1.9) * 16);
            const fy = snap(hy + 4 - ph * 64);
            const sz = Math.max(1, Math.round((1 - ph) * 2.6)) * DOT;
            ctx.fillStyle = ph < 0.35 ? '#fff3bf' : rgbaStr(acc, (1 - ph) * 0.78);
            ctx.fillRect(fx - sz * 0.5, fy - sz * 0.5, sz, sz);
          }
        } else if (vis.aura === 'elec') {
          ctx.fillStyle = acc;
          for (let ei = 0; ei < 4; ei++) {
            const a0 = FR * 0.22 + ei * 1.57;
            let bx = snap(sx * 0.4 + Math.cos(a0) * 17);
            let by = snap(sy + 14 + Math.sin(a0) * 24);
            for (let s = 0; s < 4; s++) {
              ctx.fillRect(bx, by, DOT, DOT);
              bx += ((s + ei) % 2 === 0 ? DOT : -DOT);
              by -= DOT * 2;
            }
          }
        } else if (vis.aura === 'ring') {
          ctx.fillStyle = rgbaStr(acc, 0.75);
          for (let ri = 0; ri < 12; ri++) {
            const ang = FR * 0.05 + ri * (Math.PI / 6);
            ctx.fillRect(snap(sx * 0.3 + Math.cos(ang) * 26), snap(sy + 12 + Math.sin(ang) * 26), DOT, DOT);
          }
        } else if (vis.aura === 'petals') {
          for (let pi = 0; pi < 6; pi++) {
            const ph = ((FR * 0.03 + pi * 0.17) % 1);
            const px = snap(Math.sin(FR * 0.08 + pi * 1.9) * 26);
            const py = snap(sy - 22 + ph * 68);
            ctx.fillStyle = rgbaStr(acc, 0.85);
            ctx.fillRect(px, py, DOT * 2, DOT);
          }
        } else if (vis.aura === 'dark') {
          for (let di = 0; di < 6; di++) {
            const ang = FR * 0.09 + di * 1.05;
            const ox = snap(sx * 0.4 + Math.cos(ang) * 23);
            const oy = snap(sy + 14 + Math.sin(ang) * 22);
            ctx.fillStyle = '#0b0816';
            ctx.fillRect(ox - DOT, oy - DOT, DOT * 3, DOT * 3);
            ctx.fillStyle = acc;
            ctx.fillRect(ox, oy, DOT, DOT);
          }
        } else if (vis.aura === 'holy') {
          for (let hi = 0; hi < 6; hi++) {
            const ph = ((FR * 0.03 + hi * 0.167) % 1);
            const hx0 = snap(sx * 0.3 + Math.sin(FR * 0.08 + hi * 1.65) * 21);
            const hy0 = snap(hy + 6 - ph * 68);
            ctx.fillStyle = ph < 0.35 ? '#fff9db' : rgbaStr(acc, (1 - ph) * 0.9);
            ctx.fillRect(hx0 - DOT, hy0, DOT * 3, DOT);
            ctx.fillRect(hx0, hy0 - DOT, DOT, DOT * 4);
          }
          ctx.fillStyle = rgbaStr('#fff3bf', 0.55);
          for (let ri = 0; ri < 8; ri++) {
            const ang = FR * 0.04 + ri * (Math.PI / 4);
            ctx.fillRect(snap(sx * 0.3 + Math.cos(ang) * 24), snap(sy + 10 + Math.sin(ang) * 24), DOT, DOT);
          }
        } else if (vis.aura === 'champion_aura') {
          for (let ci = 0; ci < 8; ci++) {
            const ang = FR * 0.08 + ci * (Math.PI / 4);
            const rx = snap(sx * 0.3 + Math.cos(ang) * 27);
            const ry = snap(sy + 12 + Math.sin(ang) * 30);
            ctx.fillStyle = ci % 2 === 0 ? '#ffd34d' : '#ffffff';
            ctx.fillRect(rx, ry, DOT, DOT);
            if (ci % 2 === 0) {
              ctx.fillRect(rx - DOT, ry, DOT * 3, DOT);
              ctx.fillRect(rx, ry - DOT, DOT, DOT * 3);
            }
          }
        }
        ctx.restore();
      }

      function applyColorFlash(buf, len, outCol, mode) {
        const flashOut = mode === 'hit' ? pack(38, 66, 98, 255) : pack(48, 18, 12, 255);
        const tr = 255, tg = mode === 'hit' ? 255 : 122, tb = mode === 'hit' ? 255 : 69;
        const k = mode === 'hit' ? 0.76 : 0.56;
        for (let i = 0; i < len; i++) {
          const c = buf[i];
          if (!c) continue;
          if (c === outCol) { buf[i] = flashOut; continue; }
          const r = isLE ? (c & 255) : ((c >>> 24) & 255);
          const g = isLE ? ((c >>> 8) & 255) : ((c >>> 16) & 255);
          const b = isLE ? ((c >>> 16) & 255) : ((c >>> 8) & 255);
          buf[i] = pack(clamp255(r + (tr - r) * k), clamp255(g + (tg - g) * k), clamp255(b + (tb - b) * k), 255);
        }
      }

      function draw(ctx, p, po, vis, isPreview) {
        const cid = p.cid;
        const s = p.s;
        const piv = po.pivY !== undefined ? po.pivY : 42;
        const tilt = po.tilt || 0;

        // 1. 最背面ドットオーラ
        drawPixelAura(ctx, po, vis);

        pxMain.fill(0);
        pxLayer.fill(0);
        const pal = buildPalette(cid, vis);
        const prop = CHAR_PROP[cid] || CHAR_PROP[0];

        // tilt回転をドット座標変換の段階で適用し、どんな回転技・ダウン中でもドットが斜めに崩れない正方グリッドを維持
        const csT = Math.cos(tilt), snT = Math.sin(tilt);
        const toDot = (lx, ly) => {
          let rx = lx, ry = ly;
          if (tilt) {
            const dy = ly + piv;
            rx = lx * csT - dy * snT;
            ry = lx * snT + dy * csT - piv;
          }
          return { x: OX + rx / DOT, y: OY + ry / DOT };
        };

        // 3/4斜め前向きの立体的な肩スパン・骨盤スパンを与えつつ、攻撃先端は当たり判定と一致させる
        const sx = po.ln;
        const sy = po.sy + prop.shDrop;
        const hy = po.hy - prop.hipUp;
        const legLenF = 20.6 + po.extK * 0.45, shinLenF = 20.4 + po.extK * 0.55;
        const legLenB = 20.6 + po.extB * 0.45, shinLenB = 20.4 + po.extB * 0.55;
        const armOriginY = sy + 2.6;

        const hipF_x = prop.hipSpan * 0.75;
        const hipB_x = -prop.hipSpan * 0.95;
        const shF_x = sx - prop.shSpan;
        const shB_x = sx + prop.shSpan * 1.05;

        const legB = limbPts(hipB_x, hy, po.lB[0], legLenB, po.lB[1], shinLenB);
        const legF = limbPts(hipF_x, hy, po.lF[0], legLenF, po.lF[1], shinLenF);
        const armB = limbPts(shB_x, armOriginY - 0.8, po.aB[0], 14.8, po.aB[1], 14.8);
        const armF = limbPts(shF_x, armOriginY, po.aF[0], 15.6 + po.extF * 0.45, po.aF[1], 15.6 + po.extF * 0.55);

        const hip = toDot(0, hy);
        const hipF = toDot(hipF_x, hy);
        const hipB = toDot(hipB_x, hy);
        const shC = toDot(sx, sy);
        const shF = toDot(shF_x, armOriginY);
        const shB = toDot(shB_x, armOriginY - 0.8);
        const headPt = toDot(sx * 1.12 + 1.2, sy - 12.0 + prop.headDrop);

        const kneeF = toDot(legF.j.x, legF.j.y), footF = toDot(legF.e.x, legF.e.y);
        const kneeB = toDot(legB.j.x, legB.j.y), footB = toDot(legB.e.x, legB.e.y);
        const elbF = toDot(armF.j.x, armF.j.y), hndF = toDot(armF.e.x, armF.e.y);
        const elbB = toDot(armB.j.x, armB.j.y), hndB = toDot(armB.e.x, armB.e.y);

        const grounded = ((p.y || 0) >= -0.5) && s !== 'dn' && s !== 'spin' && Math.abs(tilt) < 0.35;
        const nearFloor = ((p.y || 0) >= -2);
        const clampCloth = pt => nearFloor ? { x: pt.x, y: Math.min(OY - 1.2, pt.y) } : pt;
        const wave = Math.sin(FR * 0.24) * 1.6;

        // Layer 1: 背中装備（聖斧イメージの波打つ金髪ウェーブロング＆漆黒ロングベール・スラスター・マント・マフラー・翼・しっぽ）
        if (vis.back === 'veil_back') {
          // ★聖斧イメージ準拠：頭部から背中へ優雅に流れる漆黒の修道ベール＋豊かに波打つ金髪ウェーブロングの大毛束
          const v1 = toDot(sx - 2, sy - 10);
          const v2 = clampCloth(toDot(sx - 15, (sy + hy) * 0.5 + 1 + wave * 1.1));
          const v3 = clampCloth(toDot(sx - 22, hy + 12 + wave * 1.5));
          drawCapsule(pxLayer, BW, BH, v1.x, v1.y, v2.x, v2.y, 4.4, 5.6, (t, v, lx) => pickRamp(pal.main, lx - 0.08));
          drawCapsule(pxLayer, BW, BH, v2.x, v2.y, v3.x, v3.y, 5.4, 3.6, (t, v, lx) => pickRamp(pal.main, lx - 0.12));
          // ベールの内側・下側から溢れるゴージャスな金髪ウェーブロング（複数カールの立体毛束）
          const h1 = toDot(sx - 1, sy - 3);
          const h2 = clampCloth(toDot(sx - 12, (sy + hy) * 0.5 + 6 - wave * 1.0));
          const h3 = clampCloth(toDot(sx - 18, hy + 16 - wave * 1.4));
          const h4 = clampCloth(toDot(sx - 9, hy + 13 + wave * 1.0));
          drawCapsule(pxLayer, BW, BH, h1.x, h1.y, h2.x, h2.y, 3.8, 4.8, (t, v, lx) => {
            const curl = Math.sin(t * 16 + v * 3) * 0.16;
            return pickRamp(pal.hair, lx + 0.12 + curl);
          });
          drawCapsule(pxLayer, BW, BH, h2.x, h2.y, h3.x, h3.y, 4.2, 1.8, (t, v, lx) => {
            const curl = Math.sin(t * 14) * 0.16;
            return pickRamp(pal.hair, lx + 0.10 + curl);
          });
          drawCapsule(pxLayer, BW, BH, h2.x + 2.2, h2.y, h4.x, h4.y, 3.0, 1.5, (t, v, lx) => pickRamp(pal.hair, lx + 0.18));

          // 背面側のロング修道ドレスの裾トレーン（両脚の黒ストッキングシルエットを邪魔せず後ろへエレガントに流れる）
          if (cid === 5 && !pal.isMecha) {
            const dr1 = toDot(-2.5, hy + 1.0);
            const dr2 = clampCloth(toDot(-12.5 - wave * 0.8, hy + 20));
            const dr3 = clampCloth(toDot(-19.0 - wave * 1.3, hy + 35));
            drawCapsule(pxLayer, BW, BH, dr1.x, dr1.y, dr2.x, dr2.y, 4.2, 5.2, (t, v, lx) => pickRamp(pal.bMain, lx + Math.sin(v * 6) * 0.10));
            drawCapsule(pxLayer, BW, BH, dr2.x, dr2.y, dr3.x, dr3.y, 5.0, 3.4, (t, v, lx) => pickRamp(pal.bMain, lx + Math.sin(v * 7) * 0.12));
          }
          commitLayer(pxMain, pxLayer, BW, BH, pal.out);
        } else if (vis.back === 'jet') {
          const j1 = toDot(sx - 9, sy + 2), j2 = clampCloth(toDot(sx - 9, sy + 19));
          drawCapsule(pxLayer, BW, BH, j1.x, j1.y, j2.x, j2.y, 2.8, 2.4, (t, v, lx) => t > 0.76 ? pal.acc.hi : pickRamp(pal.sec, lx));
          const jf = clampCloth(toDot(sx - 9, sy + 24 + Math.abs(wave) * 2.4));
          drawCapsule(pxLayer, BW, BH, j2.x, j2.y, jf.x, jf.y, 1.6, 0.6, () => pal.acc.hi);
          commitLayer(pxMain, pxLayer, BW, BH, pal.out);
        } else if (vis.back === 'cape' || vis.back === 'royal_cape') {
          const c1 = toDot(sx - 3, sy + 1), c2 = clampCloth(toDot(sx - 16, (sy + hy) * 0.5 + 8 + wave * 1.6)), c3 = clampCloth(toDot(sx - 26, hy + 22 + wave * 2.4));
          drawCapsule(pxLayer, BW, BH, c1.x, c1.y, c2.x, c2.y, 3.4, 5.4, (t, v, lx) => pickRamp(pal.acc, lx));
          drawCapsule(pxLayer, BW, BH, c2.x, c2.y, c3.x, c3.y, 5.4, 6.8, (t, v, lx) => pickRamp(pal.acc, lx));
          commitLayer(pxMain, pxLayer, BW, BH, vis.back === 'royal_cape' ? packHex('#ffd34d') : pal.out);
        } else if (vis.back === 'scarf') {
          const scR = (cid === 2 || cid === 4) && !vis.hasCustomCol ? pal.main : pal.acc;
          const s1 = toDot(sx - 3, sy + 1), s2 = clampCloth(toDot(sx - 16, sy + 5 + wave * 1.8)), s3 = clampCloth(toDot(sx - 28, sy + 3 - wave * 1.4));
          drawCapsule(pxLayer, BW, BH, s1.x, s1.y, s2.x, s2.y, 2.3, 2.4, (t, v, lx) => pickRamp(scR, lx));
          drawCapsule(pxLayer, BW, BH, s2.x, s2.y, s3.x, s3.y, 2.4, 1.4, (t, v, lx) => pickRamp(scR, lx));
          commitLayer(pxMain, pxLayer, BW, BH, pal.out);
        } else if (vis.back === 'wings') {
          const flap = Math.sin(FR * 0.2) * 5;
          const w1 = toDot(sx - 3, sy + 6), w2 = clampCloth(toDot(sx - 24, sy - 14 + flap)), w3 = clampCloth(toDot(sx - 28, sy + 11 + flap * 0.5));
          drawCapsule(pxLayer, BW, BH, w1.x, w1.y, w2.x, w2.y, 2.2, 3.8, (t, v, lx) => pickRamp(pal.acc, lx + 0.2));
          drawCapsule(pxLayer, BW, BH, w2.x, w2.y, w3.x, w3.y, 3.4, 1.6, (t, v, lx) => pickRamp(pal.acc, lx));
          commitLayer(pxMain, pxLayer, BW, BH, pal.out);
        } else if (vis.back === 'tail') {
          const t1 = toDot(-3, hy), t2 = clampCloth(toDot(-16, hy + 2 + wave * 1.5)), t3 = clampCloth(toDot(-27, hy - 8 - wave * 1.4));
          drawCapsule(pxLayer, BW, BH, t1.x, t1.y, t2.x, t2.y, 1.8, 1.5, (t, v, lx) => pickRamp(pal.main, lx));
          drawCapsule(pxLayer, BW, BH, t2.x, t2.y, t3.x, t3.y, 1.5, 2.0, (t, v, lx) => t > 0.65 ? pal.acc.hi : pickRamp(pal.main, lx));
          commitLayer(pxMain, pxLayer, BW, BH, pal.out);
        }

        const isPrayPose = (cid === 5 || cid === NEO_CID) && s === 'atk' && p.m && (p.m.heal || p.m.pray);
        const useHolyBible = vis.hand === 'holy_axe' || (!isPreview && cid === NEO_CID && ((s === 'atk' || s === 'ch') && p.m && (p.m.bibleAtk || p.m.heal || p.m.pray)));
        const useHolyAxe = vis.hand === 'holy_axe' || (!isPreview && cid === NEO_CID && ((s === 'atk' || s === 'ch') && p.m && p.m.axeAtk));

        // Layer 2: 奥の腕（メリルの左手、および聖書技を模倣中のミメシスには聖書をポリゴン描画）
        drawArm(pxLayer, shB.x, shB.y, elbB.x, elbB.y, hndB.x, hndB.y, prop, cid, pal, true, vis.hand, 0);
        if (useHolyBible) {
          const bdx = hndB.x - elbB.x, bdy = hndB.y - elbB.y;
          const bl = Math.hypot(bdx, bdy) || 1;
          const bux = bdx / bl, buy = bdy / bl;
          const bnx = -buy, bny = bux;
          const bookCover = makeRamp('#4a1525');
          const pageWhite = pack(248, 244, 232, 255);
          const goldMid = pal.acc.mid, goldHi = pal.acc.hi;
          // 角張ったハードカバー聖書矩形（オーブンミトン風に見えていた丸カプセルを廃止し本物の書物シルエットに）
          const bcx = hndB.x + bux * 3.6, bcy = hndB.y + buy * 3.6;
          const hw = isPrayPose ? 7.6 : 6.2, hhB = isPrayPose ? 8.8 : 7.9; // 聖書を約2倍（面積）に拡大
          const bPts = [
            { x: bcx - bux * hhB - bnx * hw, y: bcy - buy * hhB - bny * hw },
            { x: bcx + bux * hhB - bnx * hw, y: bcy + buy * hhB - bny * hw },
            { x: bcx + bux * hhB + bnx * hw, y: bcy + buy * hhB + bny * hw },
            { x: bcx - bux * hhB + bnx * hw, y: bcy - buy * hhB + bny * hw }
          ];
          fillPoly(pxLayer, BW, BH, bPts, (cx, cy) => {
            const rx = ((cx - bcx) * bux + (cy - bcy) * buy) / hhB; // -1..1 (縦方向)
            const ry = ((cx - bcx) * bnx + (cy - bcy) * bny) / hw;  // -1..1 (横方向)
            if (isPrayPose && ry > -0.35) {
              return (Math.abs(ry - 0.3) < 0.14 || Math.abs(rx) > 0.84) ? goldHi : pageWhite;
            }
            // 聖書の白い小口（ページ厚み）
            if (ry > 0.62) return pageWhite;
            // 背表紙と四隅の金金具
            if (ry < -0.68 || (Math.abs(rx) > 0.74 && Math.abs(ry) > 0.42)) return goldMid;
            // 表紙中央の繊細な黄金十字架
            if ((Math.abs(ry + 0.05) < 0.15 && rx > -0.58 && rx < 0.52) || (Math.abs(rx - 0.12) < 0.13 && ry > -0.45 && ry < 0.35)) {
              return goldHi;
            }
            return rx + ry > 0.2 ? bookCover.hi : bookCover.mid;
          });
        }
        commitLayer(pxMain, pxLayer, BW, BH, pal.out);

        // Layer 3: 奥の脚（両脚とも透け感のある黒ストッキング美脚がはっきり見える構造）
        drawLeg(pxLayer, hipB.x, hipB.y, kneeB.x, kneeB.y, footB.x, footB.y, po.lB[1], legB.e.y, grounded, prop, cid, pal, true);
        commitLayer(pxMain, pxLayer, BW, BH, pal.out);

        // Layer 4: 手前の脚 ＋ 骨盤・胴体（メリルは太もも付け根から大胆に開いたハイスリットタイトドレスを描画）
        const highKick = po.lF[0] > 80;
        const drawNunSlitSkirt = () => {
          if (cid !== 5 || pal.isMecha) return;
          // ヒップ〜後ろ脚太もも中腹にかけてタイトに包むハイスリットドレス裾（前脚は付け根まで大胆にスリットが入り、両脚とも美しい黒ストッキング美脚になる）
          const skTopF = toDot(-1.2, hy - 1.5);
          const skSlitF = clampCloth(toDot(legB.j.x * 0.25 - 4.2 + wave * 0.4, hy + 8.5));
          drawCapsule(pxLayer, BW, BH, skTopF.x, skTopF.y, skSlitF.x, skSlitF.y, 4.7, 2.6, (t, v, lx) => {
            return pickRamp(pal.main, lx + 0.06);
          });
        };
        if (highKick) {
          drawTorso(pxLayer, hip.x, hip.y, shC.x, shC.y, prop, cid, pal);
          drawNunSlitSkirt();
          drawLeg(pxLayer, hipF.x, hipF.y, kneeF.x, kneeF.y, footF.x, footF.y, po.lF[1], legF.e.y, grounded, prop, cid, pal, false);
        } else {
          drawLeg(pxLayer, hipF.x, hipF.y, kneeF.x, kneeF.y, footF.x, footF.y, po.lF[1], legF.e.y, grounded, prop, cid, pal, false);
          drawNunSlitSkirt();
          drawTorso(pxLayer, hip.x, hip.y, shC.x, shC.y, prop, cid, pal);
        }
        if (vis.back === 'belt') {
          // 黒帯の垂れ布（木刀に見えないよう自然な曲線で下へ垂れる柔らかい2段帯造形）
          const b1 = toDot(-2.5, hy - 0.5);
          const b2 = clampCloth(toDot(-8.5 - wave * 0.5, hy + 6.5));
          const b3 = clampCloth(toDot(-11.0 - wave * 1.1, hy + 14.5));
          drawCapsule(pxLayer, BW, BH, b1.x, b1.y, b2.x, b2.y, 1.8, 1.6, (t, v, lx) => pickRamp(pal.sec, lx));
          drawCapsule(pxLayer, BW, BH, b2.x, b2.y, b3.x, b3.y, 1.6, 1.9, (t, v, lx) => pickRamp(pal.sec, lx - 0.08));
        }
        if (vis.back === 'scarf') {
          const scR = (cid === 2 || cid === 4) && !vis.hasCustomCol ? pal.main : pal.acc;
          const sc1 = toDot(sx - 4, sy + 1), sc2 = toDot(sx + 5, sy + 1.5);
          drawCapsule(pxLayer, BW, BH, sc1.x, sc1.y, sc2.x, sc2.y, 2.2, 2.0, (t, v, lx) => pickRamp(scR, lx + 0.1));
        }
        commitLayer(pxMain, pxLayer, BW, BH, pal.out);

        // Layer 5: 首 ＋ 28x28高精細ドット頭部
        const neckCollar = cid === 5 ? pal.sec : (cid === 0 || cid === 2 || cid === 4 || pal.isMecha) ? pal.main : pal.skin;
        const neckBot = toDot(sx + 0.4, sy + 1.4), neckTop = toDot(sx * 1.12 + 1.0, sy - 6.8 + prop.headDrop);
        drawCapsule(pxLayer, BW, BH, neckBot.x, neckBot.y, neckTop.x, neckTop.y, cid === 5 ? 2.1 : 2.6, cid === 5 ? 1.85 : 2.3, (t, v, lx) => {
          return t < (cid === 5 ? 0.75 : 0.45) ? pickRamp(neckCollar, lx) : pickRamp(pal.skin, lx - 0.06);
        });
        const expr = (s === 'hs' || s === 'dn' || s === 'gb' || s === 'spin' || s === 'thDef')
          ? 'dmg'
          : isPrayPose ? 'pray'
          : (s === 'atk' || s === 'thAtk' || s === 'ch') ? 'atk' : 'norm';
        const headTilt = tilt + Math.atan2(sx, 30) * 0.30;
        buildHead(cid, expr, pal, vis.head, wave);
        stampHead(pxLayer, headPt.x, headPt.y, headTilt);
        commitLayer(pxMain, pxLayer, BW, BH, pal.out);

        // Layer 6: 手前の腕 ＋ 武器・手甲装備
        drawArm(pxLayer, shF.x, shF.y, elbF.x, elbF.y, hndF.x, hndF.y, prop, cid, pal, false, vis.hand, po.extF || 0);
        if (!useHolyAxe && vis.hand === 'cannon') {
          const adx = hndF.x - elbF.x, ady = hndF.y - elbF.y;
          const al = Math.hypot(adx, ady) || 1;
          const ux = adx / al, uy = ady / al;
          drawCapsule(pxLayer, BW, BH, elbF.x + adx * 0.38, elbF.y + ady * 0.38, hndF.x + ux * 2.2, hndF.y + uy * 2.2, 3.2, 3.1, (t, v, lx) => {
            if (t > 0.80 || (Math.abs(v) < 0.32 && t > 0.24)) return pal.acc.hi;
            return pickRamp(pal.main, lx + 0.12);
          });
        } else if (!useHolyAxe && vis.hand === 'claw') {
          const adx = hndF.x - elbF.x, ady = hndF.y - elbF.y;
          const al = Math.hypot(adx, ady) || 1;
          const ux = adx / al, uy = ady / al;
          for (const off of [-1.45, 0.15, 1.75]) {
            const cx1 = hndF.x - uy * off, cy1 = hndF.y + ux * off;
            drawCapsule(pxLayer, BW, BH, cx1, cy1, cx1 + ux * 4.8, cy1 + uy * 4.8, 0.88, 0.48, () => pal.acc.hi);
          }
        } else if (useHolyAxe) {
          // 腕を先に確定させ、斧を別レイヤーにして輪郭線で腕と柄を分離する
          commitLayer(pxMain, pxLayer, BW, BH, pal.out);
          // ★右手片手持ち：シャープなポリゴン三日月刃を備えた高精細『大断罪聖斧』（丸く潰れない鋭利なハルバード造形）
          const adx = hndF.x - elbF.x, ady = hndF.y - elbF.y;
          const al = Math.hypot(adx, ady) || 1;
          // 柄が前腕と重ならないよう、前腕方向から少し角度をずらして持たせる
          const fux = adx / al, fuy = ady / al;
          const gA = -0.45, gc = Math.cos(gA), gs = Math.sin(gA);
          const ux = fux * gc - fuy * gs, uy = fux * gs + fuy * gc;
          const pxN = -uy, pyN = ux;
          // 待機中は柄の真ん中あたりを握る（柄全体を手元側へスライド）
          const isAxeSwing = ((s === 'atk' || s === 'ch') && p.m && p.m.axeAtk) || (s === 'thAtk' && p.thM && p.thM.axeAtk);
          const gripOff = isAxeSwing ? 0 : 50; // 斧攻撃中のみ根元持ち、それ以外は柄の真ん中持ち
          const axB = { x: hndF.x - ux * gripOff, y: hndF.y - uy * gripOff };
          const steelHi = packHex('#f1f5f9'), steelMid = packHex('#cbd5e1'), steelSh = packHex('#64748b');
          const edgeWhite = pack(255, 255, 255, 255);
          const shaftDark = makeRamp('#222538');
          const goldHi = packHex('#fff3bf'), goldMid = pal.acc.mid, goldSh = pal.acc.sh;

          // 1. スリムで気品ある黒鉄ロングシャフト（肘の後ろと被らないコンパクトな石突き長さに調整し、手元の白カフスを綺麗に魅せる）
          const shStart = { x: axB.x - ux * 10.0, y: axB.y - uy * 10.0 };
          const shEnd   = { x: axB.x + ux * 110.0, y: axB.y + uy * 110.0 }; // 柄を身長(約85)の約1.5倍に延長
          drawCapsule(pxLayer, BW, BH, shStart.x, shStart.y, shEnd.x, shEnd.y, 2.3, 2.5, (t, v, lx) => {
            if ((t > 0.62 && t < 0.68) || t > 0.92) return v > 0.1 ? goldHi : goldMid;
            return pickRamp(shaftDark, lx + 0.10);
          });
          // 石突き（控えめな銀黒キャップ）＆先端の鋭いハルバード槍穂先
          drawBall(pxLayer, BW, BH, shStart.x, shStart.y, 3.0, shaftDark, 0.25);
          const spPts = [
            { x: shEnd.x - pxN * 3.4, y: shEnd.y - pyN * 3.4 },
            { x: axB.x + ux * 120.0, y: axB.y + uy * 120.0 },
            { x: shEnd.x + pxN * 3.4, y: shEnd.y + pyN * 3.4 }
          ];
          fillPoly(pxLayer, BW, BH, spPts, (cx, cy) => {
            const side = (cx - shEnd.x) * pxN + (cy - shEnd.y) * pyN;
            return Math.abs(side) < 0.65 ? edgeWhite : side > 0 ? steelHi : steelMid;
          });

          // 2. 鋭利に湾曲した巨大三日月クレセントブレード（多角形ポリゴン＋距離グラデーションによる本物の金属刃ベベル）
          // ★ゴツい大断罪聖斧：刃全体を約1.5倍に拡大し、首元を太く分厚い肉厚ブレードに
          const AS = 2.1; // 刃をさらに大きく
          const headC = { x: axB.x + ux * 92.0, y: axB.y + uy * 92.0 };
          const ptA = (uOff, pOff) => ({ x: headC.x + ux * uOff * AS + pxN * pOff * AS, y: headC.y + uy * uOff * AS + pyN * pOff * AS });
          const bladePts = [
            ptA(-5.0, 1.4),
            ptA(-7.5, 4.8),
            ptA(-10.0, 10.5),  // 下端の三日月ツノ
            ptA(-5.6, 13.8),
            ptA(0.5,  15.2),  // 刃の中央最大張り出し
            ptA(6.6,  14.0),
            ptA(11.0, 10.2),  // 上端の三日月ツノ
            ptA(7.5,  4.8),
            ptA(5.2,  1.4)
          ];
          fillPoly(pxLayer, BW, BH, bladePts, (cx, cy) => {
            const uLoc = ((cx - headC.x) * ux + (cy - headC.y) * uy) / AS;
            const pLoc = ((cx - headC.x) * pxN + (cy - headC.y) * pyN) / AS;
            // 外周の三日月カーブ方程式に沿った白銀の刃先ベベル判定
            const edgeCurve = 15.0 - (uLoc * uLoc) * 0.046;
            const distFromEdge = edgeCurve - pLoc;
            if (distFromEdge < 1.6) return edgeWhite; // 研ぎ澄まされた純白の刃先
            if (distFromEdge < 3.4) return steelHi;   // 鏡面スチールベベル
            // 斧腹のリベット
            if (Math.hypot(pLoc - 10.0, Math.abs(uLoc) - 5.0) < 0.75) return goldHi;
            // 斧腹のゴシック肉抜きスリット＆黄金十字エングレーブ
            if (pLoc < 4.2) return uLoc > 0 ? goldHi : goldMid; // シャフト接合部の黄金カラー
            if (Math.abs(pLoc - 6.8) < 0.9 && Math.abs(uLoc) < 3.6) return goldHi;
            return uLoc > -1.5 ? steelMid : steelSh;
          });

          // 3. 背面側のシャープな十字カウンタースパイク
          const spikePts = [
            ptA(-3.6, -1.2),
            ptA(-1.2, -6.0),
            ptA(0.0,  -9.0),
            ptA(1.2,  -6.0),
            ptA(3.6,  -1.2)
          ];
          fillPoly(pxLayer, BW, BH, spikePts, (cx, cy) => {
            const pLoc = -((cx - headC.x) * pxN + (cy - headC.y) * pyN) / AS;
            return pLoc > 5.2 ? edgeWhite : pLoc > 3.0 ? steelHi : goldMid;
          });
          // シャフト中央の黄金クロス留め具
          drawBall(pxLayer, BW, BH, headC.x, headC.y, 3.6, pal.acc, 0.3);
          setPx(pxLayer, BW, BH, Math.round(headC.x), Math.round(headC.y), goldHi);
        } else if (vis.hand === 'blade') {
          const adx = hndF.x - elbF.x, ady = hndF.y - elbF.y;
          const al = Math.hypot(adx, ady) || 1;
          const ux = adx / al, uy = ady / al;
          drawCapsule(pxLayer, BW, BH, hndF.x, hndF.y, hndF.x + ux * 8.5, hndF.y + uy * 8.5, 1.85, 0.6, (t, v) => Math.abs(v) < 0.38 ? pal.eyeW : pal.acc.hi);
        }
        commitLayer(pxMain, pxLayer, BW, BH, pal.out);

        // スタイル外周リム（白フチドット / ネオン / プリズム / 同キャラ対戦識別枠）
        if (pal.outerRim) {
          pxTmp.set(pxMain);
          for (let y = 1; y < BH - 1; y++) {
            const row = y * BW;
            for (let x = 1; x < BW - 1; x++) {
              const idx = row + x;
              if (pxTmp[idx] === 0) {
                if (pxTmp[idx - BW] || pxTmp[idx + BW] || pxTmp[idx - 1] || pxTmp[idx + 1]) {
                  pxMain[idx] = pal.outerRim;
                }
              }
            }
          }
        }

        // 被弾白フラッシュ・ガードブレイク赤橙フラッシュ（輪郭と表情を残したまま発光）
        if (!isPreview) {
          if (s === 'hs' || p.armFlash > 0) applyColorFlash(pxMain, BW * BH, pal.out, 'hit');
          else if (s === 'gb') applyColorFlash(pxMain, BW * BH, pal.out, 'gb');
        }

        const _pc = getPxCv(p || pxImg);
        const pxCv = _pc.cv;
        _pc.ctx.putImageData(pxImg, 0, 0);

        ctx.save();
        if (tilt) {
          ctx.translate(0, -piv);
          ctx.rotate(-tilt);
          ctx.translate(0, piv);
        }
        const prevSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(pxCv, -OX * DOT, -OY * DOT, BW * DOT, BH * DOT);
        ctx.imageSmoothingEnabled = prevSmooth;
        ctx.restore();
      }

      // ドット絵ブーメラン／手裏剣描画
      function drawBoom(ctx, bx, by, rad, col, isEx, rotAng) {
        prMain.fill(0);
        prLayer.fill(0);
        const cx0 = PW * 0.5, cy0 = PH * 0.5;
        const rDot = Math.max(4, Math.min(13, rad / DOT));
        const ramp = makeRamp(col);
        const coreCol = isEx ? packHex('#ffe250') : pack(255, 255, 255, 255);
        for (let bi = 0; bi < 4; bi++) {
          const a = rotAng + bi * (Math.PI * 0.5);
          const tx = cx0 + Math.cos(a) * rDot, ty = cy0 + Math.sin(a) * rDot;
          const mx = cx0 + Math.cos(a + 0.45) * (rDot * 0.42), my = cy0 + Math.sin(a + 0.45) * (rDot * 0.42);
          drawCapsule(prLayer, PW, PH, cx0, cy0, mx, my, 1.7, 1.5, (t, v, lx) => pickRamp(ramp, lx + 0.15));
          drawCapsule(prLayer, PW, PH, mx, my, tx, ty, 1.5, 0.75, () => ramp.hi);
        }
        drawBall(prLayer, PW, PH, cx0, cy0, 2.0, makeRamp('#ffffff'), 0.4);
        setPx(prLayer, PW, PH, Math.round(cx0), Math.round(cy0), coreCol);
        commitLayer(prMain, prLayer, PW, PH, pack(12, 10, 24, 255));
        prCtx.putImageData(prImg, 0, 0);

        ctx.save();
        const prevSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(prCv, Math.round(bx - cx0 * DOT), Math.round(by - cy0 * DOT), PW * DOT, PH * DOT);
        ctx.imageSmoothingEnabled = prevSmooth;
        ctx.restore();
      }

      // ドット絵波動弾・プラズマ弾描画
      function drawFireball(ctx, bx, by, rad, col, dir, isEx) {
        prMain.fill(0);
        prLayer.fill(0);
        const cx0 = PW * 0.5 + (dir >= 0 ? 4 : -4), cy0 = PH * 0.5;
        const rDot = Math.max(3.5, Math.min(12.5, rad / DOT));
        const ramp = makeRamp(col);
        const white = pack(255, 255, 255, 255);
        const gold = packHex('#ffe250');
        const tailLen = rDot * (isEx ? 1.95 : 1.55);

        for (let ti = -1; ti <= 1; ti++) {
          const wob = Math.sin(FR * 0.65 + ti * 2.1) * 1.1;
          const sx = cx0 - dir * (rDot * 0.3), sy = cy0 + ti * (rDot * 0.46);
          const ex = cx0 - dir * (tailLen - Math.abs(ti) * 1.8), ey = sy + wob;
          drawCapsule(prLayer, PW, PH, sx, sy, ex, ey, rDot * 0.56, 0.85, (t) => t < 0.45 ? ramp.hi : ramp.mid);
        }
        const minX = Math.max(1, Math.floor(cx0 - rDot - 2)), maxX = Math.min(PW - 2, Math.ceil(cx0 + rDot + 2));
        const minY = Math.max(1, Math.floor(cy0 - rDot - 2)), maxY = Math.min(PH - 2, Math.ceil(cy0 + rDot + 2));
        for (let py = minY; py <= maxY; py++) {
          for (let px = minX; px <= maxX; px++) {
            const ox = (px + 0.5) - cx0, oy = (py + 0.5) - cy0;
            const d = Math.hypot(ox, oy) / rDot;
            if (d <= 1.0) {
              prLayer[py * PW + px] = d < 0.42 ? white : d < 0.72 ? (isEx ? gold : ramp.hi) : ramp.mid;
            }
          }
        }
        commitLayer(prMain, prLayer, PW, PH, pack(11, 13, 22, 255));
        prCtx.putImageData(prImg, 0, 0);

        ctx.save();
        const prevSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(prCv, Math.round(bx - cx0 * DOT), Math.round(by - cy0 * DOT), PW * DOT, PH * DOT);
        ctx.imageSmoothingEnabled = prevSmooth;
        ctx.restore();
      }

      return { draw, drawBoom, drawFireball };
    })();

    function drawFighterGraphic(ctx, p, po, vis, col, isPreview) {
      if (vis && vis.style === 'stick') {
        drawStyledStick(ctx, p, po, vis, col, isPreview);
      } else {
        PixelFighter.draw(ctx, p, po, vis, isPreview);
      }
    }

