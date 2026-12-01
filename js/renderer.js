/**
 * 2D Dünya & Karakter Çizici (HTML5 Canvas Renderer)
 * - 12 ayın her biri için dinamik gökyüzü, dağlar, ağaçlar, sokak lambaları ve hava durumu
 * - El ele tutuşmuş yürüyen 2 karakter (saç, atkı, adım animasyonu, göz kırpma, kalp partikülleri)
 * - Her ayda sergilenen 3 adet ışıklı galeri tablosu
 * - Ay sonu geçiş kapısı (Ay Kapısı) ve yılbaşı havai fişekleri
 */

window.WorldRenderer = (function () {
  function drawSky(ctx, w, h, month, time) {
    const p = month.palette;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.8);
    skyGrad.addColorStop(0, p.skyTop);
    skyGrad.addColorStop(0.55, p.skyMid);
    skyGrad.addColorStop(1, p.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Stars for night / twilight / dusk
    if (["night", "twilight", "dusk"].includes(month.timeOfDay)) {
      const starCount = month.timeOfDay === "night" ? 85 : 42;
      for (let i = 0; i < starCount; i++) {
        const sx = ((i * 173 + month.id * 59) % 1000) * 0.001 * w;
        const sy = ((i * 97 + month.id * 31) % 520) * 0.001 * h;
        const twinkle = 0.45 + 0.55 * Math.sin(time * 2.1 + i * 1.7);
        ctx.fillStyle = `rgba(255, 249, 224, ${twinkle * 0.85})`;
        const r = i % 5 === 0 ? 2.1 : 1.25;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Occasional shooting star in August & December
    if (month.id === 8 || month.id === 12) {
      const cycle = time % 5.5;
      if (cycle < 0.85) {
        const progress = cycle / 0.85;
        const sx = w * 0.25 + progress * w * 0.35;
        const sy = h * 0.12 + progress * h * 0.16;
        const alpha = Math.sin(progress * Math.PI);
        const grad = ctx.createLinearGradient(sx, sy, sx - 70, sy - 32);
        grad.addColorStop(0, `rgba(255, 252, 225, ${alpha})`);
        grad.addColorStop(1, "rgba(255, 252, 225, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 70, sy - 32);
        ctx.stroke();
      }
    }

    // Moon or Sun
    const celestialX = w * 0.78;
    const celestialY = h * 0.2;
    if (["night", "twilight", "dusk"].includes(month.timeOfDay)) {
      const halo = ctx.createRadialGradient(celestialX, celestialY, 10, celestialX, celestialY, 110);
      halo.addColorStop(0, "rgba(255, 244, 210, 0.42)");
      halo.addColorStop(1, "rgba(255, 244, 210, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(celestialX, celestialY, 110, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff6d8";
      ctx.beginPath();
      ctx.arc(celestialX, celestialY, 30, 0, Math.PI * 2);
      ctx.fill();

      if (month.id === 8 || month.id === 11) {
        ctx.fillStyle = p.skyTop;
        ctx.beginPath();
        ctx.arc(celestialX + 11, celestialY - 5, 27, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const sunHalo = ctx.createRadialGradient(celestialX, celestialY, 14, celestialX, celestialY, 140);
      sunHalo.addColorStop(0, "rgba(255, 245, 195, 0.78)");
      sunHalo.addColorStop(0.45, "rgba(255, 215, 140, 0.22)");
      sunHalo.addColorStop(1, "rgba(255, 215, 140, 0)");
      ctx.fillStyle = sunHalo;
      ctx.beginPath();
      ctx.arc(celestialX, celestialY, 140, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff5c2";
      ctx.beginPath();
      ctx.arc(celestialX, celestialY, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft rainbow in April
    if (month.id === 4) {
      const rColors = ["#ff8fab", "#ffc078", "#ffe066", "#8ce99a", "#74c0fc", "#b197fc"];
      ctx.save();
      ctx.globalAlpha = 0.28;
      rColors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(w * 0.45, h * 0.72, Math.min(w, h) * 0.48 - i * 7, Math.PI, 0);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Soft drifting clouds
    ctx.save();
    ctx.fillStyle =
      month.timeOfDay === "night"
        ? "rgba(255,255,255,0.05)"
        : "rgba(255,255,255,0.18)";
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 360 + time * (8 + i * 2)) % (w + 260)) - 130;
      const cy = h * (0.14 + (i % 3) * 0.08);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 78, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 42, cy - 8, 54, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 38, cy - 4, 46, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawParallaxHills(ctx, w, h, groundY, cameraX, month) {
    const p = month.palette;

    // Far hills
    ctx.fillStyle = p.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    const farOffset = -(cameraX * 0.16) % 600;
    for (let x = farOffset - 600; x <= w + 600; x += 300) {
      ctx.quadraticCurveTo(x + 150, groundY - 155, x + 300, groundY - 48);
    }
    ctx.lineTo(w, groundY);
    ctx.closePath();
    ctx.fill();

    // Near hills
    ctx.fillStyle = p.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    const nearOffset = -(cameraX * 0.34) % 480;
    for (let x = nearOffset - 480; x <= w + 480; x += 240) {
      ctx.quadraticCurveTo(x + 120, groundY - 98, x + 240, groundY - 26);
    }
    ctx.lineTo(w, groundY);
    ctx.closePath();
    ctx.fill();
  }

  function drawSeasonalTree(ctx, x, groundY, scale, month, time, index) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(scale, scale);

    if (month.season === "winter" || month.season === "newyear") {
      // Pine tree
      ctx.fillStyle = "#4d3629";
      ctx.fillRect(-7, -28, 14, 28);
      const treeCol = month.season === "newyear" ? "#194d3b" : "#1f3e52";
      for (let i = 0; i < 3; i++) {
        const topY = -148 + i * 32;
        const baseY = topY + 64;
        const hw = 30 + i * 16;
        ctx.fillStyle = treeCol;
        ctx.beginPath();
        ctx.moveTo(0, topY);
        ctx.lineTo(hw, baseY);
        ctx.lineTo(-hw, baseY);
        ctx.closePath();
        ctx.fill();

        if (month.season === "winter") {
          ctx.fillStyle = "rgba(235, 244, 255, 0.85)";
          ctx.beginPath();
          ctx.moveTo(0, topY);
          ctx.lineTo(hw * 0.44, topY + 26);
          ctx.lineTo(-hw * 0.44, topY + 26);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Festive ornaments on December trees!
      if (month.season === "newyear") {
        const cols = ["#ffd166", "#ff595e", "#72efdd", "#ff9ebb"];
        for (let k = 0; k < 8; k++) {
          const ox = ((k % 3) - 1) * (15 + Math.floor(k / 3) * 11);
          const oy = -112 + Math.floor(k / 3) * 32 + (k % 2) * 8;
          const pulse = 0.65 + 0.35 * Math.sin(time * 4 + k + index);
          ctx.fillStyle = cols[k % cols.length];
          ctx.globalAlpha = pulse;
          ctx.beginPath();
          ctx.arc(ox, oy, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        // Star topper
        ctx.fillStyle = "#ffe066";
        ctx.beginPath();
        ctx.arc(0, -153, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Deciduous storybook tree
      const sway = Math.sin(time * 1.4 + index) * 2.5;
      ctx.fillStyle = "#5c3d2e";
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(-5, -84);
      ctx.lineTo(5, -84);
      ctx.lineTo(8, 0);
      ctx.closePath();
      ctx.fill();

      let crownMain = "#4da365";
      let crownHi = "#73c282";
      if (month.season === "spring") {
        crownMain = index % 2 === 0 ? "#f497b6" : "#6ab87e";
        crownHi = index % 2 === 0 ? "#ffc2d4" : "#96d9a2";
      } else if (month.season === "autumn") {
        crownMain = index % 2 === 0 ? "#cf5c36" : "#d98b34";
        crownHi = index % 2 === 0 ? "#eb854f" : "#f2b857";
      }

      ctx.fillStyle = crownMain;
      ctx.beginPath();
      ctx.arc(sway, -108, 42, 0, Math.PI * 2);
      ctx.arc(-28 + sway, -92, 30, 0, Math.PI * 2);
      ctx.arc(28 + sway, -92, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = crownHi;
      ctx.beginPath();
      ctx.arc(-10 + sway, -118, 22, 0, Math.PI * 2);
      ctx.arc(16 + sway, -104, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLampPost(ctx, x, groundY, month, time) {
    ctx.save();
    ctx.translate(x, groundY);
    // Pole
    ctx.fillStyle = "#262a38";
    ctx.fillRect(-3.5, -165, 7, 165);
    ctx.fillRect(-9, -6, 18, 6);
    // Curved top arm
    ctx.strokeStyle = "#262a38";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -162);
    ctx.quadraticCurveTo(18, -176, 26, -158);
    ctx.stroke();

    // Warm light glow
    const flicker = 0.92 + 0.08 * Math.sin(time * 3.5 + x * 0.02);
    const glow = ctx.createRadialGradient(26, -150, 4, 26, -150, 95 * flicker);
    glow.addColorStop(0, "rgba(255, 240, 185, 0.92)");
    glow.addColorStop(0.35, month.palette.lampGlow);
    glow.addColorStop(1, "rgba(255, 220, 140, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(26, -150, 95 * flicker, 0, Math.PI * 2);
    ctx.fill();

    // Lantern glass
    ctx.fillStyle = "#fff5cc";
    ctx.beginPath();
    ctx.roundRect(19, -158, 14, 18, 4);
    ctx.fill();
    ctx.fillStyle = "#262a38";
    ctx.beginPath();
    ctx.moveTo(16, -158);
    ctx.lineTo(26, -166);
    ctx.lineTo(36, -158);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFairyLights(ctx, lamps, groundY, cameraX, w, time) {
    ctx.save();
    const lightCols = ["#ffe066", "#ff9ebb", "#72efdd", "#fff3b0"];
    for (let i = 0; i < lamps.length - 1; i++) {
      const x1 = lamps[i] - cameraX + 26;
      const x2 = lamps[i + 1] - cameraX + 26;
      if (x2 < -60 || x1 > w + 60) continue;
      const y1 = groundY - 155;
      const midX = (x1 + x2) / 2;
      const sagY = y1 + 38;

      ctx.strokeStyle = "rgba(40, 45, 65, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(midX, sagY, x2, y1);
      ctx.stroke();

      const bulbs = 11;
      for (let b = 1; b < bulbs; b++) {
        const t = b / bulbs;
        const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
        const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * sagY + t * t * y1;
        const glowAlpha = 0.55 + 0.45 * Math.sin(time * 4 + b + i * 2);
        const col = lightCols[(b + i) % lightCols.length];

        ctx.fillStyle = col;
        ctx.globalAlpha = glowAlpha * 0.35;
        ctx.beginPath();
        ctx.arc(bx, by + 3, 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(bx, by + 3, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawGround(ctx, w, h, groundY, cameraX, month) {
    const p = month.palette;
    const gGrad = ctx.createLinearGradient(0, groundY, 0, h);
    gGrad.addColorStop(0, p.groundTop);
    gGrad.addColorStop(1, p.groundBottom);
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, groundY, w, h - groundY);

    // Cozy cobblestone / garden walkway strip
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.fillRect(0, groundY + 4, w, 18);

    const tileOffset = -(cameraX % 72);
    ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
    for (let tx = tileOffset - 72; tx < w + 72; tx += 72) {
      ctx.beginPath();
      ctx.roundRect(tx + 6, groundY + 8, 56, 10, 5);
      ctx.fill();
    }

    // Little grass tufts or snow drifts along the edge
    const tuftOffset = -(cameraX % 110);
    for (let gx = tuftOffset - 110; gx < w + 110; gx += 110) {
      if (month.season === "winter" || month.season === "newyear") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
        ctx.beginPath();
        ctx.ellipse(gx + 30, groundY + 2, 26, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (month.season === "spring") {
        // Tiny flowers
        ctx.fillStyle = "#fff5d6";
        ctx.beginPath();
        ctx.arc(gx + 22, groundY - 2, 3, 0, Math.PI * 2);
        ctx.arc(gx + 65, groundY - 3, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ff8fab";
        ctx.beginPath();
        ctx.arc(gx + 44, groundY - 2, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (month.season === "autumn") {
        // Fallen leaves on path
        ctx.fillStyle = "#e07a38";
        ctx.beginPath();
        ctx.ellipse(gx + 34, groundY + 12, 6, 3, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f2b857";
        ctx.beginPath();
        ctx.ellipse(gx + 76, groundY + 16, 5, 2.5, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawPaintingFrame(ctx, screenX, groundY, painting, index, isNear, isViewed, time) {
    ctx.save();
    ctx.translate(screenX, groundY);

    const frameW = 148;
    const frameH = 108;
    const frameCenterY = -126;

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 4, 62, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden / Brass gallery easel legs
    ctx.strokeStyle = "#4d3222";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.lineTo(-28, frameCenterY + frameH / 2 - 4);
    ctx.moveTo(46, 0);
    ctx.lineTo(28, frameCenterY + frameH / 2 - 4);
    ctx.moveTo(0, -8);
    ctx.lineTo(0, frameCenterY - frameH / 2 - 14);
    ctx.stroke();

    // Spotlight overhead glow
    const spotRadius = isNear ? 128 : 96;
    const spotGrad = ctx.createRadialGradient(
      0,
      frameCenterY - frameH / 2 - 16,
      5,
      0,
      frameCenterY,
      spotRadius
    );
    spotGrad.addColorStop(0, isNear ? "rgba(255, 232, 165, 0.65)" : "rgba(255, 232, 165, 0.32)");
    spotGrad.addColorStop(1, "rgba(255, 232, 165, 0)");
    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.arc(0, frameCenterY, spotRadius, 0, Math.PI * 2);
    ctx.fill();

    // Top gallery lamp bar
    ctx.fillStyle = "#d4a853";
    ctx.beginPath();
    ctx.roundRect(-24, frameCenterY - frameH / 2 - 19, 48, 7, 3.5);
    ctx.fill();

    // Ornate golden outer frame
    const hoverLift = isNear ? Math.sin(time * 4) * 2.5 - 3 : 0;
    ctx.translate(0, hoverLift);

    const frameGrad = ctx.createLinearGradient(-frameW / 2, frameCenterY - frameH / 2, frameW / 2, frameCenterY + frameH / 2);
    frameGrad.addColorStop(0, "#f2cf7e");
    frameGrad.addColorStop(0.5, "#b88635");
    frameGrad.addColorStop(1, "#e8c068");

    ctx.fillStyle = frameGrad;
    ctx.shadowColor = isNear ? "rgba(255, 215, 115, 0.7)" : "rgba(0, 0, 0, 0.35)";
    ctx.shadowBlur = isNear ? 20 : 10;
    ctx.beginPath();
    ctx.roundRect(-frameW / 2 - 9, frameCenterY - frameH / 2 - 9, frameW + 18, frameH + 18, 8);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Cream museum mat border
    ctx.fillStyle = "#faf3e6";
    ctx.beginPath();
    ctx.roundRect(-frameW / 2 - 2, frameCenterY - frameH / 2 - 2, frameW + 4, frameH + 4, 3);
    ctx.fill();

    // Draw painting image or fallback artwork (aspect-fill cover)
    const entry = window.ArtworkManager.getEntry(painting.id);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-frameW / 2 + 2, frameCenterY - frameH / 2 + 2, frameW - 4, frameH - 4);
    ctx.clip();

    if (entry && entry.source) {
      const src = entry.source;
      const sw = src.naturalWidth || src.width;
      const sh = src.naturalHeight || src.height;
      const targetW = frameW - 4;
      const targetH = frameH - 4;
      const scale = Math.max(targetW / sw, targetH / sh);
      const dw = sw * scale;
      const dh = sh * scale;
      ctx.drawImage(
        src,
        -dw / 2,
        frameCenterY - dh / 2,
        dw,
        dh
      );
    }
    ctx.restore();

    // Small brass plaque below frame
    ctx.fillStyle = "#2b2019";
    ctx.beginPath();
    ctx.roundRect(-42, frameCenterY + frameH / 2 + 13, 84, 18, 4);
    ctx.fill();
    ctx.strokeStyle = "#d4a853";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = "#f7dfa4";
    ctx.font = "600 10.5px 'Quicksand', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`Tablo ${index + 1}`, 0, frameCenterY + frameH / 2 + 22);

    // Viewed golden heart-star badge
    if (isViewed) {
      ctx.save();
      ctx.translate(frameW / 2 + 4, frameCenterY - frameH / 2 - 6);
      ctx.fillStyle = "#ff6b8b";
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff5d6";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText("♥", 0, 1);
      ctx.restore();
    }

    // Special ribbon badge if this painting is a milestone (8 Nisan, 29 Eylül, 30 Ekim)
    if (painting.isSpecial && painting.specialBadge) {
      ctx.save();
      ctx.font = "700 11.5px 'Quicksand', sans-serif";
      const bw = ctx.measureText(painting.specialBadge).width + 20;
      const by = frameCenterY - frameH / 2 - 22;
      const bGrad = ctx.createLinearGradient(-bw / 2, by - 11, bw / 2, by + 11);
      bGrad.addColorStop(0, "#ff758f");
      bGrad.addColorStop(1, "#f5c96c");
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, by - 11, bw, 22, 11);
      ctx.fill();
      ctx.strokeStyle = "#fff6dc";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = "#221324";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(painting.specialBadge, 0, by + 0.5);
      ctx.restore();
    }

    // Floating prompt when couple is near
    if (isNear) {
      const py = frameCenterY - frameH / 2 - (painting.isSpecial ? 54 : 42) + Math.sin(time * 5) * 4;
      const label = isViewed ? "Tekrar İncele [E]" : "Tabloya Bak [E]";
      ctx.font = "700 12.5px 'Quicksand', sans-serif";
      const tw = ctx.measureText(label).width + 26;
      ctx.fillStyle = "rgba(22, 18, 34, 0.88)";
      ctx.beginPath();
      ctx.roundRect(-tw / 2, py - 14, tw, 28, 14);
      ctx.fill();
      ctx.strokeStyle = "#ffd97d";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#fff4d2";
      ctx.fillText(label, 0, py + 0.5);
    }

    ctx.restore();

    // Return clickable screen bounds
    return {
      x: screenX - frameW / 2 - 12,
      y: groundY + frameCenterY - frameH / 2 - 12,
      w: frameW + 24,
      h: frameH + 34,
    };
  }

  function drawMonthGate(ctx, screenX, groundY, month, allViewed, isNear, time) {
    ctx.save();
    ctx.translate(screenX, groundY);

    // Ethereal portal glow behind arch
    const pulse = 0.8 + 0.2 * Math.sin(time * 3);
    const gateGlow = ctx.createRadialGradient(0, -105, 10, 0, -105, 115 * pulse);
    gateGlow.addColorStop(
      0,
      allViewed ? "rgba(255, 224, 130, 0.65)" : "rgba(180, 200, 255, 0.25)"
    );
    gateGlow.addColorStop(1, "rgba(255, 224, 130, 0)");
    ctx.fillStyle = gateGlow;
    ctx.beginPath();
    ctx.arc(0, -105, 115 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Archway pillars & curve
    ctx.strokeStyle = month.season === "newyear" ? "#f2cf7e" : "#dcd6cc";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-64, 0);
    ctx.lineTo(-64, -125);
    ctx.arc(0, -125, 64, Math.PI, 0);
    ctx.lineTo(64, 0);
    ctx.stroke();

    // Inner glowing trim
    ctx.strokeStyle = allViewed ? "#ffe07d" : "rgba(255,255,255,0.4)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-54, -4);
    ctx.lineTo(-54, -125);
    ctx.arc(0, -125, 54, Math.PI, 0);
    ctx.lineTo(54, -4);
    ctx.stroke();

    // Decorative twinkling lights around arch
    const bulbCols = ["#ffe066", "#ff9ebb", "#72efdd"];
    for (let i = 0; i <= 10; i++) {
      const ang = Math.PI + (i / 10) * Math.PI;
      const bx = Math.cos(ang) * 64;
      const by = -125 + Math.sin(ang) * 64;
      const a = 0.55 + 0.45 * Math.sin(time * 4.5 + i);
      ctx.fillStyle = bulbCols[i % bulbCols.length];
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Sign plaque on top of arch
    const nextLabel = month.id === 12 ? "★ YILBAŞI FİNALİ ★" : `${month.name} Sonu →`;
    ctx.font = "700 13px 'Quicksand', sans-serif";
    const sw = ctx.measureText(nextLabel).width + 28;
    ctx.fillStyle = "rgba(24, 19, 38, 0.9)";
    ctx.beginPath();
    ctx.roundRect(-sw / 2, -214, sw, 28, 14);
    ctx.fill();
    ctx.strokeStyle = allViewed ? "#ffd97d" : "rgba(255,255,255,0.45)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = allViewed ? "#ffe599" : "#dce4f5";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(nextLabel, 0, -200);

    // Prompt if near
    if (isNear) {
      const py = -246 + Math.sin(time * 5) * 4;
      const totalCount = month.paintings.length;
      const msg = allViewed
        ? month.id === 12
          ? "Yılbaşı Sürprizini Aç [E]"
          : "Ayı Tamamla & Sözü Oku [E]"
        : `Önce ${totalCount} Tabloya Bak (veya [E])`;
      const mw = ctx.measureText(msg).width + 26;
      ctx.fillStyle = "rgba(20, 15, 32, 0.9)";
      ctx.beginPath();
      ctx.roundRect(-mw / 2, py - 14, mw, 28, 14);
      ctx.fill();
      ctx.strokeStyle = allViewed ? "#ff9ebb" : "#a5b4fc";
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.fillText(msg, 0, py + 0.5);
    }

    ctx.restore();
  }

  /**
   * El Ele Tutuşmuş Esra & Alihan (Detaylı 2D İllüstrasyon & Animasyon)
   * - Esra: Ortadan ayrık uzun dalgalı kumral saç, yeşil gözler, ince halka küpe, şık kaban
   * - Alihan: Yana taranmış siyah saç, ince yuvarlak metal gözlük, kahverengi gözler, kısa sakal & bıyık, şık palto
   */
  function drawCouple(ctx, screenX, groundY, player, month, time, coupleCfg) {
    ctx.save();
    ctx.translate(screenX, groundY);

    // Slightly larger scale so faces, eyes, glasses, and hair details really shine!
    const S = 1.24;
    ctx.scale(S, S);

    const isMoving = Math.abs(player.vx) > 6;
    const walkPhase = player.walkCycle;
    const bob1 = isMoving ? Math.abs(Math.sin(walkPhase)) * -3.6 : Math.sin(time * 2.1) * -1.1;
    const bob2 = isMoving ? Math.abs(Math.sin(walkPhase + 0.45)) * -3.6 : Math.sin(time * 2.1 + 0.5) * -1.1;
    const dir = player.facing; // 1 = right, -1 = left
    const winterScarf = month.season === "winter" || month.season === "newyear" || month.id === 11;
    const lean = isMoving ? dir * 0.035 : 0;

    // Glance fondly at each other occasionally when standing still
    const glanceAtPartner = !isMoving && !player.nearPainting && Math.sin(time * 0.65) > 0.55;

    // Ground soft shadow under couple
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 3.5, 48, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const p1X = -25; // Esra (left)
    const p2X = 25;  // Alihan (right)

    // Helper for detailed expressive anime/storybook eyes
    const drawExpressiveEyes = (headY, eyeColor, eyeLookX, blink, isFemale) => {
      const eyeY = headY + 0.8;
      [-5.2, 5.2].forEach((ex, idx) => {
        const cx = ex + eyeLookX * 0.65;
        if (blink) {
          ctx.strokeStyle = "#261a18";
          ctx.lineWidth = 1.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(cx, eyeY + 0.6, 2.7, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        } else {
          // Soft white sclera
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.ellipse(cx, eyeY, isFemale ? 3.2 : 2.9, isFemale ? 2.5 : 2.2, 0, 0, Math.PI * 2);
          ctx.fill();

          // Colored iris (green for Esra, warm brown for Alihan)
          const irisX = cx + eyeLookX * 0.28;
          ctx.fillStyle = eyeColor;
          ctx.beginPath();
          ctx.arc(irisX, eyeY + 0.1, isFemale ? 2.05 : 1.9, 0, Math.PI * 2);
          ctx.fill();

          // Subtle luminous inner ring for green eyes
          if (isFemale) {
            ctx.fillStyle = "#95b076";
            ctx.beginPath();
            ctx.arc(irisX, eyeY + 0.35, 1.25, 0, Math.PI * 2);
            ctx.fill();
          }

          // Dark pupil
          ctx.fillStyle = "#181316";
          ctx.beginPath();
          ctx.arc(irisX, eyeY + 0.1, 0.95, 0, Math.PI * 2);
          ctx.fill();

          // Specular eye sparkle
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(irisX - 0.7, eyeY - 0.7, 0.72, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(irisX + 0.6, eyeY + 0.7, 0.35, 0, Math.PI * 2);
          ctx.fill();

          // Upper lash line
          ctx.strokeStyle = "#22181a";
          ctx.lineWidth = isFemale ? 1.55 : 1.25;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.ellipse(cx, eyeY - 0.3, isFemale ? 3.3 : 3.0, isFemale ? 2.3 : 2.0, 0, Math.PI * 1.08, Math.PI * 1.92);
          ctx.stroke();

          // Delicate outer eyelash flick for Esra
          if (isFemale) {
            const side = idx === 0 ? -1 : 1;
            ctx.beginPath();
            ctx.moveTo(cx + side * 3.1, eyeY - 0.7);
            ctx.lineTo(cx + side * 4.2, eyeY - 1.5);
            ctx.stroke();
          }
        }
      });
    };

    // === DRAW ESRA (LEFT) ===
    const drawEsra = () => {
      const cfg = coupleCfg.partner1;
      ctx.save();
      ctx.translate(p1X, bob1);
      ctx.rotate(lean);

      const legSwing = isMoving ? Math.sin(walkPhase) * 9.5 : 0;
      const armSwing = isMoving ? -Math.sin(walkPhase) * 6.5 : 0;
      const hairSway = (isMoving ? -dir * 4.5 : 0) + Math.sin(time * 2.4) * 2.0;
      const headY = -69;

      // 1. Flowing back kumral hair (wavy past shoulders)
      const backHairGrad = ctx.createLinearGradient(0, headY - 12, 0, headY + 42);
      backHairGrad.addColorStop(0, cfg.hairColor);
      backHairGrad.addColorStop(0.55, "#5c4031");
      backHairGrad.addColorStop(1, "#3d291f");
      ctx.fillStyle = backHairGrad;
      ctx.beginPath();
      ctx.moveTo(-15, headY - 6);
      ctx.bezierCurveTo(-22 + hairSway * 0.4, headY + 12, -23 + hairSway, headY + 28, -16 + hairSway, headY + 42);
      ctx.quadraticCurveTo(-6 + hairSway * 0.8, headY + 45, 0 + hairSway * 0.7, headY + 40);
      ctx.quadraticCurveTo(8 + hairSway * 0.8, headY + 45, 16 + hairSway * 0.8, headY + 41);
      ctx.bezierCurveTo(22 + hairSway * 0.6, headY + 26, 21 + hairSway * 0.3, headY + 10, 15, headY - 6);
      ctx.closePath();
      ctx.fill();

      // Soft wavy kumral hair highlight streaks on back hair
      ctx.strokeStyle = cfg.hairHighlight;
      ctx.lineWidth = 2.1;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(-13, headY + 8);
      ctx.quadraticCurveTo(-17 + hairSway * 0.6, headY + 22, -12 + hairSway * 0.9, headY + 36);
      ctx.moveTo(13, headY + 8);
      ctx.quadraticCurveTo(16 + hairSway * 0.5, headY + 22, 11 + hairSway * 0.8, headY + 35);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // 2. Legs & cute boots
      ctx.strokeStyle = cfg.pantsColor;
      ctx.lineWidth = 6.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-3.5, -24);
      ctx.lineTo(-3.5 - legSwing, -3.5);
      ctx.moveTo(3.5, -24);
      ctx.lineTo(3.5 + legSwing, -3.5);
      ctx.stroke();

      ctx.fillStyle = "#2b1d24";
      ctx.beginPath();
      ctx.ellipse(-3.5 - legSwing + dir * 2, -2.2, 5.8, 3.3, 0, 0, Math.PI * 2);
      ctx.ellipse(3.5 + legSwing + dir * 2, -2.2, 5.8, 3.3, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3. Chic tailored A-line coat / dress
      const coatGrad = ctx.createLinearGradient(-14, -54, 14, -18);
      coatGrad.addColorStop(0, cfg.coatColor);
      coatGrad.addColorStop(1, cfg.coatAccent);
      ctx.fillStyle = coatGrad;
      const skirtSway = isMoving ? -dir * 2.5 : 0;
      ctx.beginPath();
      ctx.moveTo(-10.5, -52);
      ctx.quadraticCurveTo(0, -55, 10.5, -52);
      ctx.quadraticCurveTo(13, -38, 16.5 + skirtSway, -18);
      ctx.quadraticCurveTo(0 + skirtSway * 0.5, -15, -16.5 + skirtSway, -18);
      ctx.quadraticCurveTo(-13, -38, -10.5, -52);
      ctx.closePath();
      ctx.fill();

      // Coat lapel & belt accent
      ctx.fillStyle = "rgba(255, 240, 232, 0.25)";
      ctx.fillRect(-10.5, -37, 21, 3.2);
      ctx.fillStyle = "#f2cf7e";
      ctx.beginPath();
      ctx.arc(0, -35.4, 1.8, 0, Math.PI * 2);
      ctx.arc(0, -43, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Outer left swinging arm
      ctx.strokeStyle = cfg.coatColor;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-10, -47);
      ctx.lineTo(-14.5 + armSwing * 0.55, -29);
      ctx.stroke();
      ctx.fillStyle = cfg.skinColor;
      ctx.beginPath();
      ctx.arc(-14.5 + armSwing * 0.55, -28.5, 3.1, 0, Math.PI * 2);
      ctx.fill();

      // Neck
      ctx.fillStyle = "#ebd0bf";
      ctx.fillRect(-3.2, -59, 6.4, 8);

      // Cozy cream scarf (winter/late autumn)
      if (winterScarf) {
        ctx.fillStyle = cfg.scarfColor;
        ctx.beginPath();
        ctx.roundRect(-11.5, -56, 23, 8.5, 4.5);
        ctx.fill();
        const tailSway = (isMoving ? -dir * 6 : 0) + Math.sin(time * 3.8) * 2;
        ctx.beginPath();
        ctx.moveTo(-7, -50);
        ctx.lineTo(-11 + tailSway, -34);
        ctx.lineTo(-4 + tailSway, -34);
        ctx.lineTo(-1.5, -50);
        ctx.closePath();
        ctx.fill();
      }

      // 4. Subtle silver hoop earrings (from photo!)
      if (cfg.earrings) {
        ctx.strokeStyle = "#e6ebf5";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(-13.2, headY + 5.5, 3.2, 0, Math.PI * 2);
        ctx.arc(13.2, headY + 5.5, 3.2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 5. Face (soft oval heart shape)
      const faceGrad = ctx.createRadialGradient(-2, headY - 3, 2, 0, headY, 15.5);
      faceGrad.addColorStop(0, "#fff0e6");
      faceGrad.addColorStop(1, cfg.skinColor);
      ctx.fillStyle = faceGrad;
      ctx.beginPath();
      ctx.ellipse(0, headY + 0.5, 13.5, 14.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // 6. Eyes, eyebrows, blush, rose lips
      const blink = Math.sin(time * 0.92 + 0.7) > 0.985;
      const eyeLookX = glanceAtPartner ? 2.4 : player.nearPainting ? 0 : dir * 1.9;

      // Neat arched eyebrows
      ctx.strokeStyle = "#3f2b21";
      ctx.lineWidth = 1.45;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-8.2 + eyeLookX * 0.4, headY - 3.6);
      ctx.quadraticCurveTo(-5.2 + eyeLookX * 0.4, headY - 4.9, -2.4 + eyeLookX * 0.4, headY - 3.9);
      ctx.moveTo(2.4 + eyeLookX * 0.4, headY - 3.9);
      ctx.quadraticCurveTo(5.2 + eyeLookX * 0.4, headY - 4.9, 8.2 + eyeLookX * 0.4, headY - 3.6);
      ctx.stroke();

      drawExpressiveEyes(headY, cfg.eyeColor, eyeLookX, blink, true);

      // Soft rosy cheeks
      ctx.fillStyle = "rgba(242, 128, 145, 0.34)";
      ctx.beginPath();
      ctx.ellipse(-7.8 + eyeLookX * 0.3, headY + 4.8, 3.3, 1.9, 0, 0, Math.PI * 2);
      ctx.ellipse(7.8 + eyeLookX * 0.3, headY + 4.8, 3.3, 1.9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle rose-berry smile (matching her photo!)
      ctx.strokeStyle = cfg.lipColor;
      ctx.lineWidth = 1.9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(eyeLookX * 0.4, headY + 5.6, 3.3, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();

      // 7. Center-parted kumral front crown & feathered face-framing waves
      ctx.fillStyle = cfg.hairColor;
      // Left parted wave
      ctx.beginPath();
      ctx.moveTo(0, headY - 14.5);
      ctx.bezierCurveTo(-9, headY - 16, -16.5, headY - 9, -15.5, headY + 3);
      ctx.bezierCurveTo(-15.5, headY + 12, -14 + hairSway * 0.35, headY + 21, -11.5 + hairSway * 0.4, headY + 27);
      ctx.bezierCurveTo(-10.5, headY + 15, -11, headY + 2, -9.8, headY - 4);
      ctx.quadraticCurveTo(-5, headY - 10, 0, headY - 11.2);
      ctx.closePath();
      ctx.fill();

      // Right parted wave
      ctx.beginPath();
      ctx.moveTo(0, headY - 14.5);
      ctx.bezierCurveTo(9, headY - 16, 16.5, headY - 9, 15.5, headY + 3);
      ctx.bezierCurveTo(15.5, headY + 12, 14 + hairSway * 0.35, headY + 21, 11.5 + hairSway * 0.4, headY + 27);
      ctx.bezierCurveTo(10.5, headY + 15, 11, headY + 2, 9.8, headY - 4);
      ctx.quadraticCurveTo(5, headY - 10, 0, headY - 11.2);
      ctx.closePath();
      ctx.fill();

      // Glossy kumral crown highlight arcs
      ctx.strokeStyle = cfg.hairHighlight;
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(-6, headY - 8.5, 5.5, Math.PI * 1.15, Math.PI * 1.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(6, headY - 8.5, 5.5, Math.PI * 1.35, Math.PI * 1.85);
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    // === DRAW ALIHAN (RIGHT) ===
    const drawAlihan = () => {
      const cfg = coupleCfg.partner2;
      ctx.save();
      ctx.translate(p2X, bob2);
      ctx.rotate(lean);

      const legSwing = isMoving ? Math.sin(walkPhase + 0.5) * 9.5 : 0;
      const armSwing = isMoving ? -Math.sin(walkPhase + 0.5) * 6.5 : 0;
      const headY = -76;

      // 1. Legs & sleek dark shoes
      ctx.strokeStyle = cfg.pantsColor;
      ctx.lineWidth = 7.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-4, -26);
      ctx.lineTo(-4 - legSwing, -3.5);
      ctx.moveTo(4, -26);
      ctx.lineTo(4 + legSwing, -3.5);
      ctx.stroke();

      ctx.fillStyle = "#14161c";
      ctx.beginPath();
      ctx.ellipse(-4 - legSwing + dir * 2.2, -2.2, 6.5, 3.5, 0, 0, Math.PI * 2);
      ctx.ellipse(4 + legSwing + dir * 2.2, -2.2, 6.5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Tailored dark coat / jacket
      const coatGrad = ctx.createLinearGradient(-14, -58, 14, -22);
      coatGrad.addColorStop(0, cfg.coatColor);
      coatGrad.addColorStop(1, cfg.coatAccent);
      ctx.fillStyle = coatGrad;
      ctx.beginPath();
      ctx.roundRect(-13.5, -58, 27, 35, 7);
      ctx.fill();

      // White shirt V-collar & subtle dark tie/lapel touch (matching his sharp look!)
      ctx.fillStyle = cfg.shirtColor || "#f5f6fa";
      ctx.beginPath();
      ctx.moveTo(-5.5, -58);
      ctx.lineTo(5.5, -58);
      ctx.lineTo(0, -45);
      ctx.closePath();
      ctx.fill();

      // Coat lapels
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6.5, -57);
      ctx.lineTo(-1, -44);
      ctx.moveTo(6.5, -57);
      ctx.lineTo(1, -44);
      ctx.stroke();

      // Outer right swinging arm
      ctx.strokeStyle = cfg.coatColor;
      ctx.lineWidth = 6.6;
      ctx.beginPath();
      ctx.moveTo(11.5, -52);
      ctx.lineTo(16 + armSwing * 0.55, -32);
      ctx.stroke();
      ctx.fillStyle = cfg.skinColor;
      ctx.beginPath();
      ctx.arc(16 + armSwing * 0.55, -31.5, 3.3, 0, Math.PI * 2);
      ctx.fill();

      // Neck
      ctx.fillStyle = "#d9a986";
      ctx.fillRect(-3.8, -64, 7.6, 8);

      // Cozy scarf in winter/late autumn
      if (winterScarf) {
        ctx.fillStyle = cfg.scarfColor;
        ctx.beginPath();
        ctx.roundRect(-12, -61, 24, 8.5, 4.5);
        ctx.fill();
        const tailSway = (isMoving ? -dir * 6 : 0) + Math.sin(time * 3.8 + 1.2) * 2;
        ctx.beginPath();
        ctx.moveTo(4, -55);
        ctx.lineTo(8 + tailSway, -38);
        ctx.lineTo(15 + tailSway, -38);
        ctx.lineTo(10, -55);
        ctx.closePath();
        ctx.fill();
      }

      // 3. Ears
      ctx.fillStyle = "#dfa987";
      ctx.beginPath();
      ctx.ellipse(-13.8, headY + 1.5, 2.5, 3.8, 0, 0, Math.PI * 2);
      ctx.ellipse(13.8, headY + 1.5, 2.5, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // 4. Face (structured warm skin tone)
      const faceGrad = ctx.createRadialGradient(-2, headY - 4, 2, 0, headY, 16);
      faceGrad.addColorStop(0, "#f5cfb1");
      faceGrad.addColorStop(1, cfg.skinColor);
      ctx.fillStyle = faceGrad;
      ctx.beginPath();
      ctx.ellipse(0, headY + 0.5, 13.8, 15.0, 0, 0, Math.PI * 2);
      ctx.fill();

      // 5. Neat short beard & mustache (matching his photo!)
      if (cfg.beard) {
        ctx.fillStyle = cfg.beardColor || "rgba(24, 20, 22, 0.56)";
        // Jawline & chin beard contour
        ctx.beginPath();
        ctx.moveTo(-12.6, headY + 3.5);
        ctx.quadraticCurveTo(-12.2, headY + 12.2, 0, headY + 15.6);
        ctx.quadraticCurveTo(12.2, headY + 12.2, 12.6, headY + 3.5);
        ctx.quadraticCurveTo(10.5, headY + 10.2, 0, headY + 11.4);
        ctx.quadraticCurveTo(-10.5, headY + 10.2, -12.6, headY + 3.5);
        ctx.closePath();
        ctx.fill();

        // Chin beard fill & mustache
        ctx.beginPath();
        ctx.ellipse(0, headY + 12.4, 5.2, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-4.8, headY + 6.9);
        ctx.quadraticCurveTo(0, headY + 4.9, 4.8, headY + 6.9);
        ctx.quadraticCurveTo(0, headY + 7.4, -4.8, headY + 6.9);
        ctx.closePath();
        ctx.fill();
      }

      // 6. Expressive thick dark eyebrows & brown eyes
      const blink = Math.sin(time * 0.88 + 2.3) > 0.985;
      const eyeLookX = glanceAtPartner ? -2.4 : player.nearPainting ? 0 : dir * 1.9;

      ctx.strokeStyle = "#1b171a";
      ctx.lineWidth = 2.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-8.8 + eyeLookX * 0.4, headY - 3.8);
      ctx.quadraticCurveTo(-5.3 + eyeLookX * 0.4, headY - 4.8, -2.0 + eyeLookX * 0.4, headY - 3.9);
      ctx.moveTo(2.0 + eyeLookX * 0.4, headY - 3.9);
      ctx.quadraticCurveTo(5.3 + eyeLookX * 0.4, headY - 4.8, 8.8 + eyeLookX * 0.4, headY - 3.8);
      ctx.stroke();

      drawExpressiveEyes(headY, cfg.eyeColor, eyeLookX, blink, false);

      // Warm smile
      ctx.strokeStyle = "#8a4d42";
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(eyeLookX * 0.35, headY + 7.2, 3.0, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();

      // 7. Signature Thin Round Metal Glasses (from photo!)
      if (cfg.glasses) {
        const gx = eyeLookX * 0.55;
        const gy = headY + 1.0;
        // Subtle lens tint & sheen
        ctx.fillStyle = "rgba(225, 240, 255, 0.14)";
        ctx.beginPath();
        ctx.arc(-5.3 + gx, gy, 4.7, 0, Math.PI * 2);
        ctx.arc(5.3 + gx, gy, 4.7, 0, Math.PI * 2);
        ctx.fill();

        // Thin silver wire rims
        ctx.strokeStyle = "#cfd6e3";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(-5.3 + gx, gy, 4.7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(5.3 + gx, gy, 4.7, 0, Math.PI * 2);
        ctx.stroke();

        // Nose bridge & side arms
        ctx.beginPath();
        ctx.moveTo(-0.6 + gx, gy - 0.5);
        ctx.quadraticCurveTo(gx, gy - 1.5, 0.6 + gx, gy - 0.5);
        ctx.moveTo(-10.0 + gx, gy - 0.5);
        ctx.lineTo(-13.2, gy - 0.8);
        ctx.moveTo(10.0 + gx, gy - 0.5);
        ctx.lineTo(13.2, gy - 0.8);
        ctx.stroke();

        // Tiny diagonal glass reflection glint
        ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-7.3 + gx, gy - 2.3);
        ctx.lineTo(-5.8 + gx, gy - 0.8);
        ctx.moveTo(3.3 + gx, gy - 2.3);
        ctx.lineTo(4.8 + gx, gy - 0.8);
        ctx.stroke();
      }

      // 8. Styled voluminous side-parted jet black hair (from photo!)
      ctx.fillStyle = cfg.hairColor;
      ctx.beginPath();
      // Tapered sides + full swept crown
      ctx.moveTo(-13.8, headY - 1);
      ctx.bezierCurveTo(-15.5, headY - 12, -10, headY - 19.5, 1, headY - 19.2);
      ctx.bezierCurveTo(11.5, headY - 19, 15.8, headY - 12.5, 13.8, headY - 1);
      ctx.lineTo(12.2, headY - 4);
      ctx.quadraticCurveTo(11, headY - 11.5, 3, headY - 11.8);
      ctx.quadraticCurveTo(-5, headY - 12.5, -11.5, headY - 6.5);
      ctx.closePath();
      ctx.fill();

      // Soft swept top volume lock
      ctx.beginPath();
      ctx.ellipse(2, headY - 15.2, 10.5, 5.2, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Glossy sheen highlight on black hair
      ctx.strokeStyle = cfg.hairHighlight || "#3d4252";
      ctx.lineWidth = 2.0;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(2.5, headY - 12.5, 7.5, Math.PI * 1.15, Math.PI * 1.75);
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    drawEsra();
    drawAlihan();

    // === JOINED HANDS (EL ELE TUTUŞMUŞ KOLLAR) ===
    const handX = 0;
    const handY = -32 + (bob1 + bob2) * 0.5 + Math.sin(walkPhase) * (isMoving ? 1.8 : 0.4);

    // Esra inner arm reaching right to clasp hands
    ctx.strokeStyle = coupleCfg.partner1.coatColor;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(p1X + 9.5, -47 + bob1);
    ctx.quadraticCurveTo(p1X + 16, handY + 2, handX - 2.5, handY);
    ctx.stroke();

    // Alihan inner arm reaching left to clasp hands
    ctx.strokeStyle = coupleCfg.partner2.coatColor;
    ctx.lineWidth = 6.6;
    ctx.beginPath();
    ctx.moveTo(p2X - 10.5, -52 + bob2);
    ctx.quadraticCurveTo(p2X - 16, handY + 2, handX + 2.5, handY);
    ctx.stroke();

    // Warmly clasped hands
    ctx.fillStyle = coupleCfg.partner1.skinColor;
    ctx.beginPath();
    ctx.arc(handX - 2.2, handY, 4.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = coupleCfg.partner2.skinColor;
    ctx.beginPath();
    ctx.arc(handX + 2.2, handY + 0.5, 4.1, 0, Math.PI * 2);
    ctx.fill();

    // Soft rose-gold glow around joined hands
    const hGlow = ctx.createRadialGradient(handX, handY, 1, handX, handY, 19);
    hGlow.addColorStop(0, "rgba(255, 165, 195, 0.55)");
    hGlow.addColorStop(1, "rgba(255, 165, 195, 0)");
    ctx.fillStyle = hGlow;
    ctx.beginPath();
    ctx.arc(handX, handY, 19, 0, Math.PI * 2);
    ctx.fill();

    // Two gentle floating hearts rising between them
    for (let h = 0; h < 2; h++) {
      const heartCycle = (time * 0.48 + h * 0.5) % 1;
      const hy = -64 - heartCycle * 36;
      const hx = Math.sin(time * 2.8 + h * 3) * 5;
      const ha = Math.sin(heartCycle * Math.PI) * 0.85;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.globalAlpha = ha;
      ctx.fillStyle = h === 0 ? "#ff7aa2" : "#ffd166";
      const hs = h === 0 ? 5.2 : 3.8;
      ctx.beginPath();
      ctx.moveTo(0, hs * 0.35);
      ctx.bezierCurveTo(-hs, -hs * 0.4, -hs * 1.1, hs * 0.65, 0, hs * 1.25);
      ctx.bezierCurveTo(hs * 1.1, hs * 0.65, hs, -hs * 0.4, 0, hs * 0.35);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawWeatherParticles(ctx, particles, month, time) {
    ctx.save();
    particles.forEach((p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = p.alpha;

      switch (month.weather) {
        case "snow":
        case "snow_magic":
        case "snow_hearts": {
          if (month.weather === "snow_hearts" && p.special) {
            ctx.fillStyle = "#ffb3c6";
            const s = p.size * 1.1;
            ctx.beginPath();
            ctx.moveTo(0, s * 0.3);
            ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.1, s * 0.6, 0, s * 1.2);
            ctx.bezierCurveTo(s * 1.1, s * 0.6, s, -s * 0.4, 0, s * 0.3);
            ctx.fill();
          } else {
            ctx.fillStyle = month.weather === "snow_magic" && p.special ? "#ffe599" : "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        }
        case "rain_petals": {
          if (p.special) {
            ctx.rotate(p.rot);
            ctx.fillStyle = "#ffc2d4";
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size * 1.5, p.size * 0.8, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.strokeStyle = "rgba(210, 235, 255, 0.55)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-4, 14);
            ctx.stroke();
          }
          break;
        }
        case "petals": {
          ctx.rotate(p.rot);
          ctx.fillStyle = p.special ? "#fff0f3" : "#ffb3c6";
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.5, p.size * 0.85, 0, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "dandelions": {
          ctx.fillStyle = "rgba(255, 250, 220, 0.85)";
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 250, 220, 0.55)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, p.size * 2.2);
          ctx.stroke();
          break;
        }
        case "fireflies":
        case "fireflies_light":
        case "stars": {
          const glow = 0.4 + 0.6 * Math.sin(time * 3.2 + p.phase);
          ctx.globalAlpha = p.alpha * glow;
          ctx.fillStyle = "#ffe58f";
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "leaves":
        case "leaves_heavy":
        case "mist_leaves": {
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color || "#e07a38";
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.7, p.size * 0.9, 0, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
      }
      ctx.restore();
    });
    ctx.restore();
  }

  function drawSpecialMonthDecorations(ctx, w, h, groundY, cameraX, month, time, paintingXs) {
    if (!month.specialDay) return;
    const sd = month.specialDay;

    ctx.save();
    if (sd.type === "birthday_esra" || sd.type === "birthday_alihan") {
      // Celebratory floating balloons anchored along the 5-painting lane
      const balloonClusters = [360, 920, 1520, 2140, 2760, 3320];
      const colors =
        sd.type === "birthday_esra"
          ? ["#ff8fab", "#ffd166", "#a8e6cf", "#cdb4db"]
          : ["#ffd166", "#ff9d5c", "#72efdd", "#ff758f"];

      balloonClusters.forEach((worldX, ci) => {
        const sx = worldX - cameraX;
        if (sx < -100 || sx > w + 100) return;
        for (let b = 0; b < 3; b++) {
          const sway = Math.sin(time * 1.9 + ci + b * 1.3) * 8;
          const bx = sx + (b - 1) * 18 + sway;
          const by = groundY - 125 - (b % 2) * 24 + Math.cos(time * 2.1 + b) * 5;

          ctx.strokeStyle = "rgba(255, 245, 225, 0.45)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(sx, groundY - 4);
          ctx.quadraticCurveTo(sx + sway * 0.5, groundY - 60, bx, by + 16);
          ctx.stroke();

          ctx.fillStyle = colors[(ci + b) % colors.length];
          ctx.beginPath();
          ctx.ellipse(bx, by, 12, 15.5, sway * 0.015, 0, Math.PI * 2);
          ctx.fill();

          // Highlight dot on balloon
          ctx.fillStyle = "rgba(255,255,255,0.45)";
          ctx.beginPath();
          ctx.ellipse(bx - 4, by - 5, 2.5, 4, -0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    } else if (sd.type === "anniversary") {
      // Floating glowing sky lanterns drifting gently upward on 29 Eylül
      for (let i = 0; i < 11; i++) {
        const lx = ((i * 230 + Math.sin(time * 0.4 + i) * 35) % (w + 120)) - 60;
        const cycle = (time * 14 + i * 73) % (groundY * 0.85);
        const ly = groundY - 60 - cycle;
        const alpha = Math.sin((cycle / (groundY * 0.85)) * Math.PI) * 0.9;

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26);
        lg.addColorStop(0, "rgba(255, 224, 140, 0.8)");
        lg.addColorStop(1, "rgba(255, 160, 100, 0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, ly, 26, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffe08c";
        ctx.beginPath();
        ctx.roundRect(lx - 7, ly - 9, 14, 18, 4);
        ctx.fill();
        ctx.restore();
      }
    }

    // Celebratory banner centered dynamically over the milestone painting
    const specialIdx = month.paintings.findIndex((p) => p.isSpecial);
    const bannerWorldX =
      specialIdx >= 0 && Array.isArray(paintingXs) && paintingXs[specialIdx]
        ? paintingXs[specialIdx]
        : 1840;
    const bsx = bannerWorldX - cameraX;
    if (bsx > -240 && bsx < w + 240) {
      const by = groundY - 252 + Math.sin(time * 2.2) * 3;
      ctx.font = "700 13px 'Quicksand', sans-serif";
      const tw = ctx.measureText(sd.bannerText).width + 34;

      ctx.fillStyle = "rgba(22, 16, 36, 0.86)";
      ctx.beginPath();
      ctx.roundRect(bsx - tw / 2, by - 16, tw, 32, 16);
      ctx.fill();
      ctx.strokeStyle = sd.type === "anniversary" ? "#ff9ebb" : "#ffd97d";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = "#fff5d8";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sd.bannerText, bsx, by + 0.5);
    }
    ctx.restore();
  }

  function drawFireworks(ctx, fireworks) {
    ctx.save();
    fireworks.forEach((f) => {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  return {
    drawSky,
    drawParallaxHills,
    drawSeasonalTree,
    drawLampPost,
    drawFairyLights,
    drawGround,
    drawPaintingFrame,
    drawMonthGate,
    drawCouple,
    drawSpecialMonthDecorations,
    drawWeatherParticles,
    drawFireworks,
  };
})();
