    // 【フェーズ1】状態進行・移動・入力解決（1P/2P両者の行動・無敵・ガード姿勢を先に確定）
    function stepAction(p, o, i) {
      const C0 = CHARS[p.cid], M = getMoveTable(p);
      if (p.evoT > 0) {
        p.evoT--;
        if (p.evoT === 0) pop(p, '完全進化 終了');
      }
      if (p.wakeupBuf && --p.wakeupBuf.ttl <= 0) p.wakeupBuf = null;
      if (p.popT > 0) p.popT--;
      if (p.supCd > 0 && !(p.cid === NEO_CID && p.evoT > 0)) p.supCd--;
      if (p.exGlow > 0) p.exGlow--;
      if (p.armFlash > 0) p.armFlash--;
      if (p.pullAnimT > 0) p.pullAnimT--;
      if (p.pulledT > 0) {
        p.pulledT--;
        const u = 1 - p.pulledT / Math.max(1, p.pulledMax);
        const invU = 1 - u;
        const eased = 1 - invU * invU * invU; // 初速が速くグイッと引き寄せるイージング
        p.x = Math.max(20, Math.min(W - 20, lerpVal(p.pulledFromX, p.pulledToX, eased)));
        if (p.pulledT % 3 === 0) addSpark(p.x, G - 6, 'rgba(255,255,255,0.45)');
      }
      if (p.twT > 0 && --p.twT === 0 && p.s === 'atk') spawnFb(p, p.twK, p.twSid);

      syncGuardState(p, o, i);
      recordCmdHist(p, i);
      p.w = 0;
      const bk = p.f > 0 ? p.inL : p.inR;

      if (p.bkTap > 0) p.bkTap--;
      if (!bk && p.prevBk) p.bkTap = TUNE.backstepDoubleTapWin;
      if (bk && !p.prevBk && p.bkTap > 0 && p.s === 'i' && !i.d) {
        p.bkTap = 0; p.s = 'bstep'; p.t = TUNE.backstepFrames; p.fr = 1; p.n = 'バックステップ'; onTutEvent('bstep', { p });
      }
      p.prevBk = bk;

      if (p.chaosQ > 0 && --p.chaosT <= 0) {
        spawnChaosOrb(p, o, p.chaosIdx++);
        p.chaosQ--; p.chaosT = TUNE.chaosInterval;
      }

      if (p.thWin > 0) {
        resolveInput(p, i);
        if (p.thWin > 0 && --p.thWin === 0) {
          executeThrowAnim(p.thBy, p, p.thM, p.thDir);
        }
        return;
      }

      switch (p.s) {
        case 'i':
          if (p.wakeupBuf) {
            const wb = p.wakeupBuf;
            p.wakeupBuf = null;
            resolveInput(p, { l: wb.l, r: wb.r, u: wb.u, d: wb.d, pr: wb.pr, h: i.h, buf: i.buf, revBuf: wb.rev });
          }
          if (p.s === 'i') resolveInput(p, i);
          break;
        case 'ch': {
          p.cf++; p.fr++;
          const CHARGE_NEED_FRAMES = 30;
          const baseKey = (p.m && p.m.k) ? p.m.k : C0.chKey;
          const toKey = getChargeTargetKey(p, baseKey) || C0.chTo;
          const canCharge = !(fighterUsesBoomStock(p) && p.m && p.m.stockAdd && p.stock <= 0);
          if (canCharge && p.cf === CHARGE_NEED_FRAMES) { se('chg'); pop(p, '最大タメ完了！') }
          resolveInput(p, i);
          if (p.s !== 'ch') break;
          const held = baseKey === 'NP' ? i.h.P : i.h.S;
          if (!held) go(p, (canCharge && p.cf >= CHARGE_NEED_FRAMES && M[toKey]) ? M[toKey] : M[baseKey]);
          break;
        }
        case 'js':
          if (--p.t <= 0) {
            const inEvoJump = (p.cid === NEO_CID && p.evoT > 0);
            p.s = 'air';
            p.vy = inEvoJump ? TUNE.jumpVy * 1.7 : TUNE.jumpVy;
            p.vx = p.jx * (inEvoJump ? TUNE.jumpAirSpeed * 1.85 : TUNE.jumpAirSpeed) * p.f;
          }
          break;
        case 'air':
          resolveInput(p, i);
          if (p.s !== 'air') break;
          p.x += p.vx;
          p.vy += (p.cid === NEO_CID && p.evoT > 0) ? TUNE.jumpGravity * 2.4 : TUNE.jumpGravity;
          p.y += p.vy;
          if (p.y >= 0) { p.y = 0; p.vy = 0; p.vx = 0; p.airUsed = 0; p.airFbUsed = 0; p.s = 'i'; syncGuardState(p, o, i) }
          break;
        case 'bstep':
          p.fr++;
          if (p.fr > TUNE.backstepFastFrames) p.x -= p.f * TUNE.backstepSpeedSlow;
          else p.x -= p.f * TUNE.backstepSpeedFast;
          break;
        case 'thAtk': {
          p.fr++;
          const def = p.thTarget, dir = p.thDir, m = p.thM;
          const u = Math.min(1, p.fr / Math.max(1, p.thDur));
          if (def && def.s === 'thDef') {
            if (p.thType === 'wallAa') {
              const baseX = Math.max(76, Math.min(W - 76, p.thStartX + dir * 10));
              if (p.fr <= 12) {
                const k = p.fr / 12;
                p.x = lerpVal(p.thStartX, baseX, k);
                p.y = lerpVal(p.thStartY, -74, k);
                def.x = p.x + dir * 30;
                def.y = p.y - 22;
              } else if (p.fr <= 18) {
                // 空中でエネルギー溜め＆引きモーション（相手は微振動しながらロック）
                const vib = (p.fr % 2 === 0 ? 1.5 : -1.5);
                p.x = baseX - dir * ((p.fr - 12) * 1.1);
                p.y = -74;
                def.x = baseX + dir * 32 + vib;
                def.y = -96 + vib * 0.6;
                if (p.fr === 13) se('chg');
              } else {
                // 19Fで渾身の吹き飛ばしインパクト炸裂！
                if (p.fr === 19) {
                  p.x = baseX + dir * 8;
                  addSpark(baseX + dir * 36, G - 102, '#ffffff');
                  addSpark(baseX + dir * 44, G - 96, '#6fe3ff');
                  addSpark(baseX + dir * 30, G - 90, '#ffd34d');
                  se('heavy');
                  se('ex');
                  SHK = Math.max(SHK, 14);
                  pop(p, 'BLAST AWAY!');
                }
                if (p.fr <= 23) {
                  // 突き抜きフォロースルー（少し静止してから反動ジャンプへ）
                  p.x = baseX + dir * (8 - (p.fr - 19) * 2.5);
                  p.y = -74;
                } else {
                  const kAtk = Math.min(1, (p.fr - 23) / Math.max(1, p.thDur - 23));
                  p.x = lerpVal(baseX - dir * 2, p.thEndX, kAtk);
                  p.y = -74 * (1 - kAtk) - dsin(kAtk * D_PI) * 42;
                }
                if (p.fr <= 32) {
                  const kDef = Math.min(1, (p.fr - 18) / 14);
                  def.x = lerpVal(baseX + dir * 34, def.thEndX, kDef);
                  def.y = lerpVal(-96, -54, kDef) - dsin(kDef * D_PI) * 18;
                  if (p.fr === 32) {
                    addSpark(def.thEndX, G - 62, '#ffd34d');
                    addSpark(def.thEndX, G - 48, '#6fe3ff');
                    addSpark(def.thEndX, G - 34, '#ffffff');
                    se('gb');
                    SHK = Math.max(SHK, 13);
                    pop(def, 'WALL SLAM!');
                  }
                } else {
                  // 壁激突後、少し手前へ跳ね返りながら落下
                  const kWall = Math.min(1, (p.fr - 32) / Math.max(1, p.thDur - 32));
                  def.x = def.thEndX - dir * (14 * kWall);
                  def.y = lerpVal(-54, -22, kWall);
                }
              }
            } else if (p.thType === 'diveGrab') {
              const midX = lerpVal(p.thStartX, def.thEndX, 0.55);
              if (p.fr <= 14) {
                const k = p.fr / 14;
                p.x = lerpVal(p.thStartX, midX, k);
                p.y = lerpVal(p.thStartY, -108, k);
                def.x = p.x + dir * 24;
                def.y = p.y - 12;
                if (p.fr === 1) { addSpark(def.x, G + def.y - 40, '#38d9a9'); }
              } else if (p.fr <= 25) {
                const k = (p.fr - 14) / 11;
                p.x = lerpVal(midX, def.thEndX - dir * 24, k);
                p.y = lerpVal(-108, 0, k * k);
                def.x = p.x + dir * 22;
                def.y = p.y;
                if (p.fr === 25) {
                  addSpark(def.x, G - 10, '#38d9a9');
                  addSpark(def.x, G - 20, '#ffe250');
                  addSpark(def.x, G - 14, '#ffffff');
                  se('gb');
                  SHK = Math.max(SHK, 14);
                  pop(p, 'DIVE SLAM!');
                }
              } else {
                const k = Math.min(1, (p.fr - 25) / Math.max(1, p.thDur - 25));
                p.x = lerpVal(def.thEndX - dir * 24, p.thEndX, k);
                p.y = -dsin(k * D_PI) * 32;
                def.x = def.thEndX;
                def.y = -dsin(Math.min(1, k * 1.4) * D_PI) * 28;
              }
            } else if (p.thType === 'guillotine') {
              // メリルSA3（180F）：1..66F 聖書でタコ殴り → 67..151F 謎ギロチン拘束＆もがき → 152..180F 『断罪』＆首チョンパ！
              if (p.fr <= 66) {
                p.x = Math.max(70, Math.min(W - 70, p.thEndX));
                p.y = 0; p.f = dir;
                def.x = Math.max(40, Math.min(W - 40, p.x + dir * 34));
                def.y = (p.fr % 7 === 0) ? -4 : 0;
                def.f = -dir;
                if (p.fr >= 5 && p.fr <= 62 && (p.fr - 5) % 7 === 0) {
                  const isLastSmack = p.fr >= 60;
                  const sy = G - 54 + ((p.fr * 13) % 18) - 9;
                  addSpark(def.x + dir * 4, sy, isLastSmack ? '#ffffff' : '#f2c94c');
                  // 飛び散る聖書の白いページ＆黄金火花
                  for (let pk = 0; pk < (isLastSmack ? 6 : 3); pk++) {
                    const ang = -1.5 + (pk - 1) * 0.65;
                    sparks.push({ x: def.x, y: sy, vx: Math.cos(ang) * (2.2 + pk * 0.6) * dir, vy: -2.4 - pk * 0.5, t: 20, c: pk % 2 === 0 ? '#fff9db' : '#f2c94c', sz: 3.4 });
                  }
                  se(isLastSmack ? 'heavy' : 'hit');
                  SHK = Math.max(SHK, isLastSmack ? 11 : 5);
                }
              } else {
                const gx = Math.max(150, Math.min(W - 150, W * 0.5 + dir * 24));
                p.x = gx - dir * 68;
                p.y = 0; p.f = dir;
                def.x = gx;
                def.f = dir; // うつ伏せ前屈みで首枷に固定
                if (p.fr === 67) { se('grab'); SHK = Math.max(SHK, 7); }
                if (p.fr < 152) {
                  def.y = 0;
                  if (p.fr === 128) { se('chg'); SHK = Math.max(SHK, 9); } // 『断 罪』表示ドン！
                } else if (p.fr === 152) {
                  const preDmg = m._lockPreDmg || 0;
                  const totDmg = (m._lockDmg !== undefined ? m._lockDmg : 4000);
                  const finDmg = Math.max(0, totDmg - preDmg);
                  if (finDmg > 0) {
                    def.hp -= finDmg;
                    def.g = Math.min(4, def.g + finDmg / TUNE.gaugePerDamage);
                    def.cd = (def.cd || 0) + finDmg;
                    def.cs = 95;
                    if (!NET.active && !LOCAL_VS.active && def === E) {
                      TRN.lastDmg = totDmg;
                      if (def.cd > TRN.maxComboDmg) TRN.maxComboDmg = def.cd;
                    }
                  }
                  addSpark(def.x, G - 44, '#ffffff');
                  addSpark(def.x + dir * 12, G - 46, '#ff2e55');
                  se('axeSlash'); se('gb');
                  SHK = Math.max(SHK, 20);
                  HS = Math.max(HS, 12);
                } else {
                  const k = (p.fr - 152) / Math.max(1, p.thDur - 152);
                  def.x = gx + dir * (18 * k);
                  def.y = 0;
                }
              }
            } else if (p.thType === 'breaker') {
              // ロベルSA3（180F）：1..28F 吹き飛ばし → 29..79F 別画面でキョロキョロ → 80..124F 背後顔面殴り＆壁激突崩れ落ち → 125..180F スープレックス大爆発！
              const wallX = dir > 0 ? W - 38 : 38;
              const stageMidX = dir > 0 ? 375 : 265;
              if (p.fr <= 12) {
                p.x = Math.max(54, Math.min(W - 54, p.thStartX));
                p.y = 0; p.f = dir;
                def.x = p.x + dir * 34; def.y = 0; def.f = -dir;
              } else if (p.fr <= 28) {
                const k = (p.fr - 12) / 16;
                p.y = 0; p.f = dir;
                if (p.fr === 13) {
                  addSpark(p.x + dir * 42, G - 52, '#ffd34d');
                  addSpark(p.x + dir * 42, G - 52, '#ffffff');
                  se('heavy'); SHK = Math.max(SHK, 13);
                }
                def.x = lerpVal(p.x + dir * 34, dir > 0 ? W + 70 : -70, k);
                def.y = -dsin(Math.min(1, k * 1.1) * D_HPI) * 34;
              } else if (p.fr <= 79) {
                // 画面切替後：相手が中央で左右にキョロキョロ、終盤にロベルが背後へ迫る
                def.x = stageMidX; def.y = 0;
                if (p.fr < 68) {
                  const lookStep = Math.floor((p.fr - 29) / 10);
                  def.f = (lookStep % 2 === 0) ? -dir : dir;
                } else {
                  def.f = dir; // 前を向いた隙に真後ろにロベル！
                }
                if (p.fr < 60) {
                  p.x = dir > 0 ? -90 : W + 90; p.y = 0; p.f = dir;
                } else {
                  const sk = (p.fr - 60) / 19;
                  const ease = 1 - (1 - sk) * (1 - sk);
                  p.x = lerpVal(stageMidX - dir * 135, stageMidX - dir * 36, ease);
                  p.y = 0; p.f = dir;
                  if (p.fr === 68) se('chg');
                }
              } else if (p.fr <= 98) {
                // 背後から顔面を一撃殴り → 壁へ吹っ飛び激突！
                p.x = stageMidX - dir * 24; p.y = 0; p.f = dir;
                if (p.fr === 80) {
                  addSpark(stageMidX + dir * 6, G - 62, '#ffffff');
                  addSpark(stageMidX + dir * 6, G - 62, '#ff6b35');
                  se('heavy'); se('gb'); SHK = Math.max(SHK, 16);
                }
                const fk = Math.min(1, (p.fr - 80) / 17);
                def.x = lerpVal(stageMidX, wallX, fk);
                def.y = lerpVal(-6, -32, dsin(fk * D_HPI));
                def.f = dir;
                if (p.fr === 97) {
                  addSpark(wallX, G - 56, '#ffd34d');
                  se('gb'); SHK = Math.max(SHK, 15);
                }
              } else if (p.fr <= 124) {
                // 壁からズルズルと崩れ落ちる相手へロベルがダッシュ接近
                const ck = (p.fr - 98) / 26;
                def.x = wallX - dir * (4 * ck);
                def.y = lerpVal(-26, 0, ck);
                def.f = dir;
                p.x = lerpVal(stageMidX - dir * 24, def.x - dir * 24, Math.min(1, ck * 1.15));
                p.y = 0; p.f = dir;
              } else if (p.fr <= 134) {
                // 背後からガッチリ掴む！
                if (p.fr === 125) se('grab');
                def.x = wallX - dir * 12; def.y = 0; def.f = dir;
                p.x = def.x - dir * 18; p.y = 0; p.f = dir;
              } else if (p.fr <= 162) {
                // 超高度バックアーチ・スープレックス！！
                const k = (p.fr - 134) / 28;
                const landX = Math.max(90, Math.min(W - 90, wallX - dir * 195));
                p.x = lerpVal(wallX - dir * 30, landX + dir * 22, k);
                p.y = -dsin(k * D_PI) * 96;
                p.f = dir;
                def.x = lerpVal(wallX - dir * 12, landX, k);
                def.y = -dsin(k * D_PI) * 114;
                def.f = dir;
                if (p.fr === 162) {
                  const preDmg = m._lockPreDmg || 0;
                  const totDmg = (m._lockDmg !== undefined ? m._lockDmg : 4300);
                  const finDmg = Math.max(0, totDmg - preDmg);
                  if (finDmg > 0) {
                    def.hp -= finDmg;
                    def.g = Math.min(4, def.g + finDmg / TUNE.gaugePerDamage);
                    def.cd = (def.cd || 0) + finDmg;
                    def.cs = 95;
                    if (!NET.active && !LOCAL_VS.active && def === E) {
                      TRN.lastDmg = totDmg;
                      if (def.cd > TRN.maxComboDmg) TRN.maxComboDmg = def.cd;
                    }
                  }
                  addSpark(def.x, G - 18, '#ffffff');
                  addSpark(def.x, G - 42, '#ff6b35');
                  for (let ek = 0; ek < 24; ek++) {
                    const ang = (Math.PI * 2 * ek) / 24;
                    const spd = 3.2 + (ek % 4) * 1.8;
                    sparks.push({ x: def.x, y: G - 16, vx: Math.cos(ang) * spd, vy: -Math.abs(Math.sin(ang) * spd) - 1.5, t: 26, c: ek % 3 === 0 ? '#ffffff' : ek % 2 === 0 ? '#ffd34d' : '#ff4d4d', sz: 5.2 });
                  }
                  se('heavy'); se('gb'); se('ex');
                  SHK = Math.max(SHK, 22);
                  HS = Math.max(HS, 12);
                }
              } else {
                const k = (p.fr - 162) / Math.max(1, p.thDur - 162);
                const landX = Math.max(90, Math.min(W - 90, wallX - dir * 195));
                p.x = lerpVal(landX + dir * 22, landX + dir * 48, k);
                p.y = -dsin(k * D_PI) * 22;
                def.x = landX - dir * (16 * k);
                def.y = -dsin(k * D_PI) * 32;
              }
            } else if (p.thType === 'tempest') {
              // ゼファー(アベリル)SA3（180F）：1..36F フリッカーで首締め → 37..134F ステージ中を引きずり回し → 135..180F 豪快に投げ飛ばしてフィニッシュ！
              if (p.fr <= 36) {
                p.y = 0; p.f = dir;
                def.x = Math.max(36, Math.min(W - 36, p.x + dir * 56));
                def.y = p.fr > 8 ? -6 : 0;
                def.f = -dir;
                if (p.fr === 6 || p.fr === 18 || p.fr === 30) {
                  addSpark(def.x, G + def.y - 62, '#ffe047');
                  se('hit');
                  SHK = Math.max(SHK, 4);
                }
              } else if (p.fr <= 134) {
                const edgeA = dir > 0 ? W - 82 : 82;
                const edgeB = dir > 0 ? 82 : W - 82;
                const midStage = W * 0.5 - dir * 44;
                if (p.fr <= 70) {
                  const k = (p.fr - 36) / 34;
                  p.x = lerpVal(p.thStartX, edgeA, k);
                  p.f = dir;
                } else if (p.fr <= 106) {
                  const k = (p.fr - 70) / 36;
                  p.x = lerpVal(edgeA, edgeB, k);
                  p.f = -dir;
                } else {
                  const k = (p.fr - 106) / 28;
                  p.x = lerpVal(edgeB, midStage, k);
                  p.f = dir;
                }
                p.y = 0;
                def.x = Math.max(24, Math.min(W - 24, p.x - p.f * 64));
                def.y = -2;
                def.f = p.f;
                if (p.fr % 5 === 0) {
                  sparks.push({ x: def.x, y: G - 6, vx: -p.f * (1.8 + (p.fr % 3)), vy: -1.6 - (p.fr % 2), t: 16, c: p.fr % 10 === 0 ? '#ffe047' : '#38d9a9', sz: 3.6 });
                  if (p.fr % 10 === 0) { se('hit'); SHK = Math.max(SHK, 5); }
                }
              } else if (p.fr <= 160) {
                const midStage = W * 0.5 - dir * 44;
                const crashX = Math.max(46, Math.min(W - 46, midStage + dir * 158));
                const k = (p.fr - 134) / 26;
                p.x = midStage; p.y = 0; p.f = dir;
                if (p.fr === 136) se('ex');
                def.x = lerpVal(midStage - dir * 58, crashX, k);
                def.y = -dsin(k * D_PI) * 124;
                if (p.fr === 160) {
                  addSpark(def.x, G - 18, '#ffffff');
                  addSpark(def.x, G - 28, '#ffe047');
                  addSpark(def.x, G - 38, '#38d9a9');
                  se('heavy'); se('gb');
                  SHK = Math.max(SHK, 18);
                }
              } else {
                const midStage = W * 0.5 - dir * 44;
                const crashX = Math.max(46, Math.min(W - 46, midStage + dir * 158));
                const k = (p.fr - 160) / Math.max(1, p.thDur - 160);
                p.x = midStage; p.y = 0; p.f = dir;
                def.x = crashX;
                def.y = -dsin(k * D_PI) * 18;
              }
            } else if (p.thType === 'shun') {
              // ジン(セツナ)SA3（180F）：豪鬼の瞬獄殺オマージュ（暗転→闇の十五連撃フラッシュ→仁王立ちの背に『天』！）
              const cxStage = Math.max(120, Math.min(W - 120, p.thStartX + dir * 24));
              if (p.fr <= 140) {
                p.x = cxStage - dir * 14; p.y = 0; p.f = dir;
                def.x = cxStage + dir * 18; def.y = 0; def.f = -dir;
                if (p.fr >= 22 && p.fr <= 134 && (p.fr - 22) % 8 === 0) {
                  const ox = ((p.fr * 19) % 44) - 22, oy = ((p.fr * 23) % 52) - 68;
                  addSpark(def.x + ox, G + oy, (p.fr % 16 === 6) ? '#ffffff' : '#ff3b3b');
                  se('shun');
                  SHK = Math.max(SHK, 7);
                }
              } else {
                p.x = cxStage + dir * 22; p.y = 0; p.f = dir;
                def.x = cxStage - dir * 26; def.y = 0; def.f = -dir;
                if (p.fr === 141) {
                  se('gb'); se('shun');
                  SHK = Math.max(SHK, 19);
                }
              }
            } else if (p.thType === 'suplex') {
              def.x = p.x + dir * (26 - 66 * u);
              def.y = -dsin(u * Math.PI) * 78;
            } else if (p.thType === 'drain') {
              def.x = p.x + dir * 36;
              def.y = -dsin(Math.min(1, u * 1.15) * Math.PI) * 34;
              if (p.fr % 5 === 0) addSpark(def.x, G + def.y - 42, '#c07aff');
            } else {
              def.x = p.x + dir * (24 * dcos(u * Math.PI) - 16);
              def.y = -dsin(u * Math.PI) * 68;
            }
          }
          if (p.fr >= p.thDur) {
            if (p.thType === 'wallAa' || p.thType === 'guillotine' || p.thType === 'breaker') {
              p.x = Math.max(20, Math.min(W - 20, p.thType === 'wallAa' ? p.thEndX : p.x));
              p.y = 0; p.vy = 0; p.vx = 0;
              if (def) {
                if (p.thType === 'wallAa') {
                  def.x = Math.max(20, Math.min(W - 20, def.thEndX));
                  def.y = -24;
                  const hardDownDur = (m && m.k === 'XF') ? 92 : 76;
                  startDown(def, hardDownDur, -dir * 1.4, -3.2, hardDownDur);
                } else {
                  def.y = 0;
                  startDown(def, (m && m.kd) || 95, dir * 2.6, -3.6);
                }
              }
              p.thTarget = null;
              p.s = 'i';
              syncGuardState(p, o, i);
              break;
            }
            // tempest は掴み超必殺のため、下のダメージ＆ダウン処理へそのまま合流させる
            if (def) {
              def.y = 0;
              const inComboThrow = !!(m && m._inCombo);
              if (inComboThrow) {
                def.cmb = (def.cmb || 0) + 1;
              } else {
                def.cmb = 1;
                def.cd = 0;
                def.rhp = def.hp;
              }
              const inEvoTh = (p.cid === NEO_CID && p.evoT > 0);
              const minThScale = (m.k === 'SUP') ? TUNE.superMinScale : (inEvoTh ? NEO_EVO_MIN_SCALE : 0);
              const comboScale = inComboThrow ? Math.max(minThScale, TUNE.comboScale[Math.min(def.cmb - 1, TUNE.comboScale.length - 1)]) : 1;
              const dmg = Math.round(m.d * comboScale * getAtkDmgMul(p) * (def.pun ? TUNE.counterDmgMul : 1) * (p.cmdBonus ? TUNE.cmdDmgMul : 1) * getDefDmgMul(def));   // パニッシュ・コマンド入力・コンボ・模倣/完全進化・特殊Lv防御でダメージ補正
              def.hp -= dmg;
              def.g = Math.min(4, def.g + dmg / TUNE.gaugePerDamage);
              def.cd += dmg; def.dn = def.cmb; def.cs = 90;   // ダメージ表示（「N技コンボ / 合計ダメージ」）
              if (m.cmd || def.pun) {
                HS = Math.max(HS, 10);
                SHK = Math.max(SHK, 12);
                for (let k = 0; k < 18; k++) {
                  const ang = (Math.PI * 2 * k) / 18;
                  const spd = 2.6 + (k % 4) * 1.5;
                  sparks.push({ x: def.x, y: G - 12, vx: Math.cos(ang) * spd, vy: -Math.abs(Math.sin(ang) * spd) - 1.2, t: 22, c: def.pun ? '#ff9d2e' : '#ff5ef7', sz: 4 });
                }
              }
              if (!NET.active && !LOCAL_VS.active && def === E) {
                TRN.lastDmg = dmg; TRN.lastScale = 100;
                if (dmg > TRN.maxComboDmg) TRN.maxComboDmg = dmg;
              }
              let drainPop = '';
              if (m.steal) {
                const st = Math.min(def.g, m.steal);
                def.g -= st;
                p.g = Math.min(4, p.g + st);
                drainPop = 'ゲージ強奪！';
              }
              if (fighterUsesBoomStock(p) && m.hitStockMax) {
                p.stock = 4;
                drainPop = drainPop ? '強奪＆弾MAX' : '弾MAX';
                se('chg');
              } else if (fighterUsesBoomStock(p) && m.hitStockAdd) {
                p.stock = Math.min(4, p.stock + m.hitStockAdd);
                drainPop = drainPop ? `強奪＆弾+${m.hitStockAdd}` : `弾+${m.hitStockAdd}`;
                se('chg');
              }
              if (fighterUsesBoomStock(p) && m.hitLvAdd) {
                p.boomLv = Math.min(3, (p.boomLv || 0) + m.hitLvAdd);
                const lvTxt = p.boomLv >= 3 ? '弾Lv3(MAX)!' : `弾Lv${p.boomLv}!`;
                drainPop = drainPop ? `${drainPop} ${lvTxt}` : lvTxt;
              }
              if (drainPop) pop(p, drainPop);
              onTutEvent('throw_dmg', { p, o: def, dmg, m });
              const landDir = p.thType === 'suplex' ? -dir : dir;
              const throwDist = m.cmd ? SEP.cmdThrowLand : SEP.throwLand;
              def.x = p.x + landDir * throwDist;
              if (def.x > W - 20) { p.x -= def.x - (W - 20); def.x = W - 20 }
              else if (def.x < 20) { p.x += 20 - def.x; def.x = 20 }
              p.x = Math.max(20, Math.min(W - 20, p.x));
              if (!m.cmd) {
                // 通常投げ：投げた側が硬直解除した後、相手が25F後に起き上がる（＝投げた側 +25F 有利）
                startDown(def, 25, landDir * 1.4, -3.0, 25);
              } else {
                // コマ投げ：距離を離しつつ短めのダウン
                startDown(def, m.kd || 42, landDir * 2.0, -3.2);
              }
              addSpark(def.x, G - 12, p.thType === 'drain' ? '#c07aff' : '#ffe250');
              se('heavy'); SHK = TUNE.throwShake; HS = TUNE.throwHitstop;
            }
            p.thTarget = null;
            p.s = 'i';
            syncGuardState(p, o, i);
          }
          break;
        }
        case 'thDef': {
          p.fr++;
          if (p.fr >= p.thDur + 2) { p.y = 0; startDown(p, 45, 0, -2.5) }
          break;
        }
        case 'atk': {
          const m = p.m; p.fr++;
          if (m.air) {
            if (m.dive && p.fr >= m.s) {
              p.vx = p.f * TUNE.diveVx;
              p.vy = TUNE.diveVy;
              p.x += p.vx; p.y += p.vy;
            } else if (m.fb) {
              p.x += p.vx; p.vy = p.vy * 0.72 + TUNE.jumpGravity * 0.55; p.y += p.vy;
            } else {
              p.x += p.vx; p.vy += (p.cid === NEO_CID && p.evoT > 0) ? TUNE.jumpGravity * 2.4 : TUNE.jumpGravity; p.y += p.vy;
            }
            if (p.y >= 0) { p.y = 0; p.vy = 0; p.vx = 0; p.airUsed = 0; p.airFbUsed = 0; p.s = 'i'; syncGuardState(p, o, i); break }
          }
          if (m.toggleDash) {
            p.f = o.x > p.x ? 1 : -1;
            const dBk = p.f > 0 ? p.inL : p.inR;
            const dirSign = dBk ? -1 : 1;
            const spd = dBk ? m.dashBack : m.dashFwd;
            p.w = dirSign;
            if (dirSign > 0) {
              const distToO = (o.x - p.x) * p.f;
              if (o.y < -14) {
                // ★相手がジャンプ中なら下をくぐり抜ける
                p.x += spd * p.f;
              } else if (distToO > CW) {
                const move = Math.min(spd, distToO - CW);
                p.x += move * p.f;
                const rem = spd - move;
                if (rem > 0 && o.s !== 'thAtk' && o.s !== 'thDef') {
                  const push = rem * 0.55;
                  o.x = Math.max(20, Math.min(W - 20, o.x + push * p.f));
                  p.x = o.x - CW * p.f;
                }
              } else if (o.s !== 'thAtk' && o.s !== 'thDef') {
                // ★地上の相手に接触中：ダッシュの勢いで相手を画面端へ押し込む
                const push = spd * 0.55;
                o.x = Math.max(20, Math.min(W - 20, o.x + push * p.f));
                p.x = o.x - CW * p.f;
              }
            } else {
              p.x -= spd * p.f;
            }
          }
          if (m.mv) {
            if (m.divePress && p.crossDive) {
              if (p.fr <= (m.mvEnd || 18)) {
                const past = (p.x - o.x) * p.crossDir;
                if (past < 52) {
                  const cSpd = Math.max(m.mv, 8.6);
                  p.x += Math.min(cSpd, 56 - past) * p.crossDir;
                }
                if ((p.x - o.x) * p.crossDir > 8) {
                  p.f = o.x >= p.x ? 1 : -1;
                }
              }
            } else if (m.mvAfterStart) {
              // 攻撃発生(m.s)まではその場にとどまり、発生と同時に急加速して突進（相手の裏に抜けないよう手前で止まる）
              if (p.fr >= m.s && p.fr < m.s + m.a + 2 && !p.hit) {
                const distToO = (o.x - p.x) * p.f;
                const stopGap = CW + 4;
                if (distToO > stopGap) {
                  p.x += Math.min(m.mv, distToO - stopGap) * p.f;
                }
              }
            } else if (m.mvEnd) {
              if (p.fr <= m.mvEnd) {
                const distToO = (o.x - p.x) * p.f;
                const stopGap = CW + 2;
                if (m.mv > 0 && distToO > stopGap) {
                  p.x += Math.min(m.mv, distToO - stopGap) * p.f;
                } else if (m.mv < 0) {
                  p.x += m.mv * p.f;
                }
              }
            } else {
              p.x += m.mv * p.f;
            }
          }
          if (m.hop) { p.vy += TUNE.hopGravity; p.y = Math.min(0, p.y + p.vy) }
          if (m.highDive) {
            const rise = m.diveRise || 10;
            const hold = m.diveHold || 12;
            const peak = m.divePeakY || -108;
            const landFr = Math.max(m.s, hold + 4);
            if (p.fr <= rise) {
              // 急上昇（通常ジャンプより一気に高く跳び上がる）
              const u = p.fr / rise;
              p.y = peak * (1 - (1 - u) * (1 - u));
            } else if (p.fr <= hold) {
              // 頂点での一瞬のタメ（プレスかコマ投げか判別不能）
              p.y = peak;
            } else if (p.fr <= landFr) {
              // 急降下（一気に地上へ急襲）
              const u = (p.fr - hold) / Math.max(1, landFr - hold);
              p.y = peak * (1 - u * u);
            } else {
              p.y = 0;
            }
          }
          if (m.doubleKnee) {
            const flipStart = Math.max(2, m.s - 4);
            const flipEnd = (m.hit2 ? m.hit2.s + m.hit2.a : m.s + m.a) + 5;
            if (p.fr >= flipStart && p.fr <= flipEnd) {
              const u = (p.fr - flipStart) / Math.max(1, flipEnd - flipStart);
              p.y = -46 * dsin(u * D_PI);
            } else {
              p.y = 0;
            }
          }
          if (m.floatY) {
            // 旋風脚など：発生で宙に浮き、持続中は浮遊をキープし、硬直で滑らかに着地する
            const actEnd = m.s + (m.a || 0);
            if (p.fr < m.s) p.y = m.floatY * (p.fr / Math.max(1, m.s));
            else if (p.fr < actEnd) p.y = m.floatY;
            else p.y = m.floatY * Math.max(0, 1 - (p.fr - actEnd) / Math.max(1, m.t - actEnd));
          }
          if (m.up) {
            if (p.fr === m.s) p.vy = TUNE.upVy;
            if (p.fr >= m.s && (p.y < 0 || p.vy < 0)) {
              if (p.vy < 0) p.x += p.f * TUNE.upDrift;
              p.y += p.vy;
              p.vy += (p.vy < 0 ? TUNE.upGravityRise : TUNE.upGravityFall);
              if (p.y >= 0) { p.y = 0; p.vy = 0 }
            }
          }
          if (m.heal && p.fr >= m.s && !p.fbFired) {
            p.fbFired = 1;
            const mh = p.maxHp || 10000;
            const prevHp = p.hp;
            const healAmt = Math.round(m.heal * getAtkDmgMul(p));
            p.hp = Math.min(mh, p.hp + healAmt);
            p.rhp = Math.max(p.rhp, p.hp);
            const gained = p.hp - prevHp;
            pop(p, gained > 0 ? `† HEAL +${gained} †` : '† HP FULL †');
            se('heal');
            addSpark(p.x, G + p.y - 52, '#f2c94c');
            addSpark(p.x, G + p.y - 26, '#fff9db');
            if (!m.d) p.hit = 1;
          }
          if (m.stockAdd && p.fr >= m.s && !p.fbFired) { p.stock = Math.min(4, p.stock + 1); pop(p, 'ストック ' + p.stock + '/4'); se('chg'); p.fbFired = 1; p.hit = 1 }
          if (m.stockMax && p.fr >= m.s && !p.fbFired) { p.stock = 4; pop(p, 'ストック MAX!'); se('chg'); p.fbFired = 1; p.hit = 1 }
          if (m.fb && p.fr >= m.s && !p.fbFired) {
            p.fbFired = 1;
            if (m.needStock && fighterUsesBoomStock(p)) {
              if (p.stock > 0) p.stock--;
              else { p.hit = 1; break; }
            }
            const fbSid = spawnFb(p, m.fb);
            if (FBS[m.fb] && FBS[m.fb].twice) { p.twT = 6; p.twK = m.fb; p.twSid = fbSid }
            p.hit = 1;
          }
          resolveInput(p, i);
          break;
        }
        case 'bs':
          resolveInput(p, i);
          break;
        case 'spin':   // きりもみ：空中を飛んで、着地したらダウン（その間は追撃が当たる）
          p.fr++;
          p.x += p.vx;
          p.vy += TUNE.spinGravity;
          p.y += p.vy;
          if (p.y >= 0) {
            p.y = 0;
            addSpark(p.x, G - 4, 'rgba(255,255,255,.45)');
            // 着地後に硬直だけ残って無防備になる(無駄被弾)のを防ぐため、常にダウンさせる
            if (false && p.spinStun > 0 && !p.spinKd) {
              // 通常ヒット(kdなし)：地上ヒットと同じ硬直の残りで復帰（ダウンしない）
              const remain = p.spinStun - p.fr;
              p.vx = 0; p.vy = 0; p.cr = 0;
              if (remain > 0) {
                p.s = 'hs'; p.t = remain; p._noDec = 1; p.fromSpin = 1;
              } else {
                // 着地と同時に復帰するフレームでも、ジャンプ／無敵技／切り返しが即発動できるよう入力解決を行う
                p.s = 'i'; p.t = 0; p.cmb = 0; p.cmbSids = []; p.justWoke = 4; p.fromSpin = 0;
                syncGuardState(p, o, i);
                if (p.pend && p.pend.length) {
                  for (const e of p.pend) i.pr[e.b] = 1;
                  p.pend = [];
                }
                resolveInput(p, i);
              }
            } else {
              startDown(p, p.spinKd || TUNE.kdDefaultFrames, p.vx * TUNE.spinLandVxMul, TUNE.spinLandBounce);
            }
            p.spinHits = 0; p.spinStun = 0;
          }
          break;
        case 'dn':
          p.fr++;
          if (p.y < 0 || p.vy !== 0) {
            p.x += p.vx;
            p.vy += .42;
            p.y += p.vy;
            if (p.y >= 0) {
              p.y = 0;
              if (p.vy > 2.4) {
                p.vy = -p.vy * .35;
                p.vx *= .55;
                addSpark(p.x, G - 4, 'rgba(255,255,255,.45)');
              } else {
                p.vy = 0;
                p.vx = 0;
              }
            }
          } else {
            p.vx *= .8;
            p.x += p.vx;
          }
          recordWakeupBuffer(p, i);
          break;
      }
      if (p.justWoke > 0) p.justWoke--;
    }

    // 【フェーズ2】打撃・投げ判定（両者の行動・無敵・ガード姿勢が確定した後に評価）
    function stepCombat(p, o) {
      if (p.thWin > 0 || p.s !== 'atk' || !p.m) return;
      const m = p.m;
      if (m.d !== undefined && p.fr >= m.s && p.fr < m.s + m.a && !(p.hit & 1)) {
        tryHit(p, o, m, 0);
      } else if (m.hit2 && p.fr >= m.hit2.s && p.fr < m.hit2.s + m.hit2.a && !(p.hit & 2)) {
        tryHit(p, o, Object.assign({}, m, m.hit2, { lightPush: m.hit2.lightPush !== undefined ? m.hit2.lightPush : 0 }), 1);
      }
    }

    // 【フェーズ0】前フレームで硬直・ダウン・技が終了した状態を通常状態へ戻す（最速行動1F遅れ＆起き上がり1F空きを解消）
    function stepRecovery(p, o, i) {
      if (p.thWin > 0) return;
      switch (p.s) {
        case 'bstep':
          if (p.t <= 0) { p.s = 'i'; syncGuardState(p, o, i) }
          break;
        case 'atk': {
          const m = p.m;
          if (m && m.t !== undefined && p.fr >= m.t) {
            if ((m.air || m.hop) && p.y < 0) { p.s = 'air'; if (m.hop) p.vx = 0; }
            else { p.y = 0; p.vy = 0; p.vx = 0; p.airUsed = 0; p.airFbUsed = 0; p.s = 'i'; syncGuardState(p, o, i) }
          }
          break;
        }
        case 'hs':
          if (p.t <= 0) {
            const wasSpin = !!p.fromSpin;
            p.fromSpin = 0;
            p.s = 'i';
            if (wasSpin) p.justWoke = 4;
            p.cmb = 0; p.cmbSids = [];
            syncGuardState(p, o, i);
          }
          break;
        case 'bs':
          if (p.t <= 0) { p.s = 'i'; syncGuardState(p, o, i) }
          break;
        case 'gb':
          if (p.t <= 0) { p.s = 'i'; pop(p, 'ブレイク復帰'); syncGuardState(p, o, i) }
          break;
        case 'dn':
          if (p.t <= 0) { p.y = 0; p.vy = 0; p.vx = 0; p.s = 'i'; p.justWoke = 4; p.cmb = 0; p.cmbSids = []; syncGuardState(p, o, i) }
          break;
      }
    }

    // 【フェーズ3】状態残りフレームの減算（実際の状態遷移は次フレーム開始時の stepRecovery で行う）
    function stepTickTimers(p) {
      if (p.thWin > 0) return;
      if (p.s === 'bstep' || p.s === 'hs' || p.s === 'bs' || p.s === 'gb' || p.s === 'dn') {
        if (p._noDec) { p._noDec = 0; return; }
        p.t--;
      }
    }

    function isInv(o, isProj) {
      if (o.s === 'dn' || o.thWin > 0 || o.s === 'thAtk' || o.s === 'thDef') return 1;
      if (o.s === 'bstep' && o.fr <= TUNE.backstepInv) return 1;
      if (o.s === 'atk' && o.m.inv && o.fr <= o.m.inv) return 1;
      if (isProj && o.s === 'atk' && o.m.projInv && o.fr <= o.m.projInv) return 1;
      if (!isProj && o.s === 'atk' && o.m.aaInv && o.fr <= o.m.aaInv && (o.y < 0 || o.s === 'air')) return 1;
      return 0;
    }

    // ★【調整】パニッシュ：相手が技の「後隙」（持続が終わった後）の間に当てると成立。ダメージ ×TUNE.counterDmgMul。
    //   通常攻撃(hit)・投げ(tryHit/executeThrowAnim)の両方でこの判定を使う。
    function triggerPunishDopamine(p, o, isThrow) {
      pnT = Math.max(pnT, 85);
      HS = Math.max(HS, isThrow ? 16 : 18);
      SHK = Math.max(SHK, isThrow ? 14 : 15);
      const ey = (o.y < 0 ? G + o.y : G) - 48;
      addSpark(o.x, ey, '#ffd43b');
      for (let k = 0; k < 22; k++) {
        const ang = (Math.PI * 2 * k) / 22;
        const spd = 3.8 + (k % 4) * 1.8;
        const col = k % 3 === 0 ? '#ffffff' : k % 3 === 1 ? '#ffd43b' : '#ff6b35';
        sparks.push({ x: o.x, y: ey, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, t: 24 + (k % 3) * 4, c: col, sz: k % 2 === 0 ? 5.2 : 3.6 });
      }
      if (isThrow) se('heavy');
      else se('gb');
    }

    function isPunishable(o) {
      const endAct = o.m ? (o.m.hit2 ? (o.m.hit2.s + o.m.hit2.a) : (o.m.s + (o.m.a || 0))) : 0;
      return (o.s === 'atk' && o.fr >= endAct) || (!NET.active && !LOCAL_VS.active && o === E && TRN.counter === 1);
    }

    function tryHit(p, o, m, hitIdx = 0) {
      if (isInv(o, 0) && !(m.revWave && o.s === 'atk' && o.m && o.m.inv)) return;
      if (!m.th && o.s === 'atk' && o.m.strikeInv && o.fr <= o.m.strikeInv) return;
      if (o.s === 'atk' && o.m.aaInv && o.fr <= o.m.aaInv && (p.y < 0 || p.s === 'air')) return;

      const hBoxes = getHitboxes(p, m);
      let dBoxes = getHurtboxes(o);
      // 部位別の対空無敵：空中の相手の攻撃に対し、指定部位(頭・腕)のやられ判定を無効にする（HB.aaPartInvParts）
      if (o.s === 'atk' && o.m.aaPartInv && o.fr <= o.m.aaPartInv && (p.y < 0 || p.s === 'air')) {
        dBoxes = dBoxes.filter(db => !HB.aaPartInvParts.includes(db.part));
      }

      if (m.th) {
        const isUnblockableSuper = (m.thType === 'shun' || m.thType === 'tempest');
        const isSuperThrow = (m.k === 'SUP' || isUnblockableSuper);
        const inComboState = (o.s === 'hs' || o.s === 'spin');
        if ((!isSuperThrow && (o.y < 0 || inComboState)) || o.s === 'js' || o.s === 'air' || o.s === 'dn' || o.s === 'bs') return;   // 超必殺投げはコンボ中(hs/spin)も掴めるがガード硬直中(bs)は掴めない
        const hitThrow = hBoxes.some(hb => dBoxes.some(db => rectsOverlap(hb, db)));
        if (!hitThrow) return;
        // 通常投げと相手のコマ投げが同フレームでかち合った場合はコマ投げを優先（1P/2Pの処理順による有利不利を防止）
        if (!m.cmd && o.s === 'atk' && o.m && o.m.th && o.m.cmd && o.fr >= o.m.s && o.fr < o.m.s + o.m.a) {
          const oBoxes = getHitboxes(o, o.m), pBoxes = getHurtboxes(p);
          if (oBoxes.some(hb => pBoxes.some(db => rectsOverlap(hb, db)))) return;
        }
        p.hit = 1;
        const wasComboThrow = inComboState;
        if (wasComboThrow) { o.y = 0; o.vy = 0; o.vx = 0; }
        o.pun = wasComboThrow ? false : isPunishable(o);   // 投げが入った瞬間に、相手が後隙ならパニッシュ確定（コンボ中は引き継がない）
        if (!wasComboThrow) o.cd = 0;
        if (o.pun) triggerPunishDopamine(p, o, true);
        if (m.cmd || o.pun || wasComboThrow) {
          if (o.pun && !m.cmd) pop(o, 'パニッシュ投げ！(抜け不可)');
          // コマ投げ・パニッシュ投げ成立時のドパみ演出（ヒットストップ＋画面揺れ＋集中スパーク）
          HS = Math.max(HS, m.cmd ? 14 : 12);
          SHK = Math.max(SHK, m.cmd ? 12 : 10);
          for (let k = 0; k < 14; k++) {
            const ang = (Math.PI * 2 * k) / 14;
            const spd = 3.2 + (k % 3) * 1.4;
            sparks.push({ x: o.x, y: G + o.y - 38, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, t: 18, c: m.cmd ? '#ff5ef7' : '#ffe250', sz: 3.5 });
          }
          executeThrowAnim(p, o, wasComboThrow ? Object.assign({}, m, { _inCombo: 1 }) : m, p.f);
        } else {
          o.s = 'i'; o.m = null; o.fr = 0; o.hit = 0; o.t = 0; o.cr = 0; o.vx = 0; o.vy = 0; o.y = 0; o.pulledT = 0; o.pullAnimT = 0;
          o.thWin = TUNE.throwWindow;
          o.thBy = p; o.thM = m; o.thDir = p.f;
          o.x = p.x + p.f * TUNE.throwPull;
          se('grab');
        }
        return;
      }

      let overlapped = null;
      for (const hb of hBoxes) {
        for (const db of dBoxes) {
          if (rectsOverlap(hb, db)) { overlapped = { hb, db }; break }
        }
        if (overlapped) break;
      }
      if (!overlapped) return;

      if (m.rev) {
        p.hit = 1;
        o.s = 'bs'; o.t = 18; o._noDec = 1;
        // 空中で食らっても宙に浮いたままにせず、地面に戻す（きりもみ中・ジャンプ中なども同様）
        o.y = 0; o.vy = 0; o.vx = 0; o.cr = 0; o.airUsed = 0; o.airFbUsed = 0; o.spinHits = 0; o.spinStun = 0;
        pushApart(p, o, SEP.revSelf, SEP.revFoe);
        se('tech');
        return;
      }

      if (o.y < 0 && m.h === 'l') return;
      p.hit |= (1 << hitIdx);
      const atkInp = (p === P) ? I : CI;
      if (atkInp.buf.length) atkInp.buf = atkInp.buf.filter(v => v.b !== 'P' && v.b !== 'K');
      addSpark((overlapped.hb.x1 + overlapped.hb.x2) * .5, (overlapped.hb.y1 + overlapped.hb.y2) * .5, '#ffe250');
      // 多段技（剛烈双拳・双旋廻し蹴りなど）も同一の技ID(p.mid)として扱い、技数ベースのコンボ補正を維持する
      hit(p, o, m, m.t - p.fr);
    }

    function hit(p, o, m, rem, fbSpec, hitDir) {
      const dir = hitDir || (p.x < o.x ? 1 : -1);
      const holdGuard = dir > 0 ? o.inR : o.inL;
      const canGuard = holdGuard && (o.s === 'i' || o.s === 'bs') && o.y >= 0;
      const heightOk = m.h === 'h' || (m.h === 'm' && !o.cr) || (m.h === 'l' && o.cr);
      if (!NET.active && !LOCAL_VS.active && o === E) TRN.guardHitCnt++;

      if (canGuard && heightOk) {
        if (sparks.length && sparks[sparks.length - 1].col === '#ffe250') sparks[sparks.length - 1].col = '#5ce1e6';
        if (m.gb) {
          o.s = 'gb'; o.t = Math.min(m.gb, 28); o._noDec = 1; o.x += dir * TUNE.gbPush;
          const drained = Math.min(o.g, 1);
          o.g = Math.max(0, o.g - 1);
          pop(o, drained > 0 ? 'GUARD BREAK! ゲージ-1' : 'GUARD BREAK!');
          se('gb'); HS = TUNE.gbHitstop; SHK = TUNE.gbShake;
          speakVoice(o, 'hurtHeavy', { force: true });
          onTutEvent('gb', { p, o, fromCancel: !!p.gbFromCancel });
          return;
        }
        if (fbSpec && fbSpec.gDrain) {
          o.g = Math.max(0, o.g - fbSpec.gDrain);
          pop(o, 'ゲージ減少！');
        }
        const rawChip = (fbSpec && fbSpec.chip) || m.chip || 0;
        const chip = rawChip > 0 ? Math.round(rawChip * getAtkDmgMul(p) * getDefDmgMul(o)) : 0;
        if (chip > 0) {
          o.rhp = o.hp;
          o.hp -= chip;
          if (o.hp <= 0 && (NET.active || LOCAL_VS.active)) {
            o.hp = 0;
            pop(o, '削りK.O.!');
            startDown(o, TUNE.kdDefaultFrames, dir * TUNE.kdPush, TUNE.kdLaunchGround);
            HS = Math.max(HS, TUNE.hitstopHeavy);
            SHK = Math.max(SHK, TUNE.shakeHeavy);
            se('heavy');
            onTutEvent('guard', { p, o, m });
            return;
          }
        }
        if (o.s !== 'gb') { o.s = 'bs'; o.t = Math.max(2, rem + m.g); o._noDec = 1; }
        if (m.crossupGuard && Math.abs(o.x - p.x) < 120) {
          // 近距離でシャドウスライドをガードさせた場合：瞬間移動(ワープ)はせず、そのまま滑って相手の体を通り抜ける。
          // （通り抜けは「押し合い無効」(pCross/eCross)で実現。向きも技の最中は反転させない。技の後は自動で相手を向く）
        } else if (m.guardPull) {
          const curDist = Math.abs(o.x - p.x);
          const nextDist = Math.max(CW + 6, curDist - m.guardPull);
          const goalX = Math.max(20, Math.min(W - 20, p.x + dir * nextDist));
          o.pulledFromX = o.x; o.pulledToX = goalX; o.pulledMax = 8; o.pulledT = 8;
          p.pullAnimMax = 10; p.pullAnimT = 10;
        } else {
          o.x += dir * (m.lightPush ? 5 : TUNE.blockPushDef);
          if (p.s === 'atk' && !m.noPush && !m.lightPush && !m.air) p.x -= p.f * TUNE.blockPushAtk;
        }
        const heavyBlock = (m.d || 0) >= TUNE.heavyDmg || !!m.kd || !!(fbSpec && fbSpec.beam);
        HS = Math.max(HS, heavyBlock ? TUNE.blockstopHeavy : TUNE.blockstopLight);
        se('blk');
        onTutEvent('guard', { p, o, m });
        return;
      }

      const isCmdHit = fbSpec ? !!m.cmdBonus : !!p.cmdBonus;
      const cmdMul = isCmdHit ? TUNE.cmdDmgMul : 1;

      // ★当て身判定（打撃・飛び道具のみ成立。通常投げ・コマ投げ・ガードブレイクは貫通）
      const isParryActive = o.s === 'atk' && o.m && o.m.parry && o.fr >= o.m.parryStart && o.fr <= o.m.parryEnd;
      if (isParryActive && !m.gb && !m.th) {
        const nxt = getMoveTable(o)[o.m.parryTo];
        if (nxt) {
          o.f = p.x >= o.x ? 1 : -1;
          o.y = 0; o.vy = 0; o.vx = 0; o.cr = 0;
          go(o, nxt);
          o.exGlow = 24;
          cutT = 14; cutTxt = ''; cutCol = '#38d9a9'; cutSide = (o === P ? 1 : 2);
          pop(o, nxt.k === 'XDP' ? 'EX COUNTER!!' : 'COUNTER!!');
          se('parry');
          speakVoice(o, 'parry', { force: true });
          addSpark(o.x + o.f * 18, G - 50, '#38d9a9');
          addSpark(o.x + o.f * 18, G - 50, '#ffe250');
          SHK = Math.max(SHK, 10);
          return;
        }
      }

      // ★スーパーアーマー判定（通常攻撃はGB発動3F〜発生直前まで2発耐える。
      //   相手のGBに対しては自分のGBのアーマーで発動直後(0F)から耐えてそのまま反撃＝GB返しが可能。超必殺・投げはアーマー貫通）
      const isGbCounter = !!(m.gb && o.s === 'atk' && o.m && o.m.gb);
      const armorMinFr = isGbCounter ? 0 : ((o.m && o.m.armorStart) || TUNE.gbArmorStart);
      const armorEndFr = o.m ? (o.m.armorEnd || o.m.s) : 0;
      const upperOk = !(o.m && o.m.upperArmor) || m.h !== 'l'; // 上半身アーマーは下段以外に有効
      const hasArmor = o.s === 'atk' && o.m && o.armLeft > 0 && o.fr >= armorMinFr && o.fr < armorEndFr && upperOk;
      if (hasArmor && (!m.gb || isGbCounter) && m.k !== 'SUP' && !(fbSpec && fbSpec.beam)) {
        const dmArm = Math.round(m.d * cmdMul * getAtkDmgMul(p) * getDefDmgMul(o));
        o.armLeft--;
        o.armFlash = isGbCounter ? 14 : 10;
        if (isGbCounter && o.fr < 4) o.fr = 4; // ギリギリ反応のGB返しでも相手の後隙に確実に反撃が届くよう補正
        o.rhp = o.hp;
        o.hp -= dmArm;
        o.g = Math.min(4, o.g + dmArm / TUNE.gaugePerDamage);
        if (!NET.active && !LOCAL_VS.active && o === E) {
          TRN.lastDmg = dmArm;
          TRN.lastScale = 100;
        }
        pop(o, isGbCounter ? 'GB返しアーマー！' : (o.m.upperArmor ? '上半身アーマー！' : 'ARMOR!'));
        se('arm');
        if (isGbCounter) onTutEvent('gb_counter', { p, o });
        HS = Math.max(HS, isGbCounter ? 10 : 5);
        SHK = Math.max(SHK, isGbCounter ? 6 : 3);
        return;
      }

      const wasAir = o.y < 0;
      const inCombo = o.s === 'hs' || o.s === 'spin';   // きりもみ中の追撃も「コンボ継続」として数える
      if (!inCombo) {
        o.pun = isPunishable(o);
        o.cd = 0;
        // コンボ途切れ後に次のダメージを受けた瞬間、前の赤ゲージ残像を即消去して確定コンボダメージを明確化
        o.rhp = o.hp;
      }
      // コンボ補正はヒット数ではなく「技数」ごとに減少（多段技・2連弾・往復弾・設置弾は同一技IDで1技扱い）
      const sid = m.sid || p.mid;
      if (!inCombo) {
        o.cmb = 1;
        o.cmbSids = [sid];
      } else {
        if (!o.cmbSids) o.cmbSids = [];
        if (!o.cmbSids.includes(sid)) {
          o.cmb++;
          o.cmbSids.push(sid);
        }
      }
      o.lsid = sid;
      const n = o.cmb - 1;
      const COMBO_LAST = TUNE.comboScale.length - 1;   // 配列の最後の段で強制ダウン
      const inEvo = (p.cid === NEO_CID && p.evoT > 0);
      let scale = TUNE.comboScale[Math.min(n, COMBO_LAST)];
      if ((m.k === 'SUP' || (fbSpec && fbSpec.beam)) && scale < TUNE.superMinScale) scale = TUNE.superMinScale;
      if (inEvo && scale < NEO_EVO_MIN_SCALE) scale = NEO_EVO_MIN_SCALE;
      const dm = Math.round(m.d * scale * getAtkDmgMul(p) * (o.pun ? TUNE.counterDmgMul : 1) * cmdMul * getDefDmgMul(o));
      o.cd += dm; o.dn = o.cmb; o.cs = 90;
      if (o.pun && n === 0) triggerPunishDopamine(p, o, false);

      if (!NET.active && !LOCAL_VS.active && o === E) {
        TRN.lastDmg = dm;
        TRN.lastScale = Math.round(scale * 100);
        if (o.cd > TRN.maxComboDmg) TRN.maxComboDmg = o.cd;
      }

      o.hp -= dm;
      o.justWoke = 0;
      o.g = Math.min(4, o.g + dm / TUNE.gaugePerDamage);
      onTutEvent('hit', { p, o, m, dm, wasAir, pun: o.pun, cmb: o.cmb, fbSpec });
      o.airUsed = 0;
      o.airFbUsed = 0;
      const heavyHit = dm >= TUNE.heavyDmg || m.kd;
      se(heavyHit ? 'heavy' : 'hit'); HS = Math.max(HS, heavyHit ? TUNE.hitstopHeavy : TUNE.hitstopLight); if (heavyHit) SHK = TUNE.shakeHeavy;
      if (o.hp > 0) speakVoice(o, (heavyHit || o.pun) ? 'hurtHeavy' : 'hurt');

      if (m.superLock && !fbSpec) {
        // ★打撃ロック超必殺（ロベル：ファイナル・ブレイカー ／ メリル：ラスト・ジャッジメント）
        // 初段で即K.O.して3秒演出がスキップされないようHPを最低1残し、フィニッシュの爆発／断罪で残り全ダメージを叩き込む！
        const rawPre = Math.round(dm * 0.25);
        const preDmg = Math.min(rawPre, Math.max(0, (o.hp + dm) - 1));
        o.hp = (o.hp + dm) - preDmg;
        o.cd = (o.cd - dm) + preDmg;
        const lockType = typeof m.superLock === 'string' ? m.superLock : 'breaker';
        executeThrowAnim(p, o, Object.assign({}, m, { thType: lockType, _lockDmg: dm, _lockPreDmg: preDmg }), dir);
        return;
      }
      if (m.wallBounceAa && o.hp > 0 && !fbSpec) {
        executeThrowAnim(p, o, Object.assign({}, m, { thType: 'wallAa' }), dir);
        return;
      }


      const forceSpin = !!m.spinLaunch;
      const hitComboLimit = !inEvo && n >= COMBO_LAST;
      if ((wasAir || forceSpin) && !hitComboLimit && (o.s !== 'spin' || o.spinHits < (o.pun ? TUNE.spinPunishMaxJuggle : TUNE.spinMaxJuggle))) {
        // ★空中ヒット／旋風脚(spinLaunch)：きりもみ回転で打ち上げて追撃可能にする
        const again = o.s === 'spin';                 // すでにきりもみ中＝追撃ヒット
        o.spinHits = again ? o.spinHits + 1 : 0;
        const bigPunish = o.pun && !again && !forceSpin;  // 空中パニッシュ（初段）は大きく吹き飛ばす
        let vx, vy;
        if (forceSpin) {
          vx = dir * (m.spinVx !== undefined ? m.spinVx : 0.85);
          vy = m.spinVy !== undefined ? m.spinVy : -6.8;
          if (o.y >= 0) o.y = -2;
        } else if (bigPunish) { vx = dir * TUNE.spinPunishVx; vy = TUNE.spinPunishVy }
        else if (again) {
          let k = 1; for (let h = 1; h < o.spinHits; h++) k *= TUNE.spinJuggleDecay;   // 追撃を重ねるほど再打ち上げが弱まる
          vx = dir * (m.pushFar ? TUNE.spinPushVxFar : TUNE.spinPushVx); vy = (o.pun ? TUNE.spinPunishJuggleVy : TUNE.spinJuggleVy) * k;
        } else { vx = dir * (m.pushFar ? TUNE.spinPushVxFar : TUNE.spinPushVx); vy = TUNE.spinLaunchVy }
        o.s = 'spin'; o.fr = 0; o.t = 0; o.vx = vx; o.vy = vy;
        // 旋風脚・空中パニッシュ等で付いた着地ダウン(spinKd)は、しゃがみP等の通常技追撃で上書き消去しない
        const nextKd = (o.pun || forceSpin) ? (m.kd || TUNE.kdDefaultFrames) : (m.kd || 0);
        o.spinKd = again ? Math.max(o.spinKd || 0, nextKd) : nextKd;
        o.spinStun = (o.pun || forceSpin || o.spinKd > 0) ? 0 : Math.max(2, rem + m.v);
        o.wakeupBuf = null;
        if (bigPunish) { HS = Math.max(HS, TUNE.spinPunishHitstop); SHK = Math.max(SHK, TUNE.spinPunishShake); pop(o, 'AIR PUNISH!') }
      } else if (m.kd || hitComboLimit || wasAir) {
        const pushSpd = dir * (m.pushFar ? TUNE.kdPushFar : TUNE.kdPush);
        const launchVy = wasAir ? TUNE.kdLaunchAir : TUNE.kdLaunchGround;
        startDown(o, m.kd || TUNE.kdDefaultFrames, pushSpd, launchVy);
      } else {
        o.y = 0; o.vy = 0; o.vx = 0;
        o.s = 'hs'; o.t = Math.max(2, rem + m.v + (o.pun && n === 0 ? TUNE.counterStunBonus : 0)); o._noDec = 1;
        if (m.pullTo) {
          const curDist = Math.abs(o.x - p.x);
          if (curDist > m.pullTo) {
            const goalX = Math.max(20, Math.min(W - 20, p.x + dir * m.pullTo));
            o.pulledFromX = o.x; o.pulledToX = goalX; o.pulledMax = 11; o.pulledT = 11;
          }
          p.pullAnimMax = 13; p.pullAnimT = 13;
          pop(p, '引き寄せ！');
          addSpark(o.x, G - 48, '#38d9a9');
        } else {
          const basePush = m.lightPush ? 4 : (m.pushFar ? TUNE.hitPushFar : TUNE.hitPush);
          const pushAmt = inEvo ? basePush * 1.8 : basePush;
          o.x += dir * pushAmt;
          if (inEvo) p.x -= dir * pushAmt * 0.5;
        }
      }
    }

    function isThreatIncoming(c, p) {
      const d = Math.abs(p.x - c.x);
      const atkNear = (p.s === 'atk' || p.s === 'ch') && d < 210;
      const fbNear = fbs.some(b => b.o === p && !b.dead && Math.abs(b.x - c.x) < 190);
      return atkNear || fbNear;
    }

    function applyDummyGuard(c, p, i) {
      const bk = c.f > 0 ? 'l' : 'r';
      i[bk] = 1;
      const isOverheadAtk = p.s === 'atk' && p.m && p.m.h === 'm';
      const isAirApproach = p.y < 0 || p.s === 'air' || p.s === 'js';
      const isOverheadFb = fbs.some(b => b.o === p && !b.dead && FBS[b.kind] && FBS[b.kind].h === 'm' && Math.abs(b.x - c.x) < 160);
      i.d = (isOverheadAtk || isAirApproach || isOverheadFb) ? 0 : 1;
    }

    function trainingDummyAI(c, p, i) {
      i.l = i.r = i.u = i.d = 0; i.pr = {}; i.h = {};

      if (c.thWin > 0) {
        if (TRN.tech === 1 || (TRN.tech === 2 && Math.random() < .5)) {
          i.pr.T = 1;
          return;
        }
      }

      const spinLandingNow = (c.s === 'spin' && (c.y + c.vy + TUNE.spinGravity) >= 0 && c.spinStun > 0 && !c.spinKd && (c.spinStun - (c.fr + 1)) <= 0);
      const willRecoverNow = (['hs', 'bs', 'gb', 'dn'].includes(c.s) && c.t <= 0) || spinLandingNow;
      const justRecovered = willRecoverNow || (['hs', 'bs', 'gb', 'dn', 'spin'].includes(TRN.prevES) && c.s === 'i');
      if (TRN.rev > 0) {
        const fw = c.f > 0 ? 'r' : 'l', bk = c.f > 0 ? 'l' : 'r';
        if (TRN.rev === 3 && ((c.s === 'dn' && c.t <= 2) || c.s === 'bs' || spinLandingNow || (c.s === 'hs' && c.fromSpin && c.t <= 0) || (c.s === 'i' && c.justWoke > 0))) {
          i[bk] = 1; i.pr.SYS = 1; return;
        }
        if (justRecovered) {
          if (TRN.rev === 1) { i.d = 1; i.pr.P = 1; return }
          if (TRN.rev === 2) {
            const dM = getMoveTable(c);
            if (dM.XB && dM.XB.inv) { i[bk] = 1; i.pr.X = 1; return }
            if (dM.XD && (dM.XD.parry || dM.XD.inv)) { i.d = 1; i.pr.X = 1; return }
            if (dM.XF && dM.XF.inv) { i[fw] = 1; i.pr.X = 1; return }
            if (c.cid === 2 || c.cid === 5) { i[bk] = 1; i.pr.X = 1; return }
            if (c.cid === 4) { i.d = 1; i.pr.X = 1; return }
            i[fw] = 1; i.pr.X = 1; return;
          }
          if (TRN.rev === 4) { i.pr.T = 1; return }
          if (TRN.rev === 5) { i.u = 1; i[bk] = 1; return }
        }
      }

      const threat = isThreatIncoming(c, p);
      if (c.s === 'i' && !threat) {
        TRN.guardHitCnt = 0;
        TRN.randBlk = (Math.random() < .5) ? 1 : 0;
      }
      if (TRN.guard > 0) {
        let shouldGuard = false;
        if (TRN.guard === 1) shouldGuard = true;
        else if (TRN.guard === 2) shouldGuard = (TRN.guardHitCnt === 0);
        else if (TRN.guard === 3) shouldGuard = (TRN.guardHitCnt >= 1);
        else if (TRN.guard === 4) shouldGuard = (TRN.randBlk === 1);

        if (shouldGuard) {
          applyDummyGuard(c, p, i);
          return;
        }
      }

      const dm = TRN.dummy;
      if (dm === 0) return;
      if (dm === 1) { i.d = 1; return }
      if (dm === 2) { if (c.s === 'i') i.u = 1; return }
      if (dm === 3 || dm === 4) {
        const level = (dm === 3 ? 2 : 6);
        cpuLogic(c, p, i, level);
      }
    }

    const CPU_PROFILES = {
      1: { tMin: 46, tRng: 22, guard: .08, aa: .00, fb: .06, pun: .05, cmb: .05, gbc: .00, tech: .00, rev: .00, oki: .05, cgb: .00, parry: .00 },
      2: { tMin: 34, tRng: 18, guard: .20, aa: .10, fb: .18, pun: .16, cmb: .18, gbc: .00, tech: .05, rev: .05, oki: .18, cgb: .00, parry: .00 },
      3: { tMin: 24, tRng: 15, guard: .36, aa: .25, fb: .36, pun: .32, cmb: .35, gbc: .05, tech: .14, rev: .12, oki: .36, cgb: .08, parry: .06 },
      4: { tMin: 16, tRng: 12, guard: .52, aa: .44, fb: .56, pun: .52, cmb: .56, gbc: .20, tech: .26, rev: .22, oki: .56, cgb: .16, parry: .16 },
      5: { tMin: 11, tRng: 10, guard: .66, aa: .64, fb: .74, pun: .70, cmb: .74, gbc: .40, tech: .40, rev: .32, oki: .72, cgb: .24, parry: .28 },
      6: { tMin: 7,  tRng: 8,  guard: .78, aa: .80, fb: .88, pun: .84, cmb: .86, gbc: .64, tech: .54, rev: .42, oki: .86, cgb: .32, parry: .44 },
      7: { tMin: 4,  tRng: 5,  guard: .87, aa: .92, fb: .96, pun: .94, cmb: .94, gbc: .82, tech: .68, rev: .52, oki: .94, cgb: .38, parry: .60 },
      8: { tMin: 2,  tRng: 3,  guard: .94, aa: .98, fb: 1.0, pun: .99, cmb: .99, gbc: .95, tech: .82, rev: .62, oki: .98, cgb: .44, parry: .74 }
    };

    function applySmartGuard(c, p, i) {
      const bk = c.f > 0 ? 'l' : 'r';
      const nearFb = fbs.find(b => b.o === p && !b.dead && b.wait <= 0 && Math.abs(b.x - c.x) < 185);
      if (nearFb) {
        const fbDirKey = nearFb.dir > 0 ? 'r' : 'l';
        i[fbDirKey] = 1;
        const spec = FBS[nearFb.kind];
        i.d = (spec && spec.h === 'm') ? 0 : 1;
        return;
      }
      i[bk] = 1;
      const isOverheadAtk = p.s === 'atk' && p.m && p.m.h === 'm';
      const isAirApproach = p.y < 0 || p.s === 'air' || p.s === 'js';
      i.d = (isOverheadAtk || isAirApproach) ? 0 : 1;
    }

    function cpuEmitMove(c, i, code, fw, bk) {
      if (!code || code === 'x') return false;
      const M = getMoveTable(c);
      if (code === 'w') { i[fw] = 1; return true; }
      if (code === 'b') { i[bk] = 1; return true; }
      if (code === 'c') { i[bk] = 1; i.d = 1; return true; }
      if (code === 'JMPF') { i.u = 1; i[fw] = 1; return true; }
      if (code === 'JMPB') { i.u = 1; i[bk] = 1; return true; }
      if (code === 'JMPN') { i.u = 1; return true; }
      if (code === 'BSTEP') { ai.bstepSeq = 3; i[bk] = 1; return true; }
      if (code === 'REV') {
        if (c.g < 1) return false;
        i[bk] = 1; i.pr.SYS = 1; return true;
      }
      if (code === 'GB') {
        if (c.g < .25) return false;
        i[fw] = 1; i.pr.SYS = 1; return true;
      }
      if (code === 'SUP') {
        if (!canSuper(c)) return false;
        i.pr.SUP = 1; return true;
      }
      if (code === 'T') { i.pr.T = 1; return true; }
      if (code.startsWith('CH_')) {
        const base = code.slice(3);
        const m = M[base];
        if (!m || !getChargeTargetKey(c, base) || (isZonerFbMove(c, m) && hasActiveZonerFb(c))) return false;
        if (fighterUsesBoomStock(c) && m.stockAdd && c.stock <= 0) return false;
        ai.chargeGoal = 32;
        const r = base[0], bKey = base[1];
        if (r === 'F') i[fw] = 1; else if (r === 'B') i[bk] = 1; else if (r === 'D') i.d = 1;
        i.pr[bKey] = 1; i.h[bKey] = 1;
        return true;
      }
      if (code === 'JDK') { i.d = 1; i.pr.K = 1; return true; }
      if (code === 'AS') { if (!M.AS || hasActiveZonerFb(c)) return false; i.pr.S = 1; return true; }
      if (code === 'XAS') { if (!M.XAS || c.g < 1) return false; i.pr.X = 1; return true; }
      if (code[0] === 'X') {
        if (c.g < 1 || !M[code]) return false;
        if (lacksStock(c, M[code]) || (isZonerFbMove(c, M[code]) && hasActiveZonerFb(c))) return false;
        const r = code[1];
        if (r === 'F') i[fw] = 1; else if (r === 'B') i[bk] = 1; else if (r === 'D') i.d = 1;
        i.pr.X = 1;
        return true;
      }
      const m = M[code];
      if (!m) return false;
      if (lacksStock(c, m) && !(fighterUsesBoomStock(c) && code === 'FS' && M.NS && M.NS.stockAdd)) return false;
      if (isZonerFbMove(c, m) && hasActiveZonerFb(c)) return false;
      const r = code[0], btn = code[1];
      if (r === 'F') i[fw] = 1; else if (r === 'B') i[bk] = 1; else if (r === 'D') i.d = 1;
      i.pr[btn] = 1;
      return true;
    }

    function cpuPickCancelOnHit(c, p, d, lv) {
      const M = getMoveTable(c);
      if (c.cid === NEO_CID) {
        if (canSuper(c) && c.evoT <= 0) return 'SUP';
        const exCands = ['XF', 'XB', 'XN'].filter(k => M[k] && !M[k].heal && !M[k].stockAdd && !M[k].parry && !M[k].th);
        if (c.g >= 1 && exCands.length && Math.random() < .58) return exCands[Math.random() * exCands.length | 0];
        const spCands = ['BS', 'FS', 'NS', 'DS'].filter(k => M[k] && !M[k].heal && !M[k].stockAdd && !M[k].parry && !M[k].th && !M[k].toggleDash);
        if (spCands.length) return spCands[Math.random() * spCands.length | 0];
        return 'DP';
      }
      // リーサルや高ゲージ時は超必殺キャンセル
      if (canSuper(c) && d < 185 && (p.hp <= 4200 || Math.random() < (lv >= 7 ? .55 : .32))) {
        if (c.cid === 2 || c.cid === 0 || d < 135) return 'SUP';
      }
      if (c.cid === 0) {
        if (c.g >= 1 && d < 145 && Math.random() < .55) return d < 100 ? 'XB' : 'XN';
        return d < 95 ? 'BS' : (!hasActiveZonerFb(c) ? 'NS' : 'FS');
      }
      if (c.cid === 1) {
        if (c.g >= 1 && Math.random() < .6) return d < 105 ? 'XF' : 'XN';
        return d < 92 ? 'FS' : 'NS';
      }
      if (c.cid === 2) {
        if (c.stock > 0 && c.g >= 1 && Math.random() < .5) return 'XF';
        if (c.stock > 0 && Math.random() < .65) return 'FS';
        return c.g >= 1 && Math.random() < .45 ? 'XB' : 'BS';
      }
      if (c.cid === 3) {
        if (c.g >= 1 && Math.random() < .6) return d < 100 ? 'XB' : 'XF';
        return d < 108 ? 'BS' : (!hasActiveZonerFb(c) ? 'NS' : 'FS');
      }
      if (c.cid === 5) {
        if (c.g >= 1 && Math.random() < .6) return d < 115 ? 'XF' : 'XN';
        return d < 95 ? 'BS' : 'NS';
      }
      // 疾風(4)
      if (c.g >= 1 && Math.random() < .6) return d < 120 ? 'XB' : 'XF';
      return d < 115 ? 'BS' : 'FS';
    }

    function cpuPickPunish(c, p, d, remF, lv) {
      const isGb = p.s === 'gb';
      if (c.cid === NEO_CID) {
        const M = getMoveTable(c);
        if (canSuper(c) && c.evoT <= 0) return 'SUP';
        if (d < 92) {
          if (M.DS && M.DS.th && remF >= 8 && Math.random() < .45) return c.g >= 1 && M.XD ? 'XD' : 'DS';
          return remF >= 14 ? 'NP' : (remF >= 8 ? 'BP' : 'DP');
        }
        if (d < 165) {
          if (c.g >= 1 && M.XB && !M.XB.parry && remF >= (M.XB.s || 10)) return 'XB';
          if (c.g >= 1 && M.XF && !M.XF.parry && remF >= (M.XF.s || 10)) return 'XF';
          return remF >= 12 ? 'FK' : 'NK';
        }
        return (c.g >= 1 && M.XN && !M.XN.stockAdd) ? 'XN' : 'NS';
      }
      if (isGb && c.cid === 1 && d < 125 && lv >= 5 && Math.random() < .45) return 'CH_NP';
      if (canSuper(c) && (p.hp <= 4200 || isGb || Math.random() < .45)) {
        if (c.cid === 0 || (c.cid === 2 && d < 260) || d < 145) return 'SUP';
      }
      if (c.cid === 0) {
        if (d < 85) return remF >= 14 ? 'NP' : (remF >= 9 ? 'BP' : 'DP');
        if (d < 145) return (c.g >= 1 && remF >= 9) ? 'XB' : (remF >= 13 ? 'BS' : 'NK');
        if (c.g >= 1) return 'XN';
        return !hasActiveZonerFb(c) ? 'NS' : 'FK';
      }
      if (c.cid === 1) {
        if (d < 92) return (remF >= 8 && Math.random() < .45) ? (c.g >= 1 ? 'XD' : 'DS') : (remF >= 7 ? 'BP' : 'DP');
        if (d < 155) return c.g >= 1 ? 'XN' : 'FK';
        return c.g >= 1 ? 'XB' : 'BS';
      }
      if (c.cid === 2) {
        if (d < 95) return (remF >= 8 && Math.random() < .45) ? 'DS' : (remF >= 8 ? 'BP' : 'DP');
        if (d < 155) return (c.g >= 1 && remF >= 6) ? 'XB' : 'NK';
        return c.stock > 0 ? 'FS' : 'NS';
      }
      if (c.cid === 3) {
        if (d < 95) return remF >= 15 ? 'BP' : (remF >= 7 ? 'NP' : 'DP');
        if (d < 155) return (c.g >= 1 && remF >= 8) ? 'XB' : (remF >= 8 ? 'FK' : 'NK');
        return c.g >= 1 ? 'XN' : 'BS';
      }
      if (c.cid === 5) {
        if (d < 90) return remF >= 16 ? 'NS' : (remF >= 6 ? 'NP' : 'DP');
        if (d < 165) return (c.g >= 1 && remF >= 11) ? 'XN' : (remF >= 14 ? 'NK' : 'BK');
        return (c.hp < c.maxHp - 900 && remF >= 28) ? 'DS' : 'FS';
      }
      // 疾風(4)
      if (d < 95) return remF >= 11 ? 'BS' : (remF >= 8 ? 'NP' : 'DP');
      if (d < 195) return (c.g >= 1 && remF >= 6) ? 'XF' : (remF >= 6 ? 'FS' : 'BS');
      return c.g >= 1 ? 'XN' : 'NS';
    }

    function cpuPickAntiAir(c, lv) {
      if (c.cid === NEO_CID) {
        const M = getMoveTable(c);
        if (M.FS && M.FS.up) return (c.g >= 1 && M.XF && lv >= 6 && Math.random() < .45) ? 'XF' : 'FS';
        if (M.BS && (M.BS.aaInv || M.BS.aaPartInv)) return (c.g >= 1 && M.XB && lv >= 6 && Math.random() < .45) ? 'XB' : 'BS';
        if (M.DS && M.DS.parry && Math.random() < .4) return (c.g >= 1 && M.XD && lv >= 6) ? 'XD' : 'DS';
        return 'BP';
      }
      if (c.cid === 0) return (c.g >= 1 && lv >= 6 && Math.random() < .45) ? 'XF' : 'FS';
      if (c.cid === 1) return (c.g >= 1 && lv >= 6 && Math.random() < .45) ? 'XF' : 'FS';
      if (c.cid === 2) return 'BP';
      if (c.cid === 3) return (c.g >= 1 && lv >= 6 && Math.random() < .4) ? 'XF' : (Math.random() < .62 ? 'FS' : 'BK');
      if (c.cid === 5) return (c.g >= 1 && lv >= 6 && Math.random() < .45) ? 'XB' : (Math.random() < .7 ? 'BS' : 'BP');
      // 疾風(4): アッパーエルボー / 当て身 / ダッシュ下くぐり
      const r = Math.random();
      if (r < .48) return 'BP';
      if (r < .78) return (c.g >= 1 && lv >= 6) ? 'XD' : 'DS';
      return 'NS';
    }

    function cpuLogic(c, p, i, level) {
      const lv = Math.max(1, Math.min(8, Math.round(level || 4)));
      const prof = CPU_PROFILES[lv] || CPU_PROFILES[4];
      const d = Math.abs(p.x - c.x);
      const fw = c.f > 0 ? 'r' : 'l', bk = c.f > 0 ? 'l' : 'r';
      const spinLandingNow = (c.s === 'spin' && (c.y + c.vy + TUNE.spinGravity) >= 0 && c.spinStun > 0 && !c.spinKd && (c.spinStun - (c.fr + 1)) <= 0);
      const willRecoverNow = (['hs', 'bs', 'gb', 'dn'].includes(c.s) && c.t <= 0) || (c.s === 'atk' && c.m && c.m.t !== undefined && c.fr >= c.m.t) || spinLandingNow;
      const isFree = (c.s === 'i') || willRecoverNow;

      // 0) 相手の弾連打カウント（時間経過で減衰）
      if (++ai.fbSpamDec >= 95) { ai.fbSpamDec = 0; if (ai.fbSpam > 0) ai.fbSpam--; }

      // 1) 投げ抜け判定（1回の掴みにつき1回だけ抽選）
      if (c.thWin > 0) {
        if (!ai.seenThrow) {
          ai.seenThrow = 1;
          ai.techAct = Math.random() < prof.tech ? 1 : 0;
        }
        if (ai.techAct) { i.pr.T = 1; return; }
        return;
      } else {
        ai.seenThrow = 0;
      }

      // 2) バクステ2連入力の継続
      if (ai.bstepSeq > 0) {
        ai.bstepSeq--;
        if (ai.bstepSeq === 1) { /* 1Fニュートラル */ }
        else { i[bk] = 1; }
        return;
      }

      // 3) タメ技ホールド制御（メガキャノン／ギガントインパクト／タメブーメラン／業炎波／マグネットフリッカー）
      if (c.s === 'ch') {
        const baseKey = (c.m && c.m.k) ? c.m.k : CHARS[c.cid].chKey;
        const holdKey = baseKey === 'NP' ? 'P' : 'S';
        const dangerClose = d < 105 && (p.s === 'atk' || p.y < -15);
        if (c.cf >= 30 || dangerClose || ai.chargeGoal <= 0) {
          ai.chargeGoal = 0;
          // 離して発射！
          return;
        }
        ai.chargeGoal--;
        i.h[holdKey] = 1;
        return;
      }

      // 4) 空中攻撃のタイミング制御（前飛びからのめくり・深当て・修羅の天墜脚／空裂波）
      if (c.s === 'air') {
        const M_air = getMoveTable(c);
        if (!c.airFbUsed && M_air.AS && lv >= 4 && d > 115 && d < 260 && c.y < -45 && c.vy > -2 && c.vy < 2.2 && Math.random() < .12) {
          cpuEmitMove(c, i, (c.g >= 1 && M_air.XAS && Math.random() < .35) ? 'XAS' : 'AS', fw, bk);
          return;
        }
        if (!c.airUsed) {
          if (M_air.JDK && lv >= 4 && c.y < -35 && c.vy > -1 && d > 65 && d < 140 && Math.random() < .18) {
            cpuEmitMove(c, i, 'JDK', fw, bk);
            return;
          }
          if (c.vy > 0.8 && c.y > -72 && d < 130) {
            cpuEmitMove(c, i, Math.random() < .7 ? 'JK' : 'JP', fw, bk);
            return;
          }
        }
        return;
      }

      // 5) 疾風ダッシュ＆肉弾EXダッシュスルー中の派生制御
      if (c.s === 'atk' && c.m && c.m.k === 'XB' && getMoveSrcCid(c, c.m) === 1 && c.fr >= 7 && c.fr <= 20) {
        if (d < 120 || c.fr >= 15) {
          i.pr[Math.random() < .52 ? 'P' : 'K'] = 1;
        }
        return;
      }
      if (c.s === 'atk' && c.m && c.m.toggleDash) {
        if (ai.dashBack) {
          if (c.fr >= 14 || d > 210) { ai.dashBack = 0; i.pr.S = 1; }
          else i[bk] = 1;
          return;
        }
        // 相手がジャンプしたら下をくぐり抜けてブレーキ→反撃！
        if (p.y < -18) {
          if (d < 45 && c.fr >= 6) { i.pr.S = 1; return; }
          i[fw] = 1; return;
        }
        // ダッシュ中に地上弾が迫ってきたら高跳躍ダイビングプレス(P)で弾を飛び越えて奇襲！
        const dashFb = fbs.find(b => b.o === p && !b.dead && b.wait <= 0 && !(FBS[b.kind] && FBS[b.kind].vy > 0) && (c.x - b.x) * b.dir > 0 && Math.abs(b.x - c.x) < 135);
        if (dashFb && c.fr >= 2) {
          i.pr[d < 210 ? 'P' : 'S'] = 1;
          ai.dashGoal = '';
          return;
        }
        if (d < 125 && c.fr >= 3) {
          if (!ai.dashGoal) {
            const r = Math.random();
            ai.dashGoal = r < .42 ? 'P' : r < .78 ? 'K' : 'S';
          }
          if (ai.dashGoal === 'S' && d < 78) { i.pr.S = 1; ai.dashGoal = ''; return; }
          if (ai.dashGoal === 'P' && d < 122) { i.pr.P = 1; ai.dashGoal = ''; return; }
          if (ai.dashGoal === 'K' && d < 100) { i.pr.K = 1; ai.dashGoal = ''; return; }
        }
        if (c.fr >= 26) { i.pr.S = 1; ai.dashGoal = ''; }
        else i[fw] = 1;
        return;
      } else {
        ai.dashGoal = ''; ai.dashBack = 0;
      }

      // 6) ヒット確認コンボ＆ガード時キャンセルGB（通常技・特殊技のヒット／ガード後）
      if (c.s === 'atk' && c.hit && c.m && !c.m.th && !c.m.air && c.fr >= c.m.s && c.fr <= c.m.s + 8) {
        if (ai.seenComboMid !== c.mid) {
          ai.seenComboMid = c.mid;
          const oppWasHit = (p.s === 'hs' || p.s === 'spin');
          const oppBlocked = (p.s === 'bs');
          if (oppWasHit && Math.random() < prof.cmb) {
            // 肉弾 2K -> 後ろP 連打キャンセル
            if (c.cid === 1 && c.m.k === 'DK' && d < 88) {
              cpuEmitMove(c, i, 'BP', fw, bk); return;
            }
            // 小技2P連打（初段のみ）
            if (c.m.rapid && c.m.k === 'DP' && d < 72 && p.cmb <= 1 && Math.random() < .42) {
              cpuEmitMove(c, i, 'DP', fw, bk); return;
            }
            if (c.m.c || c.m.exC) {
              const fin = cpuPickCancelOnHit(c, p, d, lv);
              if (cpuEmitMove(c, i, fin, fw, bk)) { ai.t = 8; return; }
            }
          } else if (oppBlocked) {
            // ガードされた時：P技からのキャンセルGBでガード破壊＋ゲージ奪取を狙う！
            if (EX_CANCEL_KEYS.has(c.m.k) && c.g >= .25 && d < 105 && Math.random() < prof.cgb) {
              if (cpuEmitMove(c, i, 'GB', fw, bk)) { ai.t = 12; return; }
            }
            // 有利フレームの必殺技で攻め継続
            if (c.m.c && Math.random() < prof.cmb * .45) {
              if (c.cid === 0 && d < 105) { cpuEmitMove(c, i, c.g >= 1 && Math.random() < .35 ? 'XB' : 'BS', fw, bk); return; }
              if (c.cid === 1 && d < 120) { cpuEmitMove(c, i, 'NS', fw, bk); return; }
              if (c.cid === 2 && c.stock > 0) { cpuEmitMove(c, i, 'FS', fw, bk); return; }
              if (c.cid === 4 && c.g >= 1 && d < 110) { cpuEmitMove(c, i, 'XB', fw, bk); return; }
            }
          }
        }
      }

      // 7) 起き上がり・ガード硬直中の切り返し／守り選択
      if (c.s === 'dn' || c.s === 'bs' || (c.s === 'i' && c.justWoke > 0)) {
        if (c.s === 'dn') {
          if (!ai.seenWake) {
            ai.seenWake = 1;
            const r = Math.random();
            if (r < prof.rev) {
              if (c.g >= 1 && Math.random() < .52) ai.wakeAct = 'REV';
              else if (c.g >= 1 && (c.cid === 0 || c.cid === 1 || c.cid === 3) && Math.random() < .55) ai.wakeAct = 'XF';
              else if (c.cid === 5 && c.g >= 1 && Math.random() < .55) ai.wakeAct = (c.hp < c.maxHp * 0.65 && Math.random() < .45) ? 'XD' : 'XB';
              else if (c.cid === 4 && Math.random() < .55) ai.wakeAct = c.g >= 1 ? 'XD' : 'DS';
              else if (c.cid === 2 && c.g >= 1 && Math.random() < .5) ai.wakeAct = 'XB';
              else ai.wakeAct = Math.random() < .5 ? 'BSTEP' : 'DP';
            } else {
              ai.wakeAct = 'GUARD';
            }
          }
          if (c.t <= 3) {
            if (ai.wakeAct === 'GUARD') { applySmartGuard(c, p, i); return; }
            if (ai.wakeAct === 'REV' && c.g >= 1) { i[bk] = 1; i.pr.SYS = 1; return; }
            if (c.t <= 1 && ai.wakeAct) { cpuEmitMove(c, i, ai.wakeAct, fw, bk); return; }
          }
          return;
        }
        ai.seenWake = 0;
        if (c.s === 'bs') {
          if (c.g >= 1 && d < 115 && p.s === 'atk' && Math.random() < prof.rev * .06) {
            i[bk] = 1; i.pr.SYS = 1; return;
          }
          applySmartGuard(c, p, i);
          return;
        }
      } else {
        ai.seenWake = 0;
      }

      if (!isFree) return;

      // 8) 敵飛び道具への超反応対策（弾連打では絶対に勝てないようにする！）
      const enemyFb = fbs.find(b => b.o === p && !b.dead && b.wait <= 0 && (c.x - b.x) * b.dir > -16 && Math.abs(b.x - c.x) < 340);
      const oppStartingFb = (p.s === 'atk' && p.m && p.m.fb && p.fr <= p.m.s + 4);
      if (enemyFb || oppStartingFb) {
        const fbKey = enemyFb ? enemyFb.sid : (p.mid + 90000);
        const fbDist = enemyFb ? Math.abs(enemyFb.x - c.x) : d;
        const fbSpec = enemyFb ? FBS[enemyFb.kind] : null;
        const isBeam = !!(fbSpec && fbSpec.beam);
        const isAirFb = !!(fbSpec && fbSpec.vy > 0);
        if (ai.seenFbSid !== fbKey) {
          ai.seenFbSid = fbKey;
          ai.fbSpam = Math.min(6, ai.fbSpam + 1);
          const reactRate = Math.min(1, prof.fb + (ai.fbSpam >= 2 ? .18 : 0));
          if (Math.random() < reactRate) {
            if (isBeam) {
              ai.fbAct = 'GUARD';
            } else if (c.cid === 0) {
              if (canSuper(c) && d > 130 && Math.random() < .55) ai.fbAct = 'SUP';
              else if (c.g >= 1 && fbDist > 110 && Math.random() < .48) ai.fbAct = Math.random() < .6 ? 'XN' : 'XD';
              else if (fbDist > 120 && fbDist < 240 && !isAirFb && Math.random() < .52) ai.fbAct = Math.random() < .6 ? 'DS' : 'JMPF';
              else if (fbDist > 230 && !hasActiveZonerFb(c) && Math.random() < .5) ai.fbAct = 'CH_NS';
              else ai.fbAct = 'GUARD_WALK';
            } else if (c.cid === 1) {
              if (c.g >= 1 && fbDist < 235 && !isAirFb && Math.random() < .58) ai.fbAct = 'XB';
              else if (fbDist >= 75 && fbDist <= 220 && !isAirFb && Math.random() < .72) ai.fbAct = 'JMPF';
              else ai.fbAct = 'GUARD_WALK';
            } else if (c.cid === 2) {
              if (fbDist < 245 && !isAirFb && Math.random() < .68) ai.fbAct = (c.g >= 1 && Math.random() < .45) ? 'XB' : 'BS';
              else if (fbDist >= 80 && fbDist <= 215 && !isAirFb && Math.random() < .6) ai.fbAct = 'JMPF';
              else ai.fbAct = 'GUARD_WALK';
            } else if (c.cid === 3) {
              const r = Math.random();
              if (fbDist < 225 && !isAirFb && r < .42) ai.fbAct = (c.g >= 1 && Math.random() < .45) ? 'XB' : 'BS';
              else if (fbDist < 190 && r < .68) ai.fbAct = (c.g >= 1 && Math.random() < .4) ? 'XD' : 'DS';
              else if (fbDist >= 75 && fbDist <= 225 && !isAirFb) ai.fbAct = 'JMPF';
              else ai.fbAct = 'GUARD_WALK';
            } else if (c.cid === 5) {
              // 聖斧(5): 弾無敵付きの慈悲の鉄槌(FS/XF)で踏み潰すか前ジャンプ
              if (fbDist < 200 && fbDist > 70 && !isAirFb && Math.random() < .58) ai.fbAct = (c.g >= 1 && Math.random() < .4) ? 'XF' : 'FS';
              else if (fbDist >= 80 && fbDist <= 220 && !isAirFb && Math.random() < .62) ai.fbAct = 'JMPF';
              else ai.fbAct = 'GUARD_WALK';
            } else {
              // 疾風(4)
              const r = Math.random();
              if (d < 175 && fbDist < 155 && r < Math.max(.38, prof.parry)) ai.fbAct = (c.g >= 1 && Math.random() < .45) ? 'XD' : 'DS';
              else if (fbDist >= 75 && fbDist <= 225 && !isAirFb && r < .76) ai.fbAct = 'JMPF';
              else if (c.g >= 1 && fbDist < 210 && r < .9) ai.fbAct = 'XN';
              else ai.fbAct = 'GUARD_WALK';
            }
          } else {
            ai.fbAct = 'NONE';
          }
        }
        if (ai.fbAct && ai.fbAct !== 'NONE') {
          if (ai.fbAct === 'GUARD' || ai.fbAct === 'GUARD_WALK') {
            if (fbDist < 130) { applySmartGuard(c, p, i); return; }
            if (ai.fbAct === 'GUARD_WALK') { i[fw] = 1; return; }
          } else if (ai.fbAct === 'JMPF') {
            if (fbDist < 190 && fbDist > 65) { cpuEmitMove(c, i, 'JMPF', fw, bk); ai.fbAct = 'DONE'; return; }
            if (fbDist <= 65) { applySmartGuard(c, p, i); return; }
            i[fw] = 1; return;
          } else if (ai.fbAct === 'DS' || ai.fbAct === 'XD') {
            // 疾風の当て身は弾が当たる直前に合わせて発動！
            const fbM = getMoveTable(c)[ai.fbAct];
            if (fbM && fbM.parry) {
              if (fbDist < 85) { cpuEmitMove(c, i, ai.fbAct, fw, bk); ai.fbAct = 'DONE'; return; }
              i[fw] = 1; return;
            }
            if (cpuEmitMove(c, i, ai.fbAct, fw, bk)) { ai.fbAct = 'DONE'; return; }
          } else if (ai.fbAct !== 'DONE') {
            if (cpuEmitMove(c, i, ai.fbAct, fw, bk)) { ai.fbAct = 'DONE'; return; }
          }
        }
      } else {
        ai.seenFbSid = -1;
        ai.fbAct = '';
      }

      // 9) 相手のジャンプ飛び込みに対する超反応対空
      if ((p.y < -18 || p.s === 'air') && d < 160) {
        if (!ai.seenAir) {
          ai.seenAir = 1;
          ai.airAct = Math.random() < prof.aa ? cpuPickAntiAir(c, lv) : (Math.random() < prof.guard ? 'GUARD' : '');
        }
        if (ai.airAct === 'GUARD') { applySmartGuard(c, p, i); return; }
        if (ai.airAct && d < 140 && p.y > -120) {
          if (cpuEmitMove(c, i, ai.airAct, fw, bk)) { ai.airAct = ''; ai.t = 10; return; }
        }
      } else {
        ai.seenAir = 0; ai.airAct = '';
      }

      // 10) 相手の攻撃に対する超反応（GB返し・当て身・ガード・後隙パニッシュ）
      if (p.s === 'atk' && p.m) {
        const pm = p.m;
        const actEnd = pm.hit2 ? (pm.hit2.s + pm.hit2.a) : (pm.s + (pm.a || 0));
        const reach = CW + (pm.r || 1.2) * CW + (pm.mv > 0 ? Math.abs(pm.mv) * 6 : 0) + 18;
        const inThreat = d < Math.max(130, reach);

        if (ai.seenMid !== p.mid) {
          ai.seenMid = p.mid;
          ai.reactAct = '';
          // (a) ガードブレイクを見てからのGB返し！
          if (pm.gb && p.fr < pm.s && d < 170 && c.g >= .25 && Math.random() < prof.gbc) {
            ai.reactAct = 'GB';
          // (b) 疾風キャラ（および模倣当て身）の当て身反応（打撃を見て2SP / 0F EX当て身）
          } else if (getMoveTable(c).DS && getMoveTable(c).DS.parry && !pm.th && !pm.gb && pm.d !== undefined && inThreat && p.fr < actEnd && Math.random() < prof.parry) {
            ai.reactAct = (c.g >= 1 && (p.fr >= pm.s - 3 || Math.random() < .42)) ? 'XD' : 'DS';
          // (c) 通常攻撃・中下段ガード
          } else if (!pm.th && pm.d !== undefined && inThreat && p.fr < actEnd && Math.random() < prof.guard) {
            ai.reactAct = 'GUARD';
          // (d) 投げ／コマ投げを見てバクステorジャンプ逃げ
          } else if (pm.th && d < 115 && p.fr < actEnd && Math.random() < prof.guard * .75) {
            ai.reactAct = Math.random() < .55 ? 'JMPF' : 'BSTEP';
          }
        }
        // 相手の後隙（パニッシュ確定フレーム）を超反応で狩る！
        const remF = (pm.t || 0) - p.fr;
        if (p.fr >= actEnd && remF >= 6 && d < 240 && ai.reactAct !== 'PUN_DONE') {
          if (Math.random() < prof.pun) {
            const punMove = cpuPickPunish(c, p, d, remF, lv);
            if (cpuEmitMove(c, i, punMove, fw, bk)) {
              ai.reactAct = 'PUN_DONE';
              ai.t = 8;
              return;
            }
          } else {
            ai.reactAct = 'PUN_DONE';
          }
        }
        if (ai.reactAct === 'GB' && p.fr < pm.s) {
          if (cpuEmitMove(c, i, 'GB', fw, bk)) { ai.reactAct = 'DONE'; return; }
        }
        if ((ai.reactAct === 'DS' || ai.reactAct === 'XD') && p.fr >= pm.s - (ai.reactAct === 'XD' ? 2 : 5) && p.fr < actEnd) {
          if (cpuEmitMove(c, i, ai.reactAct, fw, bk)) { ai.reactAct = 'DONE'; return; }
        }
        if ((ai.reactAct === 'JMPF' || ai.reactAct === 'BSTEP') && p.fr < actEnd) {
          if (cpuEmitMove(c, i, ai.reactAct, fw, bk)) { ai.reactAct = 'DONE'; return; }
        }
        if (ai.reactAct === 'GUARD' && p.fr < actEnd && inThreat) {
          applySmartGuard(c, p, i);
          return;
        }
      } else {
        ai.seenMid = -1;
        ai.reactAct = '';
      }

      // 11) ガードブレイク中の相手へ最大反撃！（無敵中は間合いを詰めて復帰フレームに重ねる）
      if (p.s === 'gb') {
        if (d > 92 && c.cid !== 0) {
          if (c.cid === 4 && d > 155) { cpuEmitMove(c, i, 'NS', fw, bk); return; }
          i[fw] = 1; return;
        }
        const gbPun = cpuPickPunish(c, p, d, p.t, lv);
        const gbSpec = getMoveTable(c)[gbPun.startsWith('CH_') ? gbPun.slice(3) : gbPun];
        const gbTiming = gbPun.startsWith('CH_') ? 32 : (gbSpec ? Math.max(1, (gbSpec.s || 6) - (gbSpec.th ? 1 : 0)) : 6);
        if (!isInv(p, 0) || p.t <= gbTiming) {
          if (cpuEmitMove(c, i, gbPun, fw, bk)) { ai.t = 10; return; }
        }
        return;
      }

      // 12) 空中きりもみ浮き(spin)への追撃コンボ！
      if (p.s === 'spin' && Math.random() < prof.cmb) {
        if (d > 102) { i[fw] = 1; return; }
        if (p.y > -92) {
          const jug = canSuper(c) && p.hp <= 4000 ? 'SUP'
            : (c.cid === 3 || c.cid === 1 || c.cid === 0) ? (c.g >= 1 && Math.random() < .4 ? 'XF' : 'FS')
            : 'DP';
          if (cpuEmitMove(c, i, jug, fw, bk)) { ai.t = 8; return; }
        }
        return;
      }

      // 13) ヒット硬直中の相手への目押し追撃（+4Fダブルニー→2P、引き寄せ+14F→コンボ、飛び込み着地後コンボ等！）
      if (p.s === 'hs' && p.t >= 4 && d < 115 && Math.random() < prof.cmb) {
        let linkMove = 'DP';
        if (canSuper(c) && p.hp <= 3800) linkMove = 'SUP';
        else if (p.t >= 11 && c.cid === 4 && d < 95) linkMove = 'BS';
        else if (p.t >= 8 && c.cid === 4 && d < 95) linkMove = 'NP';
        else if (p.t >= 7 && c.cid === 3 && d < 95) linkMove = 'NP';
        else if (p.t >= 6 && c.cid === 1 && d < 95) linkMove = 'NP';
        else if (p.t >= 9 && c.cid === 0 && d < 90) linkMove = 'BP';
        else if (p.t >= 5 && c.cid === 1 && d < 78) linkMove = 'DK';
        else linkMove = 'DP';
        if (cpuEmitMove(c, i, linkMove, fw, bk)) { ai.t = 6; return; }
      }

      // 14) ダウン起き攻め（多彩な択：下段・中段・投げ/コマ投げ・GB・シミー・タメ弾）
      if (p.s === 'dn') {
        if (!ai.seenOki) {
          ai.seenOki = 1;
          if (Math.random() < prof.oki) {
            const opts = c.cid === 0 ? ['zone_oki', 'mid', 'low', 'throw', 'gb', 'shimmy']
              : c.cid === 1 ? ['cmd_th', 'low', 'mid', 'throw', 'gb', 'shimmy']
              : c.cid === 2 ? ['stock_oki', 'cmd_th', 'low', 'mid', 'throw', 'shimmy']
              : c.cid === 3 ? ['low', 'mid', 'throw', 'gb', 'shimmy', 'super_oki']
              : c.cid === 5 ? ['heal_oki', 'mid', 'low', 'axe_oki', 'gb', 'throw']
              : ['low', 'mid', 'dash_oki', 'throw', 'gb', 'shimmy'];
            ai.okiAct = opts[(ai.mixIdx++ + (Math.random() * opts.length | 0)) % opts.length];
          } else {
            ai.okiAct = 'none';
          }
        }
        if (ai.okiAct === 'zone_oki') {
          if (d < 160) { i[bk] = 1; return; }
          if (!hasActiveZonerFb(c) && p.t <= 22) { cpuEmitMove(c, i, p.t >= 18 ? 'CH_NS' : 'NS', fw, bk); ai.okiAct = 'done'; return; }
          return;
        }
        if (ai.okiAct === 'stock_oki') {
          if (c.stock < 3 && p.t >= 18) { cpuEmitMove(c, i, 'NS', fw, bk); ai.okiAct = 'done'; return; }
          if (c.stock > 0 && p.t <= 12) { cpuEmitMove(c, i, 'FS', fw, bk); ai.okiAct = 'done'; return; }
          i[fw] = 1; return;
        }
        if (ai.okiAct === 'heal_oki' && c.cid === 5) {
          if (c.hp < c.maxHp - 500 && p.t >= 26 && d > 110) { cpuEmitMove(c, i, 'DS', fw, bk); ai.okiAct = 'done'; return; }
          ai.okiAct = 'axe_oki';
        }
        if (ai.okiAct === 'axe_oki' && c.cid === 5) {
          if (d > 120) { i[fw] = 1; return; }
          if (p.t <= 18) { cpuEmitMove(c, i, Math.random() < .5 ? 'FK' : 'FS', fw, bk); ai.okiAct = 'done'; return; }
          return;
        }
        if (ai.okiAct === 'dash_oki' && c.cid === 4) {
          if (d > 110 && p.t <= 14) { cpuEmitMove(c, i, 'NS', fw, bk); ai.okiAct = 'done'; return; }
          if (d <= 110 && p.t <= 8) { cpuEmitMove(c, i, 'BS', fw, bk); ai.okiAct = 'done'; return; }
          i[fw] = 1; return;
        }
        if (ai.okiAct === 'shimmy') {
          if (p.t > 12 && d > 82) { i[fw] = 1; return; }
          if (p.t <= 10) { i[bk] = 1; return; }
          return;
        }
        if (ai.okiAct !== 'none' && ai.okiAct !== 'done') {
          const wantDist = (ai.okiAct === 'throw' || ai.okiAct === 'cmd_th' || ai.okiAct === 'super_oki') ? 76 : 92;
          if (d > wantDist) {
            if (c.cid === 4 && d > 160 && p.t > 16) { cpuEmitMove(c, i, 'NS', fw, bk); return; }
            i[fw] = 1; return;
          }
          let mv = 'DK';
          if (ai.okiAct === 'low') mv = (c.cid === 4 && Math.random() < .5) ? 'BS' : 'DK';
          else if (ai.okiAct === 'mid') mv = 'FP';
          else if (ai.okiAct === 'throw') mv = 'T';
          else if (ai.okiAct === 'cmd_th') mv = (c.g >= 1 && Math.random() < .4) ? 'XD' : 'DS';
          else if (ai.okiAct === 'gb') mv = c.g >= .25 ? 'GB' : 'FP';
          else if (ai.okiAct === 'super_oki') mv = canSuper(c) ? 'SUP' : 'T';
          const mvSpec = getMoveTable(c)[mv];
          const meatyTiming = mvSpec ? Math.max(1, (mvSpec.s || 6) - (mvSpec.th ? 1 : 0)) : 5;
          if (p.t <= meatyTiming) {
            if (cpuEmitMove(c, i, mv, fw, bk)) { ai.okiAct = 'done'; ai.t = 8; return; }
          }
          return;
        }
      } else {
        ai.seenOki = 0; ai.okiAct = '';
      }

      // 15) 戦術プランのローテーション（攻め方・間合い管理を多彩に変化）
      if (--ai.planT <= 0) {
        ai.planT = 55 + (Math.random() * 75 | 0);
        const plans = c.cid === 0 ? ['zone', 'zone', 'poke', 'rush', 'bait']
          : c.cid === 1 ? ['rush', 'rush', 'mix', 'bait', 'poke']
          : c.cid === 2 ? ['stock', 'zone', 'rush', 'mix', 'bait']
          : c.cid === 3 ? ['rush', 'mix', 'poke', 'air', 'bait']
          : c.cid === 5 ? ['poke', 'heal', 'mix', 'rush', 'bait']
          : ['dash', 'poke', 'mix', 'bait', 'rush'];
        ai.plan = plans[Math.random() * plans.length | 0];
      }

      // 16) キャラ固有の立ち回り＆崩し択の決定
      if (--ai.t <= 0) {
        ai.t = prof.tMin + (Math.random() * prof.tRng | 0);
        ai.f = 1;
        let pool = [];
        const hasFbOut = hasActiveZonerFb(c);
        const nearCornerSelf = (c.x < 95 && c.f > 0) || (c.x > W - 95 && c.f < 0);

        if (c.cid === 0) {
          // 弾キャラ：遠距離砲台＆削り・中距離牽制・近距離エナジーナックル/崩し
          if (d > 240) {
            pool = hasFbOut ? ['w', 'w', 'DS', 'b'] : ['NS', 'NS', 'DS', 'CH_NS', 'w'];
            if (c.g >= 1) pool.push('XN', 'XD');
            if (ai.plan === 'rush') pool.push('w', 'w', 'JMPF');
          } else if (d > 125) {
            pool = ['NK', 'FK', 'DK', 'BS', 'w', 'b'];
            if (!hasFbOut) pool.push('NS', 'DS');
            if (c.g >= 1) pool.push('XB', 'XN');
          } else {
            pool = ['DP', 'DK', 'FP', 'BS', 'T', 'NP', 'BK', 'b'];
            if (c.g >= 1) pool.push('XB', 'XB');
            if (c.g >= .25) pool.push('GB');
            if (nearCornerSelf) pool.push('JMPF', 'BSTEP');
          }
          if (canSuper(c) && (p.hp <= 3400 || Math.random() < .28)) pool.push('SUP');
        } else if (c.cid === 1) {
          // 肉弾キャラ：高速歩き＆ダッシュ急接近、密着のコマ投げ／下段2K→4P／中段の破壊的択
          if (d > 210) {
            pool = ['w', 'w', 'BS', 'NS', 'JMPF'];
            if (c.g >= 1) pool.push('XB', 'XN');
          } else if (d > 105) {
            pool = ['w', 'w', 'FK', 'NS', 'BS', 'JMPF', 'BK'];
            if (c.g >= 1) pool.push('XB', 'XN');
          } else {
            pool = ['DS', 'DS', 'DK', 'DK', 'FP', 'DP', 'T', 'BP', 'NP', 'BSTEP'];
            if (c.g >= 1) pool.push('XD', 'XD', 'XN');
            if (c.g >= .25) pool.push('GB', 'GB');
            if (ai.plan === 'bait') pool.push('b', 'BSTEP', 'NK');
          }
          if (canSuper(c) && d < 165) pool.push('SUP', 'SUP');
        } else if (c.cid === 2) {
          // 特殊キャラ：ストック＆弾Lv育成、ブーメラン設置からの連携、スライド裏抜け、エナジーソウ
          if (c.stock <= 0 && d > 150) {
            pool = c.g >= 1 && Math.random() < .45 ? ['XN', 'NS', 'NS'] : ['NS', 'NS', 'BS', 'w'];
          } else if (d > 215) {
            pool = c.stock > 0 ? ['FS', 'FS', 'CH_NS', 'BS', 'w'] : ['NS', 'BS', 'w'];
            if (c.stock < 4) pool.push('NS');
            if (c.g >= 1) pool.push(c.stock > 0 ? 'XF' : 'XN', 'XB');
          } else if (d > 115) {
            pool = ['NK', 'FK', 'BS', 'w', 'b'];
            if (c.stock > 0) pool.push('FS', 'FS');
            if (c.g >= 1) pool.push('XB', 'XD');
          } else {
            pool = ['DS', 'DS', 'DP', 'DK', 'FP', 'T', 'BP', 'BS'];
            if (c.g >= 1) pool.push('XD', 'XD', 'XB');
            if (c.g >= .25) pool.push('GB');
            if (c.stock > 0 && Math.random() < .35) pool.push('FS');
          }
          if (canSuper(c) && d > 95) pool.push('SUP', 'SUP');
        } else if (c.cid === 3) {
          // 修羅キャラ：高速ラッシュ・空中機動・旋風脚浮かせ・影歩裏回り・高火力通常技
          if (d > 215) {
            pool = ['w', 'w', 'BS', 'DS', 'JMPF'];
            if (!hasFbOut) pool.push('NS', 'CH_NS');
            if (c.g >= 1) pool.push('XN', 'XD');
          } else if (d > 110) {
            pool = ['w', 'FK', 'NK', 'BS', 'DS', 'JMPF', 'b'];
            if (!hasFbOut) pool.push('NS');
            if (c.g >= 1) pool.push('XB', 'XD');
            if (ai.plan === 'air') pool.push('JMPF', 'JMPF');
          } else {
            pool = ['DP', 'NK', 'NP', 'DK', 'FP', 'BP', 'T', 'DS', 'BS', 'BSTEP'];
            if (c.g >= 1) pool.push('XB', 'XD', 'XF');
            if (c.g >= .25) pool.push('GB');
          }
          if (canSuper(c) && d < 140) pool.push('SUP', 'SUP');
        } else if (c.cid === 5) {
          // 聖斧シスター（メリル）：超リーチアーマー聖斧・聖書近接暴れ・遠距離ヒーリング回復・処刑超必殺
          const needHeal = c.hp < (c.maxHp || 10500) - 650;
          if (d > 215) {
            pool = (needHeal && !hasFbOut) ? ['DS', 'DS', 'w', 'CH_NS', 'FS'] : ['w', 'w', 'CH_NS', 'FS', 'NK'];
            if (c.g >= 1 && needHeal && c.hp < 5500) pool.push('XD');
            if (c.g >= 1) pool.push('XN', 'XF');
          } else if (d > 115) {
            pool = ['NK', 'NK', 'FK', 'DK', 'NS', 'FS', 'w'];
            if (needHeal && ai.plan === 'heal' && d > 155) pool.push('DS');
            if (c.g >= 1) pool.push('XN', 'XF');
          } else {
            pool = ['DP', 'NP', 'FP', 'DK', 'BK', 'T', 'FK', 'NS'];
            if (c.g >= 1) pool.push('XF', 'XN');
            if (c.g >= 1 && needHeal) pool.push('XD', 'XD');
            if (c.g >= .25) pool.push('GB');
          }
          if (canSuper(c) && d < 165) pool.push('SUP', 'SUP');
        } else if (c.cid === NEO_CID) {
          // ネオ・サピエンス（ミメシス）：4ゲージ溜まり次第『完全進化』(12秒覚醒)を最優先発動し、カスタム構成の技で圧倒！
          const M = getMoveTable(c);
          if (canSuper(c) && c.evoT <= 60) {
            pool = ['SUP', 'SUP', 'SUP', 'SUP'];
          } else if (d > 210) {
            pool = ['w', 'w', 'JMPF'];
            if (M.NS && (M.NS.fb || M.NS.toggleDash || M.NS.mv)) pool.push('NS', 'NS');
            if (M.NS && M.NS.stockAdd && c.stock < 4) pool.push('NS', 'NS');
            if (M.FS && (M.FS.fb || M.FS.mv || (M.FS.r || 0) >= 2.2)) pool.push('FS', 'FS');
            if (M.DS && M.DS.heal && c.hp < c.maxHp - 500) pool.push('DS', 'DS');
            if (M.DS && M.DS.fb) pool.push('DS');
            if (M.BS && (M.BS.mv || M.BS.fb)) pool.push('BS');
            if (getChargeTargetKey(c, 'NS') && !hasFbOut) pool.push('CH_NS');
            if (getChargeTargetKey(c, 'FS')) pool.push('CH_FS');
            if (c.g >= 1 && M.XN && !M.XN.stockAdd) pool.push('XN');
          } else if (d > 110) {
            pool = ['w', 'NK', 'FK', 'DK', 'JMPF', 'b'];
            if (M.NS && !M.NS.stockAdd) pool.push('NS');
            if (M.FS) pool.push('FS');
            if (M.BS) pool.push('BS');
            if (c.g >= 1) pool.push('XF', 'XB');
          } else {
            pool = ['DP', 'DK', 'FP', 'NP', 'BP', 'T', 'BK', 'BSTEP'];
            if (M.DS && M.DS.th) pool.push('DS', 'DS');
            if (M.BS) pool.push('BS');
            if (M.NS && !M.NS.fb && !M.NS.stockAdd) pool.push('NS');
            if (c.g >= 1 && M.XD && M.XD.th) pool.push('XD', 'XD');
            if (c.g >= 1) pool.push('XB', 'XF');
            if (c.g >= .25) pool.push('GB');
          }
        } else {
          // 疾風キャラ：疾風ダッシュの高跳躍2択(中段プレス/コマ投げ)・長リーチフリッカー＆引き寄せ・ダブルニー・当て身
          if (d > 205) {
            pool = ['NS', 'NS', 'FS', 'CH_FS', 'BS'];
            if (c.g >= 1) pool.push('XN', 'XF');
          } else if (d > 110) {
            pool = ['FS', 'FS', 'CH_FS', 'BS', 'NS', 'FK', 'b'];
            if (c.g >= 1) pool.push('XF', 'XB', 'XN');
            if (ai.plan === 'dash') pool.push('NS', 'NS');
          } else {
            pool = ['DP', 'BS', 'BS', 'DK', 'FP', 'T', 'NP', 'NS', 'BK'];
            if (c.g >= 1) pool.push('XB', 'XB', 'XF');
            if (c.g >= .25) pool.push('GB');
            if (ai.plan === 'bait') pool.push('DS', 'BSTEP');
          }
          if (canSuper(c) && d < 155) pool.push('SUP', 'SUP');
        }

        ai.a = pool[Math.random() * pool.length | 0];
      }

      const a = ai.a;
      if (a === 'w' || a === 'b' || a === 'c') {
        cpuEmitMove(c, i, a, fw, bk);
      } else if (a !== 'x' && ai.f) {
        ai.f = 0;
        if (!cpuEmitMove(c, i, a, fw, bk)) {
          // ゲージ不足・弾制限などで出せなかった時は前歩きor小技にフォールバック
          if (d > 110) i[fw] = 1;
          else cpuEmitMove(c, i, 'DP', fw, bk);
        }
      }
    }

    function ageInputBuffer(inp) {
      if (!inp.buf.length) return;
      for (let i = inp.buf.length - 1; i >= 0; i--) {
        if (--inp.buf[i].t <= 0) inp.buf.splice(i, 1);
      }
    }

    // 同時押し(コード)判定：
    // ・成立した同時押しはバッファから消費し、複数フレーム連続でEX/投げが暴発するのを防ぐ
    // ・EX同時押し(SP+P / SP+K)は許容差を1Fに絞り、ズレがある場合は両方押しっぱなし必須＆
    //   攻撃中(2F以降・ヒット後)は完全同時押し(0F)のみ許可して「小技→SPキャンセル」のEX化けを解消
    function processInputBuffer(p, inp) {
      if (!inp.buf.length) return;
      const consumePair = (a, b, win, requireHeld) => {
        for (let i = 0; i < inp.buf.length; i++) {
          if (inp.buf[i].b !== a) continue;
          for (let j = 0; j < inp.buf.length; j++) {
            if (i === j || inp.buf[j].b !== b) continue;
            const diff = Math.abs(inp.buf[i].t - inp.buf[j].t);
            if (diff > win) continue;
            if (requireHeld && diff > 0 && !(inp.h[a] && inp.h[b])) continue;
            const hi = Math.max(i, j), lo = Math.min(i, j);
            inp.buf.splice(hi, 1);
            inp.buf.splice(lo, 1);
            return true;
          }
        }
        return false;
      };
      const consumeTriple = (a, b, c, win) => {
        for (let i = 0; i < inp.buf.length; i++) {
          if (inp.buf[i].b !== a) continue;
          for (let j = 0; j < inp.buf.length; j++) {
            if (j === i || inp.buf[j].b !== b) continue;
            for (let k = 0; k < inp.buf.length; k++) {
              if (k === i || k === j || inp.buf[k].b !== c) continue;
              const ti = inp.buf[i].t, tj = inp.buf[j].t, tk = inp.buf[k].t;
              if (Math.max(ti, tj, tk) - Math.min(ti, tj, tk) <= win) {
                const idxs = [i, j, k].sort((x, y) => y - x);
                for (const idx of idxs) inp.buf.splice(idx, 1);
                return true;
              }
            }
          }
        }
        return false;
      };

      if (consumeTriple('S', 'P', 'K', CHORD_WIN) || consumePair('X', 'S', CHORD_WIN, false) || consumePair('X', 'SYS', CHORD_WIN, false)) {
        inp.pr.SUP = 1;
      } else if (consumePair('P', 'K', CHORD_WIN, false)) {
        inp.pr.T = 1;
      } else {
        const inAtkCancel = (p.s === 'atk' && (p.fr >= 2 || p.hit));
        const exWin = inAtkCancel ? 0 : CHORD_EX_WIN;
        if (consumePair('S', 'P', exWin, true) || consumePair('S', 'K', exWin, true)) {
          inp.pr.X = 1;
        }
      }
      ageInputBuffer(inp);
    }

    function copyLocTo(dst) {
      dst.l = LOC.l; dst.r = LOC.r; dst.u = LOC.u; dst.d = LOC.d;
      // ヒットストップ中に押したボタン入力(pr)が次フレームで消えないようマージする
      for (const k in LOC.pr) if (LOC.pr[k]) dst.pr[k] = 1;
      dst.h = Object.assign({}, LOC.h);
      while (LOC.buf.length) dst.buf.push(LOC.buf.shift());
      LOC.pr = {};
    }

    function copyLoc2To(dst) {
      dst.l = LOC2.l; dst.r = LOC2.r; dst.u = LOC2.u; dst.d = LOC2.d;
      for (const k in LOC2.pr) if (LOC2.pr[k]) dst.pr[k] = 1;
      dst.h = Object.assign({}, LOC2.h);
      while (LOC2.buf.length) dst.buf.push(LOC2.buf.shift());
      LOC2.pr = {};
    }

    function clearInp(dst) {
      dst.l = dst.r = dst.u = dst.d = 0;
      dst.pr = {}; dst.h = {}; dst.buf = [];
    }

    /* ★【調整】先行入力：技の後隙・のけぞり・ガード硬直中に押したボタンを TUNE.inputBufferFrames フレームだけ保持し、
         行動できるようになった瞬間（またはキャンセル受付中）に「今押した」として発動させる。
         ・対象ボタン: BUFFER_KEYS    ・溜められる状態: BUFFER_STATES（起き上がりは別途 wakeupBuf で対応）
         ・技を出す(go)と溜めた入力は消費される */
    const BUFFER_KEYS = ['P', 'K', 'S', 'T', 'X', 'SYS', 'SUP'];
    const BUFFER_STATES = new Set(['atk', 'hs', 'bs', 'gb', 'bstep', 'spin']);
    function bufferInputs(p, inp) {
      if (TUNE.inputBufferFrames <= 0) { p.pend = []; return }
      // (1) 行動可能(通常状態 / ヒット・ガード後のキャンセル受付中)になったら、溜めた入力を「押した」扱いにする
      if (p.pend.length && (p.s === 'i' || (p.s === 'atk' && p.hit))) {
        const noDir = !inp.l && !inp.r && !inp.u && !inp.d;
        for (const e of p.pend) {
          inp.pr[e.b] = 1;
          if (noDir && e.l !== undefined) { inp.l = e.l; inp.r = e.r; inp.u = e.u; inp.d = e.d; }
        }
        if (p.s === 'i') p.pend = [];   // 通常状態なら消費。技の途中(キャンセル受付)では期限まで残す
      }
      // (2) 行動できない間に押された新しい入力を保存
      if (BUFFER_STATES.has(p.s)) {
        for (const k of BUFFER_KEYS) {
          if (inp.pr[k] && !p.pend.some(e => e.b === k)) p.pend.push({ b: k, t: TUNE.inputBufferFrames, l: inp.l, r: inp.r, u: inp.u, d: inp.d });
        }
      }
      // (3) 期限切れを破棄（きりもみ落下中は着地フレームまで入力を保持）
      if (p.s !== 'spin') p.pend = p.pend.filter(e => --e.t > 0);
    }

    function advanceGameFrame() {
      FR++;
      if (koSlowT > 0) {
        koSlowT--;
        if (koSlowT % 3 !== 0) { I.pr = {}; CI.pr = {}; return; }
      }
      if (HS > 0) { HS--; ageInputBuffer(I); ageInputBuffer(CI); return }
      if (cutT > 0) { cutT--; ageInputBuffer(I); ageInputBuffer(CI); return }
      // ★ニコラスSA3：手を天に掲げてエネルギーを溜める発生モーション中はドラマチックなスローモーションに！
      const nicSupSlow = (P.s === 'atk' && P.cid === 0 && P.m && P.m.k === 'SUP' && P.fr < P.m.s)
        || (E.s === 'atk' && E.cid === 0 && E.m && E.m.k === 'SUP' && E.fr < E.m.s);
      if (nicSupSlow && (FR % 3 !== 0)) { ageInputBuffer(I); ageInputBuffer(CI); return }
      if (NET.active || LOCAL_VS.active) {
        if (ph === 2) {
          I.pr = {}; CI.pr = {}; I.buf = []; CI.buf = [];
          if (!IS_ROLLBACK) {
            const ro = document.getElementById('resOverlay');
            if (ro && !ro.classList.contains('open')) showResultOverlay();
            reportNetMatchResultIfNeeded();
          }
          return;
        }
        if (ph === 1) { I.pr = {}; CI.pr = {}; I.buf = []; CI.buf = []; if (--pt <= 0) round(); return }
        if (goT > 48) {
          I.pr = {}; CI.pr = {}; I.buf = []; CI.buf = [];
          goT--;
          if (goT === 120 || goT === 84) se('cd');
          else if (goT === 48) {
            se('fight');
            const introFighter = (NET.active && NET.side === 2) ? E : P;
            speakVoice(introFighter, 'intro');
          }
          return;
        }
      }

      P._noDec = 0; E._noDec = 0;
      TRN.prevES = E.s;   // 「このフレーム開始時」の状態を記録
      stepRecovery(P, E, I);
      stepRecovery(E, P, CI);

      processInputBuffer(P, I);
      processInputBuffer(E, CI);
      bufferInputs(P, I);
      bufferInputs(E, CI);

      stepAction(P, E, I);
      stepAction(E, P, CI);
      stepCombat(P, E);
      stepCombat(E, P);
      I.pr = {};
      CI.pr = {};

      for (const b of fbs) {
        b.px = b.x; b.py = b.y;
        const d = FBS[b.kind];
        if (b.wait > 0) {
          b.wait--;
          if (b.wait === 0 && b.target) {
            const tx = b.target.x, ty = b.target.y - 42;
            const adx = tx - b.x, ady = ty - b.y, alen = dhyp(adx, ady);
            if (alen > 0) { b.vx = adx / alen * b.spd; b.vy = ady / alen * b.spd }
            else { b.vx = b.dir * b.spd; b.vy = 0 }
            b.dir = b.vx >= 0 ? 1 : -1;
          }
          continue;
        }
        b.life++;
        if (d.beam) { if (b.life >= TUNE.beamLife) b.dead = 1; continue }
        if (d.boom) {
          if (!b.ret) {
            b.x += b.vx;
            if (b.life >= (d.maxLife || TUNE.boomMaxLifeDefault) || b.x < -35 || b.x > W + 35) {
              b.ret = 1;
              b.hitLock = 0;
            }
          } else {
            const toOwner = b.o.x >= b.x ? 1 : -1;
            b.dir = toOwner;
            b.vx = toOwner * (d.retSpd || TUNE.boomRetSpeedDefault);
            b.x += b.vx;
            if (Math.abs(b.x - b.o.x) < TUNE.boomCatchDist) {
              b.dead = 1;
              if (fighterUsesBoomStock(b.o) && b.o.stock < 4) {
                b.o.stock = Math.min(4, b.o.stock + 1);
                pop(b.o, 'キャッチ ' + b.o.stock + '/4');
                se('chg');
              }
            } else if (b.life > 360) {
              b.dead = 1;
            }
          }
        } else {
          b.x += b.vx;
          b.y += b.vy;
          b.dist = (b.dist || 0) + Math.abs(b.vx);
          if (d.maxDist && b.dist >= d.maxDist) {
            b.dead = 1;
            addSpark(b.x, G + b.y, d.col);
            if (d.one && !d.boom) b.o.fb = 0;
          }
        }
      }

      for (let idx1 = 0; idx1 < fbs.length; idx1++) {
        const b = fbs[idx1];
        if (b.dead || b.wait > 0) continue;
        const d1 = FBS[b.kind];
        for (let idx2 = idx1 + 1; idx2 < fbs.length; idx2++) {
          const b2 = fbs[idx2];
          if (b2.dead || b2.wait > 0 || b.o === b2.o) continue;
          const d2 = FBS[b2.kind];
          const rSum = d1.rad + d2.rad + TUNE.fbClashPad;
          const mx1 = (b.x + b.px) * .5, my1 = (b.y + b.py) * .5;
          const mx2 = (b2.x + b2.px) * .5, my2 = (b2.y + b2.py) * .5;
          const hitNow = dhyp(b.x - b2.x, b.y - b2.y) < rSum;
          const hitMid = dhyp(mx1 - mx2, my1 - my2) < rSum;
          if (hitNow || hitMid) {
            const p1 = b.pwr !== undefined ? b.pwr : (d1.pwr !== undefined ? d1.pwr : 1);
            const p2 = b2.pwr !== undefined ? b2.pwr : (d2.pwr !== undefined ? d2.pwr : 1);
            if (p1 < p2) {
              if (!d1.beam) { b.dead = 1; if (d1.one && !d1.boom) b.o.fb = 0 }
            } else if (p2 < p1) {
              if (!d2.beam) { b2.dead = 1; if (d2.one && !d2.boom) b2.o.fb = 0 }
            } else {
              if (!d1.beam) { b.dead = 1; if (d1.one && !d1.boom) b.o.fb = 0 }
              if (!d2.beam) { b2.dead = 1; if (d2.one && !d2.boom) b2.o.fb = 0 }
            }
            addSpark((b.x + b2.x) * .5, G + (b.y + b2.y) * .5, '#fff');
            se('blk');
          }
        }
      }

      fbs = fbs.filter(b => {
        if (b.dead) return 0;
        if (b.wait > 0) return 1;
        const d = FBS[b.kind], o = b.o === P ? E : P;

        if (!d.beam && b.y >= 0) { if (d.one && !d.boom) b.o.fb = 0; return 0 }

        let dBoxes = getHurtboxes(o);
        // 下半身の弾無敵（旋風脚など）：足(legF/legB)への飛び道具ヒットを無効化
        if (o.s === 'atk' && o.m && o.m.legProjInv && o.fr <= o.m.legProjInv) {
          dBoxes = dBoxes.filter(db => !HB.legProjInvParts.includes(db.part));
        }
        // エナジーナックル系：攻撃判定中に相手の弾を相殺して消す（ビームは除く）
        if (!d.beam && o.s === 'atk' && o.m && o.m.projClash && o.fr >= o.m.s && o.fr < o.m.s + (o.m.a || 1)) {
          const cBoxes = getHitboxes(o, o.m);
          if (cBoxes.some(hb => circleRectOverlap(b.x, G + b.y, d.rad, hb))) {
            addSpark(b.x, G + b.y, '#fff');
            se('blk');
            if (d.one && !d.boom) b.o.fb = 0;
            return 0;
          }
        }
        let fbHit = 0;
        if (d.beam) {
          const beamBox = {
            x1: b.dir > 0 ? b.o.x + TUNE.beamStartOffset : 0,
            y1: G - TUNE.beamTop,
            x2: b.dir > 0 ? W : b.o.x - TUNE.beamStartOffset,
            y2: G - TUNE.beamBottom
          };
          fbHit = dBoxes.some(db => rectsOverlap(beamBox, db));
        } else {
          fbHit = dBoxes.some(db => circleRectOverlap(b.x, G + b.y, d.rad, db));
        }

        if (!b.hitLock && !isInv(o, 1) && fbHit) {
          if (b.o.s === 'atk' && b.sid === b.o.mid) b.o.hit = 1;
          addSpark(b.x, G + b.y, d.col);
          hit(b.o, o, { d: d.d, h: d.h, g: d.g, v: d.v, kd: d.kd, k: d.beam ? 'SUP' : 'FB', sid: b.sid || (b.sid = ++SID), cmdBonus: b.cmdBonus ? 1 : 0 }, 0, d, b.dir);
          b.hits++;
          if (d.beam || d.boom) {
            b.hitLock = TUNE.boomHitLock;
            if (!d.beam && b.hits >= TUNE.boomMaxHits) return 0;
          } else {
            if (d.one && !d.boom) b.o.fb = 0;
            return 0;
          }
        }
        if (b.hitLock > 0) b.hitLock--;

        if (!d.beam && !d.boom && (b.x < -40 || b.x > W + 40)) { if (d.one && !d.boom) b.o.fb = 0; return 0 }
        return 1;
      });

      sparks = sparks.filter(s => {
        if (s.vx !== undefined) { s.x += s.vx; s.y += s.vy; s.vy += (s.grav ?? 0.14); }
        return --s.t > 0;
      });

      const pCross = P.s === 'atk' && P.m && P.m.crossupGuard;
      const eCross = E.s === 'atk' && E.m && E.m.crossupGuard;
      const dx = E.x - P.x;
      if (!pCross && !eCross && Math.abs(dx) < CW && P.y === 0 && E.y === 0 && P.s !== 'thAtk' && P.s !== 'thDef' && E.s !== 'thAtk' && E.s !== 'thDef' && P.thWin === 0 && E.thWin === 0) {
        const k = (CW - Math.abs(dx)) / 2 * (dx < 0 ? -1 : 1);
        E.x += k; P.x -= k;
      }
      for (const q of [P, E]) q.x = Math.max(20, Math.min(W - 20, q.x));

      recordFM();
      stepTickTimers(P);
      stepTickTimers(E);

      // 体力赤ゲージの遅れて減る演出
      for (const q of [P, E]) {
        const locked = (q.s === 'hs' || q.s === 'spin' || q.s === 'thDef' || q.thWin > 0);
        if (!locked && q.rhp > q.hp) {
          q.rhp = Math.max(q.hp, q.rhp - 170);
        } else if (q.rhp < q.hp) {
          q.rhp = q.hp;
        }
      }

      if (P.cs > 0) P.cs--;
      if (E.cs > 0) E.cs--;
      if (pnT > 0) pnT--;
      if (goT > 0) goT--;

      if (NET.active || LOCAL_VS.active) {
        const inSuperLockCine = (P.s === 'thAtk' && P.fr < P.thDur - 2) || (E.s === 'thAtk' && E.fr < E.thDur - 2);
        if (!inSuperLockCine && (--T <= 0 || P.hp <= 0 || E.hp <= 0)) {
          const isKo = (P.hp <= 0 || E.hp <= 0);
          if (isKo) koSlowT = 45;
          endType = isKo ? (P.hp <= 0 && E.hp <= 0 ? 'DOUBLE K.O.' : 'K.O.') : 'TIME UP';
          const pRat = P.hp / (P.maxHp || 1e4), eRat = E.hp / (E.maxHp || 1e4);
          const w = pRat > eRat ? 0 : eRat > pRat ? 1 : -1;
          winSide = w;
          if (!IS_ROLLBACK) {
            if (isKo) {
              se('ko');
              if (P.hp <= 0) speakVoice(P, 'ko', { force: true });
              if (E.hp <= 0) speakVoice(E, 'ko', { force: true });
            }
            if (w === 0 || w === 1) {
              const wf = (w === 0 ? P : E);
              const wDelay = isKo ? 780 : 120;
              const matchSnapPh = ph;
              setTimeout(() => {
                if (winSide === w && (ph === 1 || ph === 2)) speakVoice(wf, 'win', { force: true });
              }, wDelay);
            }
          }
          if (w >= 0) rw[w]++;
          const wChar = w === 0 ? CHARS[P.cid].name : w === 1 ? CHARS[E.cid].name : '';
          const p2Tag = (LOCAL_VS.active && LOCAL_VS.vsCpu) ? 'CPU' : '2P';
          msg = w < 0 ? 'DRAW（引き分け）' : (w === 0 ? `1P (${wChar}) WIN!` : `${p2Tag} (${wChar}) WIN!`);
          ph = 1; pt = TUNE.roundEndPause;
          if (rw[0] >= TUNE.roundsToWin || rw[1] >= TUNE.roundsToWin) {
            ph = 2;
            if (LOCAL_VS.active) LOCAL_VS.resLockT = 28;
            if (!IS_ROLLBACK) {
              showResultOverlay();
              reportNetMatchResultIfNeeded();
            }
          }
        }
      } else {
        T = TUNE.roundFrames;
        if (P.hp <= 0) P.hp = 1;
        if (E.hp <= 0) E.hp = 1;
        handleTrainingAutoRecover();
      }
    }

    function reportNetMatchResultIfNeeded() {
      if (!NET.active || NET.resultReported || ph !== 2) return;
      const w = rw[0] >= TUNE.roundsToWin ? 0 : rw[1] >= TUNE.roundsToWin ? 1 : -1;
      if (w < 0) return;
      NET.resultReported = 1;
      if (NET.mode === 'ws') {
        if (NET.ranked) {
          const prevM = getRankedSummary().matches;
          RANK_META.localMatches = Math.max(RANK_META.localMatches, prevM) + 1;
          if ((w === 0 && NET.side === 1) || (w === 1 && NET.side === 2)) {
            RANK_META.localWins = Math.max(RANK_META.localWins, getRankedSummary().wins) + 1;
          }
          saveRankMeta();
        }
        sendNet({ t: 'match_result', mid: NET.mid, winnerSide: w, c1: cSel[0], c2: cSel[1] });
      }
    }

    function runNetSimFrame(f) {
      NET.snaps.set(f, saveGameSnapshot());

      const b1 = NET.in1.has(f) ? NET.in1.get(f) : NET.lastRemoteBits;
      const b2 = NET.in2.has(f) ? NET.in2.get(f) : NET.lastRemoteBits;

      if (NET.side === 1) {
        if (!NET.in2.has(f)) NET.predMap.set(f, b2);
        else NET.predMap.delete(f);
      } else {
        if (!NET.in1.has(f)) NET.predMap.set(f, b1);
        else NET.predMap.delete(f);
      }

      applyBitsToInp(b1, NET.prev1, I);
      applyBitsToInp(b2, NET.prev2, CI);
      NET.prev1 = b1;
      NET.prev2 = b2;

      advanceGameFrame();
    }

    /* ---------------- ズレ検出・自動修復（ホスト基準） ---------------- */
    function hashState(snap) {
      // 画面表示だけに影響する値(pop,popT,n,sparks,FM,msg,SHK)は除外して「ゲーム状態」だけをハッシュ化
      const o = {
        P: snap.P, E: snap.E, fbs: snap.fbs, I: snap.I, CI: snap.CI,
        p1: snap.prev1, p2: snap.prev2, ph: snap.ph, pt: snap.ph === 1 ? snap.pt : 0, rw: snap.rw,
        FR: snap.FR, T: snap.T, HS: snap.HS, cutT: snap.cutT, goT: snap.goT, SID: snap.SID
      };
      const s = JSON.stringify(o, (k, v) => (k === 'pop' || k === 'popT' || k === 'n' || k === 'c') ? undefined : v);
      let h = 0x811c9dc5;
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) }
      return h >>> 0;
    }

    function recordCheckpoint(f) {
      const snap = NET.snaps.get(f);
      if (!snap) return;
      NET.chkSnaps.set(f, snap);
      for (const k of NET.chkSnaps.keys()) { if (k < f - CHK_INTERVAL * 10) NET.chkSnaps.delete(k); else break }
      const h = hashState(snap);
      NET.myChk.set(f, h);
      sendNet({ t: 'chk', m: NET.mid, e: NET.epoch, f, h });
      checkDesync(f);
    }

    function checkDesync(f) {
      if (!NET.myChk.has(f) || !NET.peerChk.has(f)) return;
      const mine = NET.myChk.get(f), theirs = NET.peerChk.get(f);
      NET.myChk.delete(f); NET.peerChk.delete(f);
      if (mine === theirs) return;
      NET.desyncCount++;
      if (NET.side === 1 && !NET.noResync) sendResync(f);   // ホスト(1P)の状態を正とする
    }

    function sendResync(f) {
      const snap = NET.chkSnaps.get(f);
      if (!snap) return;
      NET.epoch++;
      NET.myChk.clear(); NET.peerChk.clear();
      NET.resyncCount++;
      sendNet({ t: 'rs', m: NET.mid, e: NET.epoch, f, snap });
    }

    function applyResync(msg) {
      if (NET.side !== 2 || !msg.snap) return;
      const f = msg.f | 0;
      if (f < NET.syncFr - NET_KEEP + 2 || f >= NET.simFr) return;   // 再計算に必要な入力が残っていない
      NET.epoch = msg.e | 0;
      NET.myChk.clear(); NET.peerChk.clear();
      for (const k of [...NET.chkSnaps.keys()]) if (k >= f) NET.chkSnaps.delete(k);
      loadGameSnapshot(msg.snap);
      IS_ROLLBACK = 1;
      for (let g = f; g < NET.simFr; g++) runNetSimFrame(g);
      IS_ROLLBACK = 0;
      for (const k of [...NET.snaps.keys()]) if (k < NET.syncFr) NET.snaps.delete(k);
      NET.firstMismatchFr = -1;
      NET.resyncCount++;
    }

    function onSyncMsg(msg) {
      if (!NET.active || (msg.m | 0) !== (NET.mid | 0)) return;
      if (msg.t === 'chk') {
        if ((msg.e | 0) !== NET.epoch) return;
        NET.peerChk.set(msg.f | 0, msg.h >>> 0);
        checkDesync(msg.f | 0);
      } else if (msg.t === 'rs') {
        applyResync(msg);
      }
    }

    /* ---------------- 速度補正（フレームアドバンテージ） ----------------
       相手より先に進みすぎている側だけ、ごくわずかに進行を遅くして両者の進行を揃える。
       これをしないと「先行している側が頻繁に相手待ちで止まる＝カクつく/ラグい」状態になる。 */
    function updateNetPacing() {
      const owd = NET.rtt ? NET.rtt / 2 / STEP_MS : 0;
      const remoteNow = (NET.lastRemoteFr - NET.delay) + owd;
      const lead = NET.simFr - remoteNow;
      NET.lead += (lead - NET.lead) * 0.08;
      const over = NET.lead - 1.0;
      NET.slow = over > 0 ? Math.min(0.12, over * 0.03) : 0;
    }

    function update() {
      if (NET.active) {
        pumpLocalNetInputs();

        // (1) 先に巻き戻す。※以前は「確定→巻き戻し」の順で、確定で消えたスナップショットの
        //     次フレームから巻き戻していたため、予測ミスが修正されないまま残ってズレていた。
        if (NET.firstMismatchFr !== -1 && NET.firstMismatchFr < NET.simFr) {
          const rbFrom = Math.max(NET.firstMismatchFr, NET.syncFr);
          const snap = NET.snaps.get(rbFrom);
          if (snap) {
            NET.rbCount++;
            NET.lastRbFrames = NET.simFr - rbFrom;
            loadGameSnapshot(snap);
            IS_ROLLBACK = 1;
            for (let f = rbFrom; f < NET.simFr; f++) runNetSimFrame(f);
            IS_ROLLBACK = 0;
          }
        }
        NET.firstMismatchFr = -1;

        // (2) 巻き戻し済みの状態で、両者の入力が揃ったフレームを「確定」にする
        while (NET.syncFr < NET.simFr && NET.in1.has(NET.syncFr) && NET.in2.has(NET.syncFr)) {
          const f = NET.syncFr;
          if (f > 0 && f % CHK_INTERVAL === 0) recordCheckpoint(f);
          NET.predMap.delete(f);
          NET.snaps.delete(f);
          NET.in1.delete(f - NET_KEEP);
          NET.in2.delete(f - NET_KEEP);
          NET.syncFr++;
        }

        updateNetPacing();

        if (NET.simFr - NET.syncFr >= MAX_ROLLBACK_FRAMES) {
          NET.waitFrames++;
          NET.stalled = 1;
          return;
        }
        NET.waitFrames = 0;

        runNetSimFrame(NET.simFr);
        NET.simFr++;
        if (NET.side === 1 && NET.specCount > 0 && (++NET.specTick % 2 === 0)) {
          sendSpectateState();
        }
        return;
      }
      if (NET.spectate) return;

      if (LOCAL_VS.active) {
        if (typeof STORY !== 'undefined' && STORY.active && STORY.dlgOpen) {
          if (typeof pollStoryDlgPad === 'function') pollStoryDlgPad();
          return;
        }
        if (['vs1', 'neoModal', 'storyModal', 'storyEndModal', 'kcModal', 'visModal', 'ml', 'onl', 'tb', 'cl', 'fbModal', 'rankModal', 'tutModal'].some(id => { const el = $(id); return el && el.classList.contains('open'); })) {
          return;
        }
        if (ph === 2) {
          if (LOCAL_VS.resLockT > 0) LOCAL_VS.resLockT--;
          handleLocalVsResultPads();
          clearInp(I);
          clearInp(CI);
        } else {
          const pads = getConnectedPads();
          const useSwap = pads.length >= 2 && LOCAL_VS.swapPads;
          const pad1 = useSwap ? pads[1] : pads[0];
          const pad2 = useSwap ? pads[0] : pads[1];
          const slot1 = useSwap ? 1 : 0;
          const slot2 = useSwap ? 0 : 1;
          copyLocTo(I);
          if (LOCAL_VS.vsCpu) {
            if (pad1) mergePadToInp(pad1, slot1, I);
            clearInp(CI);
            if (ph === 0 && goT <= 48) {
              cpuLogic(E, P, CI, LOCAL_VS.cpuLv);
            }
          } else {
            copyLoc2To(CI);
            if (pads.length >= 2) {
              if (pad1) mergePadToInp(pad1, slot1, I);
              if (pad2) mergePadToInp(pad2, slot2, CI);
            } else if (pads.length === 1) {
              if (LOCAL_VS.assign === 1) mergePadToInp(pads[0], 0, I);
              else mergePadToInp(pads[0], 0, CI);
            }
          }
        }
      } else {
        if (TRN.recState === 1) {
          clearInp(I);
          const bits = packLocalBits(LOC);
          TRN.recData.push(bits);
          copyLocTo(CI);
          pushKeyLog(CI);
          if (TRN.recData.length >= 360) {
            stopRecordingAndPlay();
          }
        } else if (TRN.ctrl2P) {
          clearInp(I);
          copyLocTo(CI);
          pushKeyLog(CI);
        } else {
          copyLocTo(I);
          pushKeyLog(I);
          if (TRN.recState === 2 && TRN.recData.length > 0) {
            if (TRN.recWait > 0) {
              TRN.recWait--;
              clearInp(CI);
              TRN.prev2Rec = 0;
            } else {
              const bits = TRN.recData[TRN.recIdx++];
              applyBitsToInp(bits, TRN.prev2Rec, CI);
              TRN.prev2Rec = bits;
              if (TRN.recIdx >= TRN.recData.length) {
                if (TRN.recLoop) {
                  TRN.recIdx = 0;
                  TRN.recWait = 24;
                  TRN.prev2Rec = 0;
                } else {
                  TRN.recState = 0;
                  TRN.dummy = 0;
                  syncRecButtons();
                  syncTrainingMenuBtns();
                }
              }
            }
          } else if (TUT.active) {
            tutorialDummyAI(E, P, CI);
          } else {
            trainingDummyAI(E, P, CI);
          }
        }
      }

      advanceGameFrame();
    }

