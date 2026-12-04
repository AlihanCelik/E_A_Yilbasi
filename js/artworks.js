/**
 * Tablo Görseli Yöneticisi
 * - photos/ klasöründe gerçek fotoğraf varsa onu yükler ve gösterir.
 * - Henüz fotoğraf eklenmediyse, her tablonun temasına özel el çizimi
 *   görünümlü bir mini tablo (canvas illüstrasyonu) üretir.
 */

window.ArtworkManager = (function () {
  const cache = new Map(); // id -> { type: 'photo'|'fallback', img: HTMLImageElement|HTMLCanvasElement, loaded: bool }

  function createFallbackCanvas(painting, month) {
    const w = 480;
    const h = 340;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");

    // Warm canvas paper texture base
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, month.palette.skyTop);
    grad.addColorStop(0.58, month.palette.skyMid);
    grad.addColorStop(1, month.palette.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle painterly stars/glow depending on theme
    drawThemeArtwork(ctx, w, h, painting.artTheme, month);

    // Subtle warm vignette & canvas weave
    const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.72);
    vig.addColorStop(0, "rgba(255,255,255,0)");
    vig.addColorStop(1, "rgba(18, 12, 22, 0.32)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Tiny subtle tag in bottom-right corner indicating placeholder
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.font = "500 11px 'Quicksand', sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("Fotoğraf Alanı • " + painting.title, w - 14, h - 12);
    ctx.restore();

    return c;
  }

  function drawCoupleSilhouette(ctx, cx, groundY, scale) {
    ctx.save();
    ctx.translate(cx, groundY);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#1d1826";
    // Partner 1 (left)
    ctx.beginPath();
    ctx.arc(-16, -54, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-25, -42);
    ctx.quadraticCurveTo(-16, -46, -7, -42);
    ctx.lineTo(-4, -14);
    ctx.lineTo(-28, -14);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-21, -15, 4, 15);
    ctx.fillRect(-13, -15, 4, 15);

    // Partner 2 (right)
    ctx.beginPath();
    ctx.arc(16, -57, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(7, -45, 18, 28, 6);
    ctx.fill();
    ctx.fillRect(10, -18, 5, 18);
    ctx.fillRect(18, -18, 5, 18);

    // Joined hands!
    ctx.strokeStyle = "#1d1826";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-8, -36);
    ctx.lineTo(0, -28);
    ctx.lineTo(8, -36);
    ctx.stroke();

    // Small glowing heart above joined hands
    drawMiniHeart(ctx, 0, -45, 5, "#ff7b9c");
    ctx.restore();
  }

  function drawMiniHeart(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size, -size * 0.4, -size * 1.1, size * 0.65, 0, size * 1.25);
    ctx.bezierCurveTo(size * 1.1, size * 0.65, size, -size * 0.4, 0, size * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function drawPine(ctx, x, y, h, color, snow) {
    ctx.fillStyle = "#4d3528";
    ctx.fillRect(x - h * 0.06, y - h * 0.18, h * 0.12, h * 0.18);
    for (let i = 0; i < 3; i++) {
      const topY = y - h + i * (h * 0.22);
      const baseY = topY + h * 0.45;
      const halfW = h * (0.22 + i * 0.1);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x + halfW, baseY);
      ctx.lineTo(x - halfW, baseY);
      ctx.closePath();
      ctx.fill();
      if (snow) {
        ctx.fillStyle = "rgba(240, 248, 255, 0.88)";
        ctx.beginPath();
        ctx.moveTo(x, topY);
        ctx.lineTo(x + halfW * 0.45, topY + (baseY - topY) * 0.42);
        ctx.lineTo(x - halfW * 0.45, topY + (baseY - topY) * 0.42);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function drawStars(ctx, w, h, count, seed) {
    ctx.fillStyle = "rgba(255, 250, 225, 0.85)";
    for (let i = 0; i < count; i++) {
      const sx = ((i * 97 + seed * 31) % 100) * 0.01 * w;
      const sy = ((i * 53 + seed * 17) % 55) * 0.01 * h;
      const r = (i % 3 === 0 ? 2 : 1.1);
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawThemeArtwork(ctx, w, h, theme, month) {
    const seed = month.id * 13 + theme.length;

    // Distant hills helper
    const drawHills = (c1, c2) => {
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.7);
      ctx.quadraticCurveTo(w * 0.28, h * 0.52, w * 0.56, h * 0.68);
      ctx.quadraticCurveTo(w * 0.82, h * 0.55, w, h * 0.66);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.78);
      ctx.quadraticCurveTo(w * 0.35, h * 0.68, w * 0.72, h * 0.79);
      ctx.quadraticCurveTo(w * 0.9, h * 0.74, w, h * 0.78);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    };

    switch (theme) {
      case "snowy_cabin": {
        drawStars(ctx, w, h, 28, seed);
        ctx.fillStyle = "#fff7dc";
        ctx.beginPath();
        ctx.arc(w * 0.8, h * 0.22, 24, 0, Math.PI * 2);
        ctx.fill();
        drawHills("#2b456d", "#e4eef9");
        drawPine(ctx, 88, h * 0.8, 95, "#1e3d4f", true);
        drawPine(ctx, 395, h * 0.82, 105, "#1b3647", true);
        // Cabin
        ctx.fillStyle = "#6e4633";
        ctx.fillRect(190, h * 0.58, 105, 68);
        ctx.fillStyle = "#eef6ff";
        ctx.beginPath();
        ctx.moveTo(175, h * 0.6);
        ctx.lineTo(242, h * 0.44);
        ctx.lineTo(310, h * 0.6);
        ctx.closePath();
        ctx.fill();
        // Warm window glow
        ctx.fillStyle = "#ffd97d";
        ctx.fillRect(212, h * 0.65, 22, 22);
        ctx.fillRect(252, h * 0.65, 22, 22);
        break;
      }
      case "warm_coffee": {
        // Cozy warm bokeh interior
        const bg = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.5, 260);
        bg.addColorStop(0, "#633b3b");
        bg.addColorStop(1, "#231624");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        // Table
        ctx.fillStyle = "#523226";
        ctx.fillRect(0, h * 0.72, w, h * 0.28);
        // Two mugs
        const drawMug = (x, color) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.roundRect(x - 28, h * 0.52, 56, 62, [6, 6, 16, 16]);
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(x + 28, h * 0.61, 14, -Math.PI * 0.5, Math.PI * 0.5);
          ctx.stroke();
          // Steam
          ctx.strokeStyle = "rgba(255,245,235,0.45)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x - 8, h * 0.48);
          ctx.quadraticCurveTo(x - 16, h * 0.36, x - 4, h * 0.28);
          ctx.moveTo(x + 8, h * 0.47);
          ctx.quadraticCurveTo(x + 18, h * 0.35, x + 6, h * 0.26);
          ctx.stroke();
        };
        drawMug(w * 0.39, "#d95f76");
        drawMug(w * 0.61, "#4e80a8");
        drawMiniHeart(ctx, w * 0.5, h * 0.3, 12, "#ff9db5");
        break;
      }
      case "snow_walk": {
        drawStars(ctx, w, h, 24, seed);
        drawHills("#2b4266", "#e4edf7");
        drawPine(ctx, 70, h * 0.79, 85, "#234459", true);
        drawPine(ctx, 415, h * 0.8, 92, "#234459", true);
        drawCoupleSilhouette(ctx, w * 0.5, h * 0.82, 1.25);
        // Falling snow dots
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        for (let i = 0; i < 40; i++) {
          ctx.beginPath();
          ctx.arc((i * 37) % w, (i * 59) % h, 2 + (i % 2), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "lantern_night":
      case "heart_moon":
      case "roses": {
        drawStars(ctx, w, h, 30, seed);
        // Big warm moon
        const mg = ctx.createRadialGradient(w * 0.5, h * 0.34, 12, w * 0.5, h * 0.34, 95);
        mg.addColorStop(0, "rgba(255, 224, 232, 0.95)");
        mg.addColorStop(0.5, "rgba(255, 160, 190, 0.35)");
        mg.addColorStop(1, "rgba(255, 160, 190, 0)");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.34, 95, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffeaf0";
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.34, 34, 0, Math.PI * 2);
        ctx.fill();
        drawHills("#4a214f", "#2f1538");
        if (theme === "roses") {
          for (let i = 0; i < 7; i++) {
            const rx = 110 + i * 44;
            const ry = h * 0.72 + (i % 2) * 14;
            ctx.strokeStyle = "#3f7d58";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(rx, h);
            ctx.lineTo(rx, ry);
            ctx.stroke();
            ctx.fillStyle = i % 2 === 0 ? "#e63965" : "#ff6b8b";
            ctx.beginPath();
            ctx.arc(rx, ry, 13, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          drawCoupleSilhouette(ctx, w * 0.5, h * 0.85, 1.3);
          for (let i = 0; i < 6; i++) {
            drawMiniHeart(ctx, 80 + i * 64, 95 + (i % 3) * 28, 7, "rgba(255, 155, 185, 0.75)");
          }
        }
        break;
      }
      case "umbrella_rain": {
        drawHills("#537d7d", "#3d6155");
        // Rain streaks
        ctx.strokeStyle = "rgba(220, 240, 255, 0.45)";
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 45; i++) {
          const rx = (i * 29) % w;
          const ry = (i * 41) % h;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 8, ry + 20);
          ctx.stroke();
        }
        // Big romantic red umbrella
        ctx.fillStyle = "#d94e67";
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.57, 68, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#3a2529";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.57);
        ctx.lineTo(w * 0.5, h * 0.76);
        ctx.stroke();
        drawCoupleSilhouette(ctx, w * 0.5, h * 0.86, 1.15);
        break;
      }
      case "rainbow_hills": {
        // Rainbow arch
        const colors = ["#ff758f", "#ffb56b", "#ffe97d", "#8ce99a", "#74c0fc", "#b197fc"];
        colors.forEach((col, idx) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = 8;
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.72, 165 - idx * 8, Math.PI, 0);
          ctx.stroke();
        });
        ctx.globalAlpha = 1;
        drawHills("#5e9678", "#477d5c");
        drawCoupleSilhouette(ctx, w * 0.5, h * 0.85, 1.15);
        break;
      }
      case "beach_sunset":
      case "pier_evening":
      case "sailboat":
      case "golden_hour": {
        // Glowing sun on water
        const sunY = h * 0.54;
        const sg = ctx.createRadialGradient(w * 0.5, sunY, 10, w * 0.5, sunY, 110);
        sg.addColorStop(0, "#fff4b8");
        sg.addColorStop(0.4, "rgba(255, 180, 100, 0.6)");
        sg.addColorStop(1, "rgba(255, 140, 90, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(w * 0.5, sunY, 110, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff1b5";
        ctx.beginPath();
        ctx.arc(w * 0.5, sunY, 36, 0, Math.PI * 2);
        ctx.fill();

        // Ocean water
        const water = ctx.createLinearGradient(0, h * 0.58, 0, h);
        water.addColorStop(0, "#a84a68");
        water.addColorStop(1, "#2a234a");
        ctx.fillStyle = water;
        ctx.fillRect(0, h * 0.58, w, h * 0.42);

        // Shimmering sun reflection
        ctx.fillStyle = "rgba(255, 224, 148, 0.55)";
        for (let i = 0; i < 9; i++) {
          const rw = 70 - i * 5;
          ctx.fillRect(w * 0.5 - rw / 2, h * 0.61 + i * 11, rw, 4);
        }
        // Shore / pier
        ctx.fillStyle = "#2b1d2e";
        ctx.fillRect(0, h * 0.84, w, h * 0.16);
        drawCoupleSilhouette(ctx, w * 0.5, h * 0.86, 1.2);
        break;
      }
      case "starry_sky":
      case "moon_lake":
      case "campfire": {
        drawStars(ctx, w, h, 65, seed);
        // Shooting star
        ctx.strokeStyle = "rgba(255, 248, 210, 0.85)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(w * 0.25, h * 0.2);
        ctx.lineTo(w * 0.42, h * 0.31);
        ctx.stroke();
        // Crescent moon
        ctx.fillStyle = "#fff6cf";
        ctx.beginPath();
        ctx.arc(w * 0.78, h * 0.23, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = month.palette.skyTop;
        ctx.beginPath();
        ctx.arc(w * 0.78 + 9, h * 0.21, 22, 0, Math.PI * 2);
        ctx.fill();

        drawHills("#15203b", "#0e172b");
        if (theme === "campfire") {
          const fg = ctx.createRadialGradient(w * 0.5, h * 0.82, 5, w * 0.5, h * 0.82, 95);
          fg.addColorStop(0, "rgba(255, 190, 90, 0.85)");
          fg.addColorStop(1, "rgba(255, 120, 50, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.82, 95, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ff8c42";
          ctx.beginPath();
          ctx.moveTo(w * 0.5, h * 0.7);
          ctx.lineTo(w * 0.5 + 16, h * 0.85);
          ctx.lineTo(w * 0.5 - 16, h * 0.85);
          ctx.closePath();
          ctx.fill();
        }
        drawCoupleSilhouette(ctx, theme === "campfire" ? w * 0.33 : w * 0.5, h * 0.87, 1.2);
        break;
      }
      case "birthday_cake": {
        // Warm celebratory pastel birthday scene for 8 Nisan (Esra)
        const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, 290);
        bg.addColorStop(0, "#5c2a4d");
        bg.addColorStop(1, "#221633");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Festive balloons in background
        const bCols = ["#ff8fab", "#ffd166", "#a8e6cf", "#cdb4db", "#ffafcc"];
        for (let i = 0; i < 6; i++) {
          const bx = 65 + i * 70;
          const by = 78 + (i % 2) * 24;
          ctx.strokeStyle = "rgba(255,255,255,0.35)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(bx, by + 22);
          ctx.lineTo(bx + (i % 2 ? 6 : -6), by + 76);
          ctx.stroke();
          ctx.fillStyle = bCols[i % bCols.length];
          ctx.beginPath();
          ctx.ellipse(bx, by, 18, 23, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Table
        ctx.fillStyle = "#3c2338";
        ctx.fillRect(0, h * 0.76, w, h * 0.24);

        // 2-tier Birthday Cake
        ctx.fillStyle = "#fff1e6";
        ctx.beginPath();
        ctx.roundRect(w * 0.5 - 66, h * 0.56, 132, 72, 10);
        ctx.fill();
        ctx.fillStyle = "#ff8fab";
        ctx.beginPath();
        ctx.roundRect(w * 0.5 - 66, h * 0.56, 132, 20, [10, 10, 6, 6]);
        ctx.fill();
        ctx.fillStyle = "#ffe5ec";
        ctx.beginPath();
        ctx.roundRect(w * 0.5 - 42, h * 0.43, 84, 46, 8);
        ctx.fill();
        ctx.fillStyle = "#ff758f";
        ctx.beginPath();
        ctx.roundRect(w * 0.5 - 42, h * 0.43, 84, 15, [8, 8, 5, 5]);
        ctx.fill();

        // Candles & glowing flames
        [-20, 0, 20].forEach((ox) => {
          ctx.fillStyle = "#ffd166";
          ctx.fillRect(w * 0.5 + ox - 3, h * 0.34, 6, 30);
          const fg = ctx.createRadialGradient(w * 0.5 + ox, h * 0.31, 2, w * 0.5 + ox, h * 0.31, 22);
          fg.addColorStop(0, "rgba(255, 240, 170, 0.95)");
          fg.addColorStop(1, "rgba(255, 180, 90, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(w * 0.5 + ox, h * 0.31, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff4b8";
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + ox, h * 0.31, 4.5, 8, 0, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.fillStyle = "#ffe599";
        ctx.font = "700 18px 'Playfair Display', Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("8 Nisan • İyi ki Doğdun Esra ♥", w * 0.5, h * 0.9);
        break;
      }
      case "anniversary_hearts": {
        // Golden autumn sky lanterns & couple for 29 Eylül (1st Anniversary)
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#24193d");
        bg.addColorStop(0.55, "#7d3c5c");
        bg.addColorStop(1, "#f2a679");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        drawStars(ctx, w, h, 36, seed);

        // Glowing floating sky lanterns
        const lanterns = [
          { x: 95, y: 115, s: 1.0 },
          { x: 175, y: 78, s: 0.85 },
          { x: 315, y: 85, s: 0.9 },
          { x: 390, y: 125, s: 1.05 },
          { x: 240, y: 58, s: 1.15 },
        ];
        lanterns.forEach((l) => {
          const lg = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, 38 * l.s);
          lg.addColorStop(0, "rgba(255, 224, 140, 0.85)");
          lg.addColorStop(1, "rgba(255, 160, 100, 0)");
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(l.x, l.y, 38 * l.s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffdf8e";
          ctx.beginPath();
          ctx.roundRect(l.x - 10 * l.s, l.y - 13 * l.s, 20 * l.s, 26 * l.s, 6);
          ctx.fill();
        });

        // Big glowing "1" heart emblem
        drawMiniHeart(ctx, w * 0.5, h * 0.38, 22, "rgba(255, 140, 175, 0.9)");
        drawHills("#4a2540", "#261426");
        drawCoupleSilhouette(ctx, w * 0.5, h * 0.85, 1.3);

        ctx.fillStyle = "#fff1c2";
        ctx.font = "700 17px 'Playfair Display', Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("29 Eylül • İlk Yıl Dönümümüz ♥", w * 0.5, h * 0.94);
        break;
      }
      case "birthday_sparklers": {
        // Warm autumn twilight celebration for 30 Ekim (Alihan)
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#1c1530");
        bg.addColorStop(0.55, "#6b2d46");
        bg.addColorStop(1, "#d97b4a");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        drawStars(ctx, w, h, 35, seed);

        // Golden sparkler bursts
        const sparks = [
          { x: 135, y: 110, col: "#ffd166" },
          { x: 345, y: 105, col: "#ff9d5c" },
          { x: 240, y: 78, col: "#fff3b0" },
        ];
        sparks.forEach((sp) => {
          for (let a = 0; a < 12; a++) {
            const ang = (a / 12) * Math.PI * 2;
            ctx.strokeStyle = sp.col;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(sp.x, sp.y);
            ctx.lineTo(sp.x + Math.cos(ang) * 34, sp.y + Math.sin(ang) * 34);
            ctx.stroke();
          }
        });

        drawHills("#4d2536", "#2b1624");
        drawCoupleSilhouette(ctx, w * 0.5, h * 0.84, 1.25);

        ctx.fillStyle = "#ffe599";
        ctx.font = "700 17px 'Playfair Display', Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("30 Ekim • İyi ki Doğdun Alihan 🎉", w * 0.5, h * 0.94);
        break;
      }
      case "christmas_tree":
      case "holiday_lights":
      case "newyear_fireworks": {
        drawStars(ctx, w, h, 45, seed);
        drawHills("#193052", "#e8f1fc");
        if (theme === "newyear_fireworks") {
          // Fireworks bursts
          const bursts = [
            { x: 130, y: 95, color: "#ffd166" },
            { x: 345, y: 85, color: "#ff758f" },
            { x: 240, y: 65, color: "#72efdd" },
          ];
          bursts.forEach((b) => {
            for (let a = 0; a < 14; a++) {
              const ang = (a / 14) * Math.PI * 2;
              ctx.strokeStyle = b.color;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(b.x, b.y);
              ctx.lineTo(b.x + Math.cos(ang) * 42, b.y + Math.sin(ang) * 42);
              ctx.stroke();
            }
          });
          drawCoupleSilhouette(ctx, w * 0.5, h * 0.86, 1.25);
        } else {
          // Decorated Christmas Tree
          drawPine(ctx, w * 0.5, h * 0.85, 175, "#1b5944", false);
          // Star on top
          ctx.fillStyle = "#ffe066";
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.85 - 178, 11, 0, Math.PI * 2);
          ctx.fill();
          // Ornaments
          const ornCols = ["#ff595e", "#ffca3a", "#8ac926", "#ff9ebb", "#72efdd"];
          for (let i = 0; i < 16; i++) {
            const row = Math.floor(i / 4);
            const ox = w * 0.5 + ((i % 4) - 1.5) * (16 + row * 7);
            const oy = h * 0.85 - 130 + row * 30;
            ctx.fillStyle = ornCols[i % ornCols.length];
            ctx.beginPath();
            ctx.arc(ox, oy, 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
          drawCoupleSilhouette(ctx, w * 0.28, h * 0.86, 1.05);
        }
        break;
      }
      default: {
        // Spring / Autumn / Summer scenic painting
        ctx.fillStyle = "rgba(255, 245, 200, 0.9)";
        ctx.beginPath();
        ctx.arc(w * 0.76, h * 0.24, 28, 0, Math.PI * 2);
        ctx.fill();
        drawHills(month.palette.hillFar, month.palette.groundTop);

        // Decorative tree on the left
        ctx.fillStyle = "#5c3d2e";
        ctx.fillRect(92, h * 0.52, 16, h * 0.32);
        const foliage =
          month.season === "autumn"
            ? "#d96b38"
            : month.season === "spring"
            ? "#ffb3c6"
            : "#4ca368";
        ctx.fillStyle = foliage;
        ctx.beginPath();
        ctx.arc(100, h * 0.48, 42, 0, Math.PI * 2);
        ctx.arc(76, h * 0.53, 30, 0, Math.PI * 2);
        ctx.arc(125, h * 0.53, 30, 0, Math.PI * 2);
        ctx.fill();

        // Scattered blossoms / leaves / flowers
        for (let i = 0; i < 20; i++) {
          ctx.fillStyle = i % 2 === 0 ? month.palette.accent : "#fff5d6";
          ctx.beginPath();
          ctx.arc((i * 43 + seed * 7) % w, h * 0.25 + ((i * 29) % (h * 0.55)), 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        drawCoupleSilhouette(ctx, w * 0.55, h * 0.86, 1.25);
        break;
      }
    }
  }

  const MAX_CONCURRENT = 4;
  const MAX_RETRIES = 4;
  const loadQueue = [];
  let activeLoads = 0;

  function enqueueEntry(entry, highPriority) {
    if (!entry || !entry.photoSrc || entry.type === "photo" || entry.loading || entry.queued) return;
    entry.queued = true;
    if (highPriority) {
      loadQueue.unshift(entry);
    } else {
      loadQueue.push(entry);
    }
    pumpQueue();
  }

  function pumpQueue() {
    while (activeLoads < MAX_CONCURRENT && loadQueue.length > 0) {
      const entry = loadQueue.shift();
      entry.queued = false;
      if (!entry || entry.type === "photo" || entry.loading) continue;
      startEntryLoad(entry);
    }
  }

  function startEntryLoad(entry) {
    entry.loading = true;
    activeLoads++;
    const img = new Image();
    img.decoding = "async";

    const done = () => {
      entry.loading = false;
      activeLoads = Math.max(0, activeLoads - 1);
      pumpQueue();
    };

    img.onload = () => {
      if (img.naturalWidth > 0) {
        entry.type = "photo";
        entry.source = img;
        entry.failed = false;
        done();
      } else {
        handleFail();
      }
    };

    const handleFail = () => {
      entry.retries = (entry.retries || 0) + 1;
      done();
      if (entry.retries <= MAX_RETRIES) {
        const delay = entry.retries * 450;
        setTimeout(() => {
          if (entry.type !== "photo") {
            enqueueEntry(entry, true);
          }
        }, delay);
      } else {
        entry.failed = true;
      }
    };

    img.onerror = handleFail;
    const retrySuffix = entry.retries > 0 ? (entry.photoSrc.includes("?") ? "&" : "?") + "retry=" + entry.retries : "";
    img.src = entry.photoSrc + retrySuffix;
  }

  function preloadAll(months) {
    months.forEach((month) => {
      month.paintings.forEach((painting) => {
        const fallbackCanvas = createFallbackCanvas(painting, month);
        const entry = {
          id: painting.id,
          type: "fallback",
          source: fallbackCanvas,
          fallback: fallbackCanvas,
          photoSrc: painting.image,
          loading: false,
          queued: false,
          retries: 0,
          failed: false,
        };
        cache.set(painting.id, entry);
        if (painting.image) {
          enqueueEntry(entry, false);
        }
      });
    });
  }

  function prioritizeMonth(month) {
    if (!month || !Array.isArray(month.paintings)) return;
    // Push current month's paintings to the front of the queue (in reverse so painting 1 loads first!)
    for (let i = month.paintings.length - 1; i >= 0; i--) {
      const entry = cache.get(month.paintings[i].id);
      if (!entry || entry.type === "photo") continue;
      if (entry.failed) {
        entry.failed = false;
        entry.retries = 0;
      }
      if (entry.queued) {
        const idx = loadQueue.indexOf(entry);
        if (idx > 0) {
          loadQueue.splice(idx, 1);
          loadQueue.unshift(entry);
        }
      } else if (!entry.loading) {
        enqueueEntry(entry, true);
      }
    }
    pumpQueue();
  }

  function getEntry(paintingId) {
    const entry = cache.get(paintingId);
    // Self-heal if a visible painting ever had a transient failure
    if (entry && entry.type === "fallback" && entry.failed && !entry.loading && !entry.queued) {
      entry.failed = false;
      entry.retries = 0;
      enqueueEntry(entry, true);
    }
    return entry;
  }

  function getDisplayDataURL(paintingId) {
    const entry = cache.get(paintingId);
    if (!entry) return "";
    if (entry.type === "photo") return entry.photoSrc;
    // Prefer real photo URL directly if available so Album / Modal never get stuck on fallback
    if (entry.photoSrc) return entry.photoSrc;
    return entry.fallback.toDataURL("image/png");
  }

  // Allow temporary local photo preview if user drops a photo directly
  function setCustomImage(paintingId, objectUrl) {
    const entry = cache.get(paintingId);
    if (!entry) return;
    const img = new Image();
    img.onload = () => {
      entry.type = "photo";
      entry.source = img;
      entry.photoSrc = objectUrl;
    };
    img.src = objectUrl;
  }

  return {
    preloadAll,
    prioritizeMonth,
    getEntry,
    getDisplayDataURL,
    setCustomImage,
  };
})();
