/**
 * 2D Dünya & Karakter Çizici (HTML5 Canvas Renderer)
 * - 12 ayın her biri için dinamik gökyüzü, dağlar, ağaçlar, sokak lambaları ve hava durumu
 * - El ele tutuşmuş yürüyen 2 karakter (saç, atkı, adım animasyonu, göz kırpma, kalp partikülleri)
 * - Her ayda sergilenen 3 adet ışıklı galeri tablosu
 * - Ay sonu geçiş kapısı (Ay Kapısı) ve yılbaşı havai fişekleri
 */

window.WorldRenderer = (function () {
  // Preloaded illustrated portrait head sprites for Esra & Alihan
  const portraitCache = {};
  function getPortraitSprite(src) {
    if (!src) return null;
    if (!portraitCache[src]) {
      const entry = { img: new Image(), loaded: false };
      entry.img.onload = () => {
        if (entry.img.naturalWidth > 0) entry.loaded = true;
      };
      entry.img.src = src;
      portraitCache[src] = entry;
    }
    return portraitCache[src].loaded ? portraitCache[src].img : null;
  }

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

    const frameW = 176;
    const frameH = 128;
    const frameCenterY = -138;

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 4, 72, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden / Brass gallery easel legs
    ctx.strokeStyle = "#4d3222";
    ctx.lineWidth = 7.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-54, 0);
    ctx.lineTo(-34, frameCenterY + frameH / 2 - 4);
    ctx.moveTo(54, 0);
    ctx.lineTo(34, frameCenterY + frameH / 2 - 4);
    ctx.moveTo(0, -8);
    ctx.lineTo(0, frameCenterY - frameH / 2 - 14);
    ctx.stroke();

    // Spotlight overhead glow
    const spotRadius = isNear ? 148 : 112;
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
      // Bias vertical crop slightly upward for portrait photos so faces stay cleanly centered
      const topLimit = frameCenterY - targetH / 2;
      const bottomLimit = frameCenterY + targetH / 2 - dh;
      const idealY = sh > sw ? frameCenterY - dh * 0.40 : frameCenterY - dh / 2;
      const drawY = Math.min(topLimit, Math.max(bottomLimit, idealY));
      ctx.drawImage(
        src,
        -dw / 2,
        drawY,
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
   * El Ele Tutuşmuş Esra & Alihan
   * - Üst gövde, yüzler, saçlar, kabanlar ve kenetli eller: Tek parça yarı gerçekçi 2D illüstrasyon (couple-upper.png)
   * - Bacaklar ve botlar: Kaban eteklerinin altından çıkan, diz bükülmeli gerçek 2 eklemli (thigh + shin) yürüyüş animasyonu!
   */
  function drawCouple(ctx, screenX, groundY, player, month, time, coupleCfg) {
    const upperImg = getPortraitSprite(coupleCfg.upperSprite);
    const isMoving = Math.abs(player.vx) > 6;
    const moveBlend = Math.min(1, Math.abs(player.vx) / 145);
    const walkPhase = player.walkCycle;
    const dir = player.facing; // 1 = right, -1 = left

    if (upperImg) {
      ctx.save();
      ctx.translate(screenX, groundY);

      // Proportional sizing: total couple height ~188px (upper coat sprite ~130px + legs/boots ~58px)
      const upperW = 142;
      const upperH = upperW * (upperImg.naturalHeight / upperImg.naturalWidth); // ~135px

      // Rhythmic walking step bounce & gentle torso sway
      const stepBounce = isMoving ? -Math.abs(Math.sin(walkPhase)) * 5.2 * moveBlend : Math.sin(time * 2.1) * -0.8;
      const torsoTilt = isMoving
        ? Math.sin(walkPhase) * 0.024 * moveBlend + dir * 0.018 * moveBlend
        : Math.sin(time * 1.4) * 0.006;

      // Ground contact shadow under both characters
      ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
      ctx.beginPath();
      ctx.ellipse(-28 * dir, 4, 24, 6.5, 0, 0, Math.PI * 2);
      ctx.ellipse(26 * dir, 4, 26, 6.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle animated footstep puffs when walking (snow/leaves/petals)
      if (moveBlend > 0.15) {
        const puffCol =
          month.season === "winter" || month.season === "newyear"
            ? "rgba(240, 248, 255, 0.58)"
            : month.season === "autumn"
            ? "rgba(235, 165, 95, 0.45)"
            : "rgba(255, 250, 235, 0.38)";
        for (let p = 0; p < 3; p++) {
          const cycle = (walkPhase * 0.42 + p * 0.33) % 1;
          const px = -dir * (18 + cycle * 34) + (p - 1) * 16;
          const py = 1 - cycle * 10;
          const pr = (1 - cycle) * 4.2 + 1.4;
          ctx.fillStyle = puffCol;
          ctx.globalAlpha = (1 - cycle) * 0.68 * moveBlend;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Mirror cleanly when walking left (local +X is always forward walking direction!)
      ctx.save();
      ctx.scale(dir, 1);

      // Helper: Draw a painted, ink-outlined 2-bone articulated leg + leather Chelsea boot
      const drawArticulatedLeg = (opts) => {
        const {
          hipX,
          hipY,
          thighLen,
          shinLen,
          thighW,
          kneeW,
          ankleW,
          phase,
          idleAngle,
          isBack,
          topColor,
          botColor,
          bootLen,
        } = opts;

        // Forward/backward hip swing + real knee bend on the lift/recovery phase
        const hipAngle = idleAngle * (1 - moveBlend) + Math.sin(phase) * 0.44 * moveBlend;
        const kneeBend =
          0.04 * (1 - moveBlend) + (Math.max(0, -Math.cos(phase + 0.3)) * 0.62 + 0.06) * moveBlend;
        const shinAngle = hipAngle - kneeBend;
        const footPitch = Math.max(0, -Math.sin(phase - 0.25)) * 0.24 * moveBlend;

        const kneeX = hipX + Math.sin(hipAngle) * thighLen;
        const kneeY = hipY + Math.cos(hipAngle) * thighLen;
        const ankleX = kneeX + Math.sin(shinAngle) * shinLen;
        const ankleY = kneeY + Math.cos(shinAngle) * shinLen;

        // Compute smooth continuous 1-piece leg silhouette (hip -> knee -> ankle) with zero knee hole or seam
        const u1x = (kneeX - hipX) / thighLen;
        const u1y = (kneeY - hipY) / thighLen;
        const u2x = (ankleX - kneeX) / shinLen;
        const u2y = (ankleY - kneeY) / shinLen;

        // Right-hand perpendicular normals (when leg points down (0,1), normal points right (+1,0))
        const n1x = u1y;
        const n1y = -u1x;
        const n2x = u2y;
        const n2y = -u2x;

        // Smooth miter normal at the knee joint
        let nkx = n1x + n2x;
        let nky = n1y + n2y;
        const nkLen = Math.hypot(nkx, nky) || 1;
        nkx /= nkLen;
        nky /= nkLen;

        const legGrad = ctx.createLinearGradient(hipX - 8, hipY, ankleX + 8, ankleY);
        legGrad.addColorStop(0, topColor);
        legGrad.addColorStop(1, botColor);

        ctx.fillStyle = legGrad;
        ctx.strokeStyle = "#111218";
        ctx.lineWidth = 1.45;
        ctx.lineJoin = "round";
        ctx.beginPath();
        // Back/left contour: hip -> knee -> ankle
        ctx.moveTo(hipX - n1x * thighW, hipY - n1y * thighW);
        ctx.lineTo(kneeX - nkx * kneeW, kneeY - nky * kneeW);
        ctx.lineTo(ankleX - n2x * ankleW, ankleY - n2y * ankleW);
        // Bottom across ankle into boot
        ctx.lineTo(ankleX + n2x * ankleW, ankleY + n2y * ankleW);
        // Front/right contour: ankle -> knee -> hip
        ctx.lineTo(kneeX + nkx * kneeW, kneeY + nky * kneeW);
        ctx.lineTo(hipX + n1x * thighW, hipY + n1y * thighW);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Leather Chelsea ankle boot matching the illustration style
        ctx.save();
        ctx.translate(ankleX, ankleY);
        ctx.rotate(footPitch);

        const bootGrad = ctx.createLinearGradient(-4, -9, bootLen, 8);
        bootGrad.addColorStop(0, isBack ? "#1b1d26" : "#2b2f3d");
        bootGrad.addColorStop(0.6, isBack ? "#12141b" : "#1c1f29");
        bootGrad.addColorStop(1, "#0e1017");

        ctx.fillStyle = bootGrad;
        ctx.beginPath();
        // Ankle cuff -> vamp -> sleek rounded toe -> flat sole -> slight heel
        ctx.moveTo(-ankleW - 1.2, -9.5);
        ctx.lineTo(ankleW + 0.8, -9.5);
        ctx.lineTo(ankleW + 2.2, -1.5);
        ctx.quadraticCurveTo(bootLen * 0.82, -1.2, bootLen, 3.2);
        ctx.quadraticCurveTo(bootLen + 1, 6.8, bootLen - 3.2, 7.2);
        ctx.lineTo(-ankleW - 2.6, 7.2);
        ctx.lineTo(-ankleW - 2.6, 4.5);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#0b0c12";
        ctx.lineWidth = 1.45;
        ctx.stroke();

        // Subtle leather toe shine highlight
        if (!isBack) {
          ctx.strokeStyle = "rgba(185, 198, 225, 0.32)";
          ctx.lineWidth = 1.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(ankleW + 2.5, 0.8);
          ctx.quadraticCurveTo(bootLen * 0.65, 1.0, bootLen - 3.5, 3.4);
          ctx.stroke();
        }
        ctx.restore();
      };

      // Exact hip anchors under Esra's burgundy coat hem & Alihan's dark overcoat hem
      const coatBottomY = -56 + stepBounce;
      const esraHipX = (0.236 - 0.5) * upperW; // ~ -37.5
      const esraHipY = coatBottomY - 8;
      const alihanHipX = (0.722 - 0.5) * upperW; // ~ +31.5
      const alihanHipY = coatBottomY - 14;

      // === 1. ESRA'S ARTICULATED LEGS (Dark translucent tights + sleek ankle boots) ===
      // Back leg
      drawArticulatedLeg({
        hipX: esraHipX - 3,
        hipY: esraHipY,
        thighLen: 30,
        shinLen: 29,
        thighW: 6.4,
        kneeW: 4.8,
        ankleW: 3.3,
        phase: walkPhase + Math.PI,
        idleAngle: -0.07,
        isBack: true,
        topColor: "#241c1a",
        botColor: "#1b1413",
        bootLen: 15.5,
      });
      // Front leg
      drawArticulatedLeg({
        hipX: esraHipX + 3,
        hipY: esraHipY,
        thighLen: 30,
        shinLen: 29,
        thighW: 6.6,
        kneeW: 5.0,
        ankleW: 3.5,
        phase: walkPhase,
        idleAngle: 0.08,
        isBack: false,
        topColor: "#3d2f2a",
        botColor: "#2b201d",
        bootLen: 16.2,
      });

      // === 2. ALIHAN'S ARTICULATED LEGS (Tailored charcoal trousers + sleek leather boots) ===
      // Back leg
      drawArticulatedLeg({
        hipX: alihanHipX - 4,
        hipY: alihanHipY,
        thighLen: 33,
        shinLen: 32,
        thighW: 7.8,
        kneeW: 6.2,
        ankleW: 4.9,
        phase: walkPhase + 0.45 + Math.PI,
        idleAngle: -0.08,
        isBack: true,
        topColor: "#161922",
        botColor: "#12151d",
        bootLen: 18.5,
      });
      // Front leg
      drawArticulatedLeg({
        hipX: alihanHipX + 4,
        hipY: alihanHipY,
        thighLen: 33,
        shinLen: 32,
        thighW: 8.2,
        kneeW: 6.5,
        ankleW: 5.1,
        phase: walkPhase + 0.45,
        idleAngle: 0.08,
        isBack: false,
        topColor: "#272d3b",
        botColor: "#1c202b",
        bootLen: 19.2,
      });

      // === 3. UNIFIED ILLUSTRATED UPPER BODY (Coats, Scarf, Clasped Hands & Exact Faces!) ===
      ctx.save();
      ctx.translate(0, coatBottomY);
      ctx.rotate(torsoTilt * dir);

      ctx.shadowColor = "rgba(10, 12, 24, 0.3)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.drawImage(upperImg, -upperW / 2, -upperH + 2, upperW, upperH);
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // Subtle rose-gold warm glow right over their clasped hands
      const handGlowX = -upperW * 0.005;
      const handGlowY = -upperH * 0.24;
      const hGlow = ctx.createRadialGradient(handGlowX, handGlowY, 2, handGlowX, handGlowY, 22);
      hGlow.addColorStop(0, "rgba(255, 185, 205, 0.38)");
      hGlow.addColorStop(1, "rgba(255, 185, 205, 0)");
      ctx.fillStyle = hGlow;
      ctx.beginPath();
      ctx.arc(handGlowX, handGlowY, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore(); // undo dir mirror

      // Two gentle floating hearts rising between them
      for (let h = 0; h < 2; h++) {
        const heartCycle = (time * 0.45 + h * 0.5) % 1;
        const hy = coatBottomY - upperH * 0.72 - heartCycle * 40;
        const hx = Math.sin(time * 2.6 + h * 3) * 6;
        const ha = Math.sin(heartCycle * Math.PI) * 0.85;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.globalAlpha = ha;
        ctx.fillStyle = h === 0 ? "#ff7aa2" : "#ffd166";
        const hs = h === 0 ? 5.6 : 4.0;
        ctx.beginPath();
        ctx.moveTo(0, hs * 0.35);
        ctx.bezierCurveTo(-hs, -hs * 0.4, -hs * 1.1, hs * 0.65, 0, hs * 1.25);
        ctx.bezierCurveTo(hs * 1.1, hs * 0.65, hs, -hs * 0.4, 0, hs * 0.35);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      return;
    }

    // Fallback while upperSprite is loading
    ctx.save();
    ctx.translate(screenX, groundY);
    const S = 1.24;
    ctx.scale(S, S);
    const bob1 = isMoving ? Math.abs(Math.sin(walkPhase)) * -3.6 : Math.sin(time * 2.1) * -1.1;
    const bob2 = isMoving ? Math.abs(Math.sin(walkPhase + 0.45)) * -3.6 : Math.sin(time * 2.1 + 0.5) * -1.1;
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
      const esraSprite = getPortraitSprite(cfg.headSprite);
      ctx.save();
      ctx.translate(p1X, bob1);
      ctx.rotate(lean);

      const legSwing = isMoving ? Math.sin(walkPhase) * 9.5 : 0;
      const armSwing = isMoving ? -Math.sin(walkPhase) * 6.5 : 0;
      const hairSway = (isMoving ? -dir * 4.5 : 0) + Math.sin(time * 2.4) * 2.0;
      const headY = -69;

      // 1. Back hair (only drawn as fallback when illustrated portrait isn't loaded yet)
      if (!esraSprite) {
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
      }

      // 2. Legs & cute boots
      ctx.strokeStyle = cfg.pantsColor;
      ctx.lineWidth = 6.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-3.8, -25);
      ctx.lineTo(-3.8 - legSwing, -3.5);
      ctx.moveTo(3.8, -25);
      ctx.lineTo(3.8 + legSwing, -3.5);
      ctx.stroke();

      ctx.fillStyle = "#241920";
      ctx.beginPath();
      ctx.ellipse(-3.8 - legSwing + dir * 2, -2.2, 6.0, 3.4, 0, 0, Math.PI * 2);
      ctx.ellipse(3.8 + legSwing + dir * 2, -2.2, 6.0, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3. Chic tailored A-line coat / dress
      const coatGrad = ctx.createLinearGradient(-15, -56, 15, -18);
      coatGrad.addColorStop(0, cfg.coatColor);
      coatGrad.addColorStop(1, cfg.coatAccent);
      ctx.fillStyle = coatGrad;
      const skirtSway = isMoving ? -dir * 2.5 : 0;
      ctx.beginPath();
      ctx.moveTo(-11.5, -55);
      ctx.quadraticCurveTo(0, -58, 11.5, -55);
      ctx.quadraticCurveTo(14, -40, 17.5 + skirtSway, -18);
      ctx.quadraticCurveTo(0 + skirtSway * 0.5, -15, -17.5 + skirtSway, -18);
      ctx.quadraticCurveTo(-14, -40, -11.5, -55);
      ctx.closePath();
      ctx.fill();

      // Subtle shaded coat pleats & waist belt
      ctx.strokeStyle = "rgba(30, 10, 18, 0.2)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-5, -35);
      ctx.lineTo(-7 + skirtSway * 0.7, -17);
      ctx.moveTo(5, -35);
      ctx.lineTo(7 + skirtSway * 0.7, -17);
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 240, 232, 0.22)";
      ctx.fillRect(-11.5, -38, 23, 3.4);
      ctx.fillStyle = "#f2cf7e";
      ctx.beginPath();
      ctx.arc(0, -36.3, 1.9, 0, Math.PI * 2);
      ctx.arc(0, -44.5, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Outer left swinging arm
      ctx.strokeStyle = cfg.coatColor;
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(-11, -49);
      ctx.lineTo(-15.5 + armSwing * 0.55, -29);
      ctx.stroke();
      ctx.fillStyle = cfg.skinColor;
      ctx.beginPath();
      ctx.arc(-15.5 + armSwing * 0.55, -28.5, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Cozy cream scarf (winter/late autumn) — sits neatly around collar
      if (winterScarf) {
        ctx.fillStyle = cfg.scarfColor;
        ctx.beginPath();
        ctx.roundRect(-12, -59, 24, 8.5, 4.5);
        ctx.fill();
        const tailSway = (isMoving ? -dir * 6 : 0) + Math.sin(time * 3.8) * 2;
        ctx.beginPath();
        ctx.moveTo(-7, -53);
        ctx.lineTo(-11 + tailSway, -35);
        ctx.lineTo(-4 + tailSway, -35);
        ctx.lineTo(-1.5, -53);
        ctx.closePath();
        ctx.fill();
      }

      // 4. High-likeness illustrated portrait head + flowing kumral hair!
      if (esraSprite) {
        ctx.save();
        const headTilt = isMoving
          ? Math.sin(walkPhase) * 0.032
          : glanceAtPartner
          ? 0.045
          : Math.sin(time * 1.6) * 0.015;
        ctx.translate(0, -56);
        ctx.rotate(headTilt);

        const drawH = 62;
        const drawW = drawH * (esraSprite.naturalWidth / esraSprite.naturalHeight);
        // Subtle warm soft shadow behind head so it pops cleanly from every sky
        ctx.shadowColor = "rgba(18, 12, 26, 0.35)";
        ctx.shadowBlur = 8;
        ctx.drawImage(esraSprite, -drawW / 2, -drawH * 0.80, drawW, drawH);
        ctx.shadowBlur = 0;
        ctx.restore();
      } else {
        // Fallback vector head while image loads
        ctx.fillStyle = "#ebd0bf";
        ctx.fillRect(-3.2, -59, 6.4, 8);
        const faceGrad = ctx.createRadialGradient(-2, headY - 3, 2, 0, headY, 15.5);
        faceGrad.addColorStop(0, "#fff0e6");
        faceGrad.addColorStop(1, cfg.skinColor);
        ctx.fillStyle = faceGrad;
        ctx.beginPath();
        ctx.ellipse(0, headY + 0.5, 13.5, 14.2, 0, 0, Math.PI * 2);
        ctx.fill();
        const blink = Math.sin(time * 0.92 + 0.7) > 0.985;
        const eyeLookX = glanceAtPartner ? 2.4 : player.nearPainting ? 0 : dir * 1.9;
        drawExpressiveEyes(headY, cfg.eyeColor, eyeLookX, blink, true);
      }

      ctx.restore();
    };

    // === DRAW ALIHAN (RIGHT) ===
    const drawAlihan = () => {
      const cfg = coupleCfg.partner2;
      const alihanSprite = getPortraitSprite(cfg.headSprite);
      ctx.save();
      ctx.translate(p2X, bob2);
      ctx.rotate(lean);

      const legSwing = isMoving ? Math.sin(walkPhase + 0.5) * 9.5 : 0;
      const armSwing = isMoving ? -Math.sin(walkPhase + 0.5) * 6.5 : 0;
      const headY = -76;

      // 1. Legs & sleek dark shoes
      ctx.strokeStyle = cfg.pantsColor;
      ctx.lineWidth = 7.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-4.2, -26);
      ctx.lineTo(-4.2 - legSwing, -3.5);
      ctx.moveTo(4.2, -26);
      ctx.lineTo(4.2 + legSwing, -3.5);
      ctx.stroke();

      ctx.fillStyle = "#14161c";
      ctx.beginPath();
      ctx.ellipse(-4.2 - legSwing + dir * 2.2, -2.2, 6.6, 3.5, 0, 0, Math.PI * 2);
      ctx.ellipse(4.2 + legSwing + dir * 2.2, -2.2, 6.6, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Tailored dark coat / jacket
      const coatGrad = ctx.createLinearGradient(-15, -62, 15, -22);
      coatGrad.addColorStop(0, cfg.coatColor);
      coatGrad.addColorStop(1, cfg.coatAccent);
      ctx.fillStyle = coatGrad;
      ctx.beginPath();
      ctx.roundRect(-14.5, -62, 29, 39, 7.5);
      ctx.fill();

      // White shirt V-collar & sleek black tie (matching his photo style!)
      ctx.fillStyle = cfg.shirtColor || "#f5f6fa";
      ctx.beginPath();
      ctx.moveTo(-6, -62);
      ctx.lineTo(6, -62);
      ctx.lineTo(0, -47);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#161922";
      ctx.beginPath();
      ctx.moveTo(-1.8, -60);
      ctx.lineTo(1.8, -60);
      ctx.lineTo(1.2, -48);
      ctx.lineTo(0, -46.5);
      ctx.lineTo(-1.2, -48);
      ctx.closePath();
      ctx.fill();

      // Coat lapels
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-7.2, -61);
      ctx.lineTo(-1.2, -46);
      ctx.moveTo(7.2, -61);
      ctx.lineTo(1.2, -46);
      ctx.stroke();

      // Outer right swinging arm
      ctx.strokeStyle = cfg.coatColor;
      ctx.lineWidth = 6.8;
      ctx.beginPath();
      ctx.moveTo(12.5, -54);
      ctx.lineTo(17 + armSwing * 0.55, -32);
      ctx.stroke();
      ctx.fillStyle = cfg.skinColor;
      ctx.beginPath();
      ctx.arc(17 + armSwing * 0.55, -31.5, 3.4, 0, Math.PI * 2);
      ctx.fill();

      // 3. High-likeness illustrated portrait head!
      if (alihanSprite) {
        ctx.save();
        const headTilt = isMoving
          ? Math.sin(walkPhase + 0.5) * 0.03
          : glanceAtPartner
          ? -0.045
          : Math.sin(time * 1.6 + 1.1) * 0.014;
        ctx.translate(0, -60);
        ctx.rotate(headTilt);

        // Mirror slightly when walking right so his gentle 3/4 gaze looks forward along the path
        if (dir === 1 && !glanceAtPartner) {
          ctx.scale(-1, 1);
        }

        const drawH = 56;
        const drawW = drawH * (alihanSprite.naturalWidth / alihanSprite.naturalHeight);
        ctx.shadowColor = "rgba(18, 12, 26, 0.35)";
        ctx.shadowBlur = 8;
        ctx.drawImage(alihanSprite, -drawW / 2, -drawH * 0.94, drawW, drawH);
        ctx.shadowBlur = 0;
        ctx.restore();
      } else {
        // Fallback vector head while image loads
        ctx.fillStyle = "#d9a986";
        ctx.fillRect(-3.8, -66, 7.6, 8);
        const faceGrad = ctx.createRadialGradient(-2, headY - 4, 2, 0, headY, 16);
        faceGrad.addColorStop(0, "#f5cfb1");
        faceGrad.addColorStop(1, cfg.skinColor);
        ctx.fillStyle = faceGrad;
        ctx.beginPath();
        ctx.ellipse(0, headY + 0.5, 13.8, 15.0, 0, 0, Math.PI * 2);
        ctx.fill();
        const blink = Math.sin(time * 0.88 + 2.3) > 0.985;
        const eyeLookX = glanceAtPartner ? -2.4 : player.nearPainting ? 0 : dir * 1.9;
        drawExpressiveEyes(headY, cfg.eyeColor, eyeLookX, blink, false);
      }

      // Cozy scarf in winter/late autumn (drawn over neck base for natural layering!)
      if (winterScarf) {
        ctx.fillStyle = cfg.scarfColor;
        ctx.beginPath();
        ctx.roundRect(-12.5, -64, 25, 8.5, 4.5);
        ctx.fill();
        const tailSway = (isMoving ? -dir * 6 : 0) + Math.sin(time * 3.8 + 1.2) * 2;
        ctx.beginPath();
        ctx.moveTo(4, -58);
        ctx.lineTo(8 + tailSway, -40);
        ctx.lineTo(15 + tailSway, -40);
        ctx.lineTo(10, -58);
        ctx.closePath();
        ctx.fill();
      }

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
      const hy = -82 - heartCycle * 42;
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
      const by = groundY - 278 + Math.sin(time * 2.2) * 3;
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

  /**
   * Karakterlerin başının üzerinde çıkan animasyonlu konuşma baloncuğu
   */
  function drawSpeechBubble(ctx, coupleScreenX, groundY, facing, bubble, canvasWidth) {
    if (!bubble || bubble.alpha <= 0.01) return;

    const isEsra = bubble.speaker === "esra";
    // Locate speaker's head X & Y cleanly regardless of facing direction
    const headOffsetX = (isEsra ? -34 : 32) * facing;
    const headAnchorX = coupleScreenX + headOffsetX;
    const headTopY = groundY - (isEsra ? 196 : 210);

    ctx.save();
    ctx.globalAlpha = bubble.alpha;

    // Text measurement & clean word-wrap (max ~230px wide)
    ctx.font = "600 13px 'Quicksand', sans-serif";
    const maxTextW = Math.min(240, canvasWidth - 64);
    const words = bubble.text.split(" ");
    const lines = [];
    let current = "";
    for (const word of words) {
      const test = current ? current + " " + word : word;
      if (ctx.measureText(test).width > maxTextW && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    let widest = 0;
    lines.forEach((l) => {
      const m = ctx.measureText(l).width;
      if (m > widest) widest = m;
    });

    const padX = 14;
    const padY = 10;
    const lineH = 18;
    const headerH = 15;
    const boxW = Math.max(108, widest + padX * 2);
    const boxH = padY * 2 + headerH + lines.length * lineH - 3;

    // Clamp box horizontally inside viewport while keeping tail aimed at speaker's head
    const halfW = boxW / 2;
    const boxCenterX = Math.max(16 + halfW, Math.min(canvasWidth - 16 - halfW, headAnchorX));
    const popOffset = (1 - bubble.scale) * 10;
    const boxBottomY = headTopY - 12 + popOffset;
    const boxTopY = boxBottomY - boxH;
    const boxLeftX = boxCenterX - halfW;

    ctx.translate(boxCenterX, boxBottomY);
    ctx.scale(bubble.scale, bubble.scale);
    ctx.translate(-boxCenterX, -boxBottomY);

    // Bubble shadow & warm translucent dark-cream card
    ctx.shadowColor = "rgba(8, 10, 24, 0.42)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;

    ctx.fillStyle = "rgba(255, 250, 242, 0.96)";
    ctx.beginPath();
    ctx.roundRect(boxLeftX, boxTopY, boxW, boxH, 14);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Border tinted by speaker (rose for Esra, warm gold-navy for Alihan)
    const accentCol = isEsra ? "#e85d82" : "#3a5a8c";
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Pointer tail toward speaker's head
    const tailX = Math.max(boxLeftX + 18, Math.min(boxLeftX + boxW - 18, headAnchorX));
    ctx.fillStyle = "rgba(255, 250, 242, 0.96)";
    ctx.beginPath();
    ctx.moveTo(tailX - 7, boxBottomY - 1);
    ctx.lineTo(tailX, boxBottomY + 9);
    ctx.lineTo(tailX + 7, boxBottomY - 1);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tailX - 7, boxBottomY);
    ctx.lineTo(tailX, boxBottomY + 9);
    ctx.lineTo(tailX + 7, boxBottomY);
    ctx.stroke();

    // Speaker label
    ctx.font = "700 11px 'Quicksand', sans-serif";
    ctx.fillStyle = accentCol;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(isEsra ? "Esra ♥" : "Alihan", boxLeftX + padX, boxTopY + padY - 1);

    // Dialogue text lines
    ctx.font = "600 13px 'Quicksand', sans-serif";
    ctx.fillStyle = "#221c2e";
    lines.forEach((line, idx) => {
      ctx.fillText(line, boxLeftX + padX, boxTopY + padY + headerH + idx * lineH);
    });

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
    drawSpeechBubble,
    drawSpecialMonthDecorations,
    drawWeatherParticles,
    drawFireworks,
  };
})();
