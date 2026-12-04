/**
 * Ana Oyun Motoru — Esra & Alihan: Bir Yılın Hikayesi
 */

(function () {
  const STORAGE_KEY = "esra_alihan_yilbasi_progress_v1";

  // Dynamic world layout per month so months can have 4, 5, 8, or 19 scrapbook paintings seamlessly!
  function getMonthLayout(month) {
    const count = (month && month.paintings && month.paintings.length) || 5;
    const isDense = count > 10;
    const spacing = isDense ? 480 : 620;
    const firstX = isDense ? 520 : 600;
    const paintingXs = [];
    for (let i = 0; i < count; i++) {
      paintingXs.push(firstX + i * spacing);
    }
    const gateX = firstX + (count - 1) * spacing + 400;
    const worldWidth = gateX + 200;

    const treeXs = [90, 320];
    for (let i = 0; i < count; i++) {
      const base = firstX + i * spacing;
      treeXs.push(base + Math.round(spacing * 0.48));
      if (!isDense && i < count - 1) treeXs.push(base + 440);
    }
    treeXs.push(gateX + 110);

    const lampXs = [220];
    for (let i = 0; i < count; i++) {
      if (!isDense || i % 2 === 0 || i === count - 1) {
        lampXs.push(firstX + i * spacing + Math.round(spacing * 0.34));
      }
    }
    lampXs.push(gateX + 80);

    return { worldWidth, paintingXs, gateX, treeXs, lampXs };
  }

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI elements
  const titleScreen = document.getElementById("titleScreen");
  const btnStartGame = document.getElementById("btnStartGame");
  const hud = document.getElementById("hud");
  const hudMonthName = document.getElementById("hudMonthName");
  const hudSeasonLabel = document.getElementById("hudSeasonLabel");
  const hudMonthIndex = document.getElementById("hudMonthIndex");
  const hudPips = document.getElementById("hudPips");
  const btnMonthsDrawer = document.getElementById("btnMonthsDrawer");
  const btnMute = document.getElementById("btnMute");
  const btnAlbum = document.getElementById("btnAlbum");
  const nowPlayingBadge = document.getElementById("nowPlayingBadge");
  const nowPlayingText = document.getElementById("nowPlayingText");

  const paintingModal = document.getElementById("paintingModal");
  const paintingModalImg = document.getElementById("paintingModalImg");
  const paintingModalTitle = document.getElementById("paintingModalTitle");
  const paintingModalDate = document.getElementById("paintingModalDate");
  const paintingModalCaption = document.getElementById("paintingModalCaption");
  const paintingModalPoet = document.getElementById("paintingModalPoet");
  const btnClosePainting = document.getElementById("btnClosePainting");

  const quoteModal = document.getElementById("quoteModal");
  const quoteMonthBadge = document.getElementById("quoteMonthBadge");
  const quoteTitle = document.getElementById("quoteTitle");
  const quoteText = document.getElementById("quoteText");
  const btnNextMonth = document.getElementById("btnNextMonth");

  const reminderToast = document.getElementById("reminderToast");

  const finaleModal = document.getElementById("finaleModal");
  const finaleFxCanvas = document.getElementById("finaleFireworksCanvas");
  const finaleFxCtx = finaleFxCanvas ? finaleFxCanvas.getContext("2d") : null;
  const finaleEyebrow = document.getElementById("finaleEyebrow");
  const finaleHeading = document.getElementById("finaleHeading");
  const finaleSubheading = document.getElementById("finaleSubheading");
  const finalePaperDate = document.getElementById("finalePaperDate");
  const finaleSalutation = document.getElementById("finaleSalutation");
  const finalePaperScroll = document.getElementById("finalePaperScroll");
  const finaleLetter = document.getElementById("finaleLetter");
  const finaleSignature = document.getElementById("finaleSignature");
  const finaleSignatureName = document.getElementById("finaleSignatureName");
  const btnOpenAlbumFromFinale = document.getElementById("btnOpenAlbumFromFinale");
  const btnRestartFromFinale = document.getElementById("btnRestartFromFinale");

  const monthsModal = document.getElementById("monthsModal");
  const monthsGrid = document.getElementById("monthsGrid");
  const btnCloseMonths = document.getElementById("btnCloseMonths");

  const albumModal = document.getElementById("albumModal");
  const albumGrid = document.getElementById("albumGrid");
  const albumFilterBar = document.getElementById("albumFilterBar");
  const albumSubCount = document.getElementById("albumSubCount");
  const btnCloseAlbum = document.getElementById("btnCloseAlbum");
  let activeAlbumFilter = "all";

  const touchControls = document.getElementById("touchControls");
  const btnTouchLeft = document.getElementById("btnTouchLeft");
  const btnTouchRight = document.getElementById("btnTouchRight");
  const btnTouchAction = document.getElementById("btnTouchAction");

  // State
  let width = window.innerWidth;
  let height = window.innerHeight;
  let groundY = Math.round(height * 0.78);
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let started = false;
  let introPlaying = false;
  let returnToFinaleAfterAlbum = false;
  let returnToAlbumAfterPainting = false;
  let currentMonthIdx = 0;
  let unlockedMonthIdx = 0;
  let viewedPaintings = new Set(); // painting.id
  let modalOpen = null; // null | 'painting' | 'quote' | 'finale' | 'months' | 'album'
  let activePainting = null;
  let isFinaleScene = false;
  let transitionAlpha = 0;
  let transitionTargetMonth = null;

  const player = {
    x: 190,
    vx: 0,
    facing: 1,
    walkCycle: 0,
    targetX: null, // click-to-walk target
    nearPainting: null,
    nearGate: false,
  };

  let cameraX = 0;
  let time = 0;
  let lastFrame = performance.now();

  const keys = { left: false, right: false };
  const touch = { left: false, right: false };

  let particles = [];
  let fireworks = [];
  let fireworkCooldown = 0;
  let finaleFxParticles = [];
  let finaleFxCooldown = 0;
  let finaleFxTimers = [];
  let paintingHitboxes = [];
  let toastTimeout = null;

  // Romantic animated backdrop state for the opening Title Screen
  let titleLanterns = [];
  let titleStars = [];
  let titleBokeh = [];
  let titleSnow = [];
  let titleShootingStar = null;
  let titleShootCd = 2.4;

  function initTitleBackdrop() {
    titleLanterns = [];
    for (let i = 0; i < 16; i++) {
      const depth = 0.45 + Math.random() * 0.72;
      titleLanterns.push({
        x: Math.random() * width,
        y: Math.random() * height,
        depth,
        vy: -(8 + depth * 12),
        swayAmp: 9 + Math.random() * 14,
        swaySpd: 0.45 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
      });
    }
    titleStars = [];
    for (let i = 0; i < 85; i++) {
      titleStars.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.58,
        r: 0.7 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        spd: 1.4 + Math.random() * 2.4,
      });
    }
    titleBokeh = [];
    for (let i = 0; i < 20; i++) {
      titleBokeh.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 18 + Math.random() * 44,
        vx: (Math.random() - 0.5) * 9,
        vy: -(4 + Math.random() * 8),
        alpha: 0.05 + Math.random() * 0.09,
        hue: i % 3 === 0 ? "255, 168, 194" : "255, 220, 148",
        phase: Math.random() * Math.PI * 2,
      });
    }
    titleSnow = [];
    for (let i = 0; i < 56; i++) {
      titleSnow.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.1 + Math.random() * 2.2,
        vy: 14 + Math.random() * 24,
        vx: (Math.random() - 0.5) * 14,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.5,
      });
    }
  }

  function updateTitleBackdrop(dt) {
    titleLanterns.forEach((l) => {
      l.y += l.vy * dt;
      if (l.y < -30) {
        l.y = height + 25;
        l.x = Math.random() * width;
      }
    });
    titleBokeh.forEach((b) => {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -60) {
        b.y = height + 50;
        b.x = Math.random() * width;
      }
    });
    titleSnow.forEach((s) => {
      s.x += (s.vx + Math.sin(time * 1.1 + s.phase) * 12) * dt;
      s.y += s.vy * dt;
      if (s.y > height + 10) {
        s.y = -10;
        s.x = Math.random() * width;
      }
      if (s.x > width + 15) s.x = -10;
      if (s.x < -15) s.x = width + 10;
    });
    if (titleShootingStar) {
      titleShootingStar.x += titleShootingStar.vx * dt;
      titleShootingStar.y += titleShootingStar.vy * dt;
      titleShootingStar.life -= dt * 1.3;
      if (titleShootingStar.life <= 0) titleShootingStar = null;
    } else {
      titleShootCd -= dt;
      if (titleShootCd <= 0) {
        titleShootingStar = {
          x: width * (0.14 + Math.random() * 0.65),
          y: height * (0.06 + Math.random() * 0.24),
          vx: 380 + Math.random() * 140,
          vy: 100 + Math.random() * 55,
          life: 1,
        };
        titleShootCd = 3.4 + Math.random() * 3.2;
      }
    }
  }

  function drawRomanticTitleBackdrop() {
    const waterTopY = Math.round(height * 0.72);

    // 1. Rich velvety romantic twilight sky (midnight plum -> rose dusk -> warm peach-gold horizon)
    const sky = ctx.createLinearGradient(0, 0, 0, waterTopY);
    sky.addColorStop(0, "#0f0b22");
    sky.addColorStop(0.32, "#28153b");
    sky.addColorStop(0.64, "#672e53");
    sky.addColorStop(0.88, "#be6c74");
    sky.addColorStop(1, "#f0b090");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Dreamy warm horizon bloom
    const bloom = ctx.createRadialGradient(width * 0.5, waterTopY, 20, width * 0.5, waterTopY, width * 0.68);
    bloom.addColorStop(0, "rgba(255, 202, 152, 0.36)");
    bloom.addColorStop(0.48, "rgba(235, 128, 156, 0.16)");
    bloom.addColorStop(1, "rgba(235, 128, 156, 0)");
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, width, height);

    // 2. Twinkling stars
    titleStars.forEach((s) => {
      const tw = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(time * s.spd + s.phase));
      ctx.fillStyle = `rgba(255, 246, 232, ${tw * 0.88})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Shooting star
    if (titleShootingStar) {
      ctx.save();
      const sg = ctx.createLinearGradient(
        titleShootingStar.x,
        titleShootingStar.y,
        titleShootingStar.x - titleShootingStar.vx * 0.14,
        titleShootingStar.y - titleShootingStar.vy * 0.14
      );
      sg.addColorStop(0, `rgba(255, 250, 232, ${titleShootingStar.life})`);
      sg.addColorStop(1, "rgba(255, 210, 175, 0)");
      ctx.strokeStyle = sg;
      ctx.lineWidth = 2.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(titleShootingStar.x, titleShootingStar.y);
      ctx.lineTo(
        titleShootingStar.x - titleShootingStar.vx * 0.14,
        titleShootingStar.y - titleShootingStar.vy * 0.14
      );
      ctx.stroke();
      ctx.restore();
    }

    // 3. Luminous warm pearl-gold full moon in upper-left sky
    const moonX = width * 0.14;
    const moonY = height * 0.2;
    const mHalo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 150);
    mHalo.addColorStop(0, "rgba(255, 236, 198, 0.48)");
    mHalo.addColorStop(0.42, "rgba(255, 184, 186, 0.18)");
    mHalo.addColorStop(1, "rgba(255, 184, 186, 0)");
    ctx.fillStyle = mHalo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 150, 0, Math.PI * 2);
    ctx.fill();

    const mDisk = ctx.createRadialGradient(moonX - 7, moonY - 7, 3, moonX, moonY, 32);
    mDisk.addColorStop(0, "#fffdf6");
    mDisk.addColorStop(0.72, "#ffeac2");
    mDisk.addColorStop(1, "#f0ca8e");
    ctx.fillStyle = mDisk;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 31, 0, Math.PI * 2);
    ctx.fill();

    // 4. Distant dark-plum skyline & hills + twinkling shore lights
    ctx.fillStyle = "#221434";
    ctx.beginPath();
    ctx.moveTo(0, waterTopY + 4);
    for (let x = 0; x <= width + 40; x += 36) {
      const hy = waterTopY - 28 - Math.sin(x * 0.0045 + 0.5) * 26 - Math.cos(x * 0.01) * 11;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(width, waterTopY + 4);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 48; i++) {
      const cx = (i * 79) % (width + 30);
      const cy = waterTopY - 5 - ((i * 19) % 16);
      const tw = 0.45 + 0.55 * Math.sin(time * 2.2 + i * 1.1);
      ctx.fillStyle = i % 4 === 0 ? `rgba(255, 178, 198, ${tw * 0.65})` : `rgba(255, 224, 152, ${tw * 0.72})`;
      ctx.fillRect(cx, cy, 2.2, 2.2);
    }

    // 5. Calm shimmering twilight sea with golden moon reflection
    const sea = ctx.createLinearGradient(0, waterTopY, 0, height);
    sea.addColorStop(0, "#43254b");
    sea.addColorStop(0.45, "#231637");
    sea.addColorStop(1, "#110d24");
    ctx.fillStyle = sea;
    ctx.fillRect(0, waterTopY, width, height - waterTopY);

    for (let r = 0; r < 14; r++) {
      const ry = waterTopY + 7 + r * ((height - waterTopY - 14) / 14);
      const rw = (42 - r * 1.4) + Math.sin(time * 2.2 + r * 1.1) * 10;
      const rx = moonX + Math.sin(time * 1.5 + r * 0.8) * 6;
      ctx.fillStyle = `rgba(255, 222, 165, ${0.32 - r * 0.018})`;
      ctx.beginPath();
      ctx.roundRect(rx - rw / 2, ry, rw, 2.4, 2);
      ctx.fill();
    }

    // 6. Floating warm Sky Lanterns (Dilek Fenerleri) rising across the scene
    titleLanterns.forEach((l) => {
      const lx = l.x + Math.sin(time * l.swaySpd + l.phase) * l.swayAmp;
      const ly = l.y;
      const lw = 9.5 * l.depth;
      const lh = 13.5 * l.depth;
      const flk = 0.86 + 0.14 * Math.sin(time * 4.8 + l.phase);

      const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, lh * 3.1);
      lg.addColorStop(0, `rgba(255, 206, 122, ${0.46 * l.depth * flk})`);
      lg.addColorStop(0.55, `rgba(255, 148, 96, ${0.15 * l.depth})`);
      lg.addColorStop(1, "rgba(255, 148, 96, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, lh * 3.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(lx, ly);
      const bg = ctx.createLinearGradient(0, -lh * 0.5, 0, lh * 0.5);
      bg.addColorStop(0, `rgba(255, 178, 102, ${0.88 * l.depth})`);
      bg.addColorStop(0.65, `rgba(255, 224, 152, ${0.95 * l.depth})`);
      bg.addColorStop(1, `rgba(255, 250, 226, ${0.95 * l.depth})`);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(-lw * 0.5, -lh * 0.5, lw, lh, lw * 0.35);
      ctx.fill();
      ctx.restore();
    });

    // 7. Delicate overhead champagne fairy-light garland draping gently across the top
    const sag = 34;
    ctx.save();
    ctx.strokeStyle = "rgba(255, 226, 172, 0.22)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(width * 0.25, 10 + sag, width * 0.5, 14);
    ctx.quadraticCurveTo(width * 0.75, 10 + sag, width, 10);
    ctx.stroke();
    for (let i = 1; i < 20; i++) {
      const t = i / 20;
      const gx = width * t;
      const localT = t < 0.5 ? t * 2 : (t - 0.5) * 2;
      const gy = 10 + Math.sin(localT * Math.PI) * (sag * 0.54);
      const tw = 0.55 + 0.45 * Math.sin(time * 3.2 + i * 0.8);
      const fg = ctx.createRadialGradient(gx, gy, 1, gx, gy, 14);
      fg.addColorStop(0, `rgba(255, 232, 168, ${0.62 * tw})`);
      fg.addColorStop(1, "rgba(255, 200, 140, 0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(gx, gy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 248, 220, ${0.92 * tw})`;
      ctx.beginPath();
      ctx.arc(gx, gy, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 8. Soft golden & rose bokeh light orbs + delicate drifting snow/stardust
    titleBokeh.forEach((b) => {
      const p = 0.75 + 0.25 * Math.sin(time * 1.4 + b.phase);
      const bg = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, b.r);
      bg.addColorStop(0, `rgba(${b.hue}, ${b.alpha * p})`);
      bg.addColorStop(1, `rgba(${b.hue}, 0)`);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    titleSnow.forEach((s) => {
      ctx.fillStyle = `rgba(255, 250, 244, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  let layout = getMonthLayout(window.MONTHS_DATA[0]);

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.viewed)) {
        viewedPaintings = new Set(saved.viewed);
      }
      if (typeof saved.unlockedMonthIdx === "number") {
        unlockedMonthIdx = Math.max(0, Math.min(11, saved.unlockedMonthIdx));
      }
    } catch (_) {}
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          viewed: Array.from(viewedPaintings),
          unlockedMonthIdx,
        })
      );
    } catch (_) {}
  }

  function getCurrentMonth() {
    return window.MONTHS_DATA[currentMonthIdx];
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (finaleFxCanvas && finaleFxCtx) {
      finaleFxCanvas.width = Math.floor(width * dpr);
      finaleFxCanvas.height = Math.floor(height * dpr);
      finaleFxCanvas.style.width = width + "px";
      finaleFxCanvas.style.height = height + "px";
      finaleFxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    groundY = Math.round(height * 0.78);
    initParticles();
    initTitleBackdrop();
  }

  function initParticles() {
    const month = getCurrentMonth();
    const count =
      month.weather === "rain_petals"
        ? 90
        : month.weather === "leaves_heavy" || month.weather === "snow_magic"
        ? 75
        : 55;

    const leafColors = ["#e07a38", "#f2b857", "#c44536", "#d96b38"];
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 28,
        vy:
          month.weather === "rain_petals"
            ? 220 + Math.random() * 140
            : month.weather === "fireflies" || month.weather === "fireflies_light" || month.weather === "stars"
            ? (Math.random() - 0.5) * 14
            : 24 + Math.random() * 44,
        size: 2.2 + Math.random() * 3.4,
        alpha: 0.35 + Math.random() * 0.6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2,
        phase: Math.random() * Math.PI * 2,
        special: Math.random() < 0.24,
        color: leafColors[i % leafColors.length],
      });
    }
  }

  function updateParticles(dt) {
    const month = getCurrentMonth();
    particles.forEach((p) => {
      if (month.weather === "fireflies" || month.weather === "fireflies_light" || month.weather === "stars") {
        p.x += Math.cos(time * 0.9 + p.phase) * 18 * dt;
        p.y += Math.sin(time * 1.1 + p.phase) * 14 * dt;
      } else {
        p.x += (p.vx + Math.sin(time * 1.2 + p.phase) * 18) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
      }

      if (p.y > height + 20) {
        p.y = -15;
        p.x = Math.random() * width;
      }
      if (p.y < -25) p.y = height + 10;
      if (p.x > width + 25) p.x = -15;
      if (p.x < -25) p.x = width + 15;
    });
  }

  function spawnFireworkBurst() {
    const cx = width * (0.18 + Math.random() * 0.64);
    const cy = height * (0.12 + Math.random() * 0.32);
    const palette = ["#ffd166", "#ff758f", "#72efdd", "#c77dff", "#fff3b0", "#ff9ebb"];
    const baseCol = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < 38; i++) {
      const ang = (i / 38) * Math.PI * 2 + Math.random() * 0.15;
      const spd = 60 + Math.random() * 140;
      fireworks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1.0,
        decay: 0.65 + Math.random() * 0.45,
        size: 2.2 + Math.random() * 2.2,
        color: i % 4 === 0 ? "#ffffff" : baseCol,
      });
    }
    window.SoundEngine.playFireworkPop();
  }

  function updateFireworks(dt) {
    if (isFinaleScene || (getCurrentMonth().id === 12 && player.x > Math.max(2400, layout.gateX - 2400))) {
      fireworkCooldown -= dt;
      if (fireworkCooldown <= 0) {
        spawnFireworkBurst();
        fireworkCooldown = isFinaleScene ? 0.75 + Math.random() * 0.8 : 2.1 + Math.random() * 1.5;
      }
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 85 * dt;
      f.vx *= 0.985;
      f.life -= f.decay * dt;
      if (f.life <= 0) fireworks.splice(i, 1);
    }
  }

  // Crisp side-framing fireworks for the New Year's Letter screen (bursting strictly in the sky left & right of the centered letter!)
  function getFinaleSideX(side) {
    const spread = finaleModal ? finaleModal.querySelector(".finale-spread") : null;
    if (spread) {
      const rect = spread.getBoundingClientRect();
      const leftMargin = rect.left;
      const rightMargin = width - rect.right;
      if (side === "left") {
        if (leftMargin > 60) {
          return Math.max(28, leftMargin * (0.28 + Math.random() * 0.52));
        }
        return width * (0.04 + Math.random() * 0.05);
      } else {
        if (rightMargin > 60) {
          return Math.min(width - 28, rect.right + rightMargin * (0.2 + Math.random() * 0.52));
        }
        return width * (0.91 + Math.random() * 0.05);
      }
    }
    return side === "left" ? width * 0.07 : width * 0.93;
  }

  function spawnFinaleSideBurst(side, normY, scale = 1, withSound = true) {
    const cx = getFinaleSideX(side);
    const cy = height * (normY !== undefined ? normY : 0.14 + Math.random() * 0.62);
    const palettes = [
      ["#ffe29a", "#ffd166", "#fff7db"],
      ["#ff8fab", "#ffb3c6", "#ffe5ec"],
      ["#ffd166", "#ff9ebb", "#ffffff"],
      ["#90e0ef", "#caf0f8", "#ffd166"],
      ["#e0aaff", "#ffd166", "#fff6e5"],
    ];
    const pal = palettes[Math.floor(Math.random() * palettes.length)];
    const count = Math.round(44 * scale);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
      const spd = (55 + Math.random() * 145) * scale;
      finaleFxParticles.push({
        x: cx,
        y: cy,
        px: cx,
        py: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1.0,
        decay: 0.56 + Math.random() * 0.42,
        size: (2.2 + Math.random() * 2.2) * Math.min(1.18, scale),
        color: pal[i % pal.length],
        sparkle: i % 3 === 0,
      });
    }
    // Inner shimmering gold ring
    const inner = Math.round(14 * scale);
    for (let i = 0; i < inner; i++) {
      const ang = (i / inner) * Math.PI * 2;
      const spd = (28 + Math.random() * 44) * scale;
      finaleFxParticles.push({
        x: cx,
        y: cy,
        px: cx,
        py: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.92,
        decay: 0.78 + Math.random() * 0.35,
        size: 1.9,
        color: "#ffffff",
        sparkle: true,
      });
    }
    if (withSound) window.SoundEngine.playFireworkPop();
  }

  function clearFinaleFx() {
    finaleFxTimers.forEach((id) => clearTimeout(id));
    finaleFxTimers = [];
    finaleFxParticles = [];
    if (finaleFxCtx) finaleFxCtx.clearRect(0, 0, width, height);
  }

  function updateAndRenderFinaleFx(dt) {
    if (!finaleFxCtx) return;
    if (modalOpen === "finale") {
      finaleFxCooldown -= dt;
      if (finaleFxCooldown <= 0) {
        const yLeft = 0.14 + Math.random() * 0.58;
        const yRight = 0.14 + Math.random() * 0.58;
        spawnFinaleSideBurst("left", yLeft, 0.92 + Math.random() * 0.22, true);
        finaleFxTimers.push(
          setTimeout(() => {
            if (modalOpen === "finale") {
              spawnFinaleSideBurst("right", yRight, 0.92 + Math.random() * 0.22, false);
            }
          }, 180 + Math.random() * 180)
        );
        finaleFxCooldown = 0.95 + Math.random() * 0.65;
      }
    }

    if (finaleFxParticles.length === 0) {
      if (modalOpen !== "finale") finaleFxCtx.clearRect(0, 0, width, height);
      return;
    }

    finaleFxCtx.clearRect(0, 0, width, height);
    finaleFxCtx.save();
    finaleFxCtx.globalCompositeOperation = "lighter";

    for (let i = finaleFxParticles.length - 1; i >= 0; i--) {
      const p = finaleFxParticles[i];
      p.px = p.x;
      p.py = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 105 * dt;
      p.vx *= 0.978;
      p.vy *= 0.985;
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        finaleFxParticles.splice(i, 1);
        continue;
      }

      const flicker = p.sparkle ? 0.55 + 0.45 * Math.sin(time * 28 + i) : 1;
      const alpha = Math.max(0, Math.min(1, p.life * flicker));

      // Luminous comet streak
      finaleFxCtx.strokeStyle = p.color;
      finaleFxCtx.globalAlpha = alpha * 0.75;
      finaleFxCtx.lineWidth = p.size * 0.85;
      finaleFxCtx.lineCap = "round";
      finaleFxCtx.beginPath();
      finaleFxCtx.moveTo(p.px, p.py);
      finaleFxCtx.lineTo(p.x, p.y);
      finaleFxCtx.stroke();

      // Bright glowing head
      finaleFxCtx.fillStyle = p.color;
      finaleFxCtx.globalAlpha = alpha;
      finaleFxCtx.beginPath();
      finaleFxCtx.arc(p.x, p.y, p.size * (0.45 + 0.55 * p.life), 0, Math.PI * 2);
      finaleFxCtx.fill();
    }
    finaleFxCtx.restore();
  }

  function updateHUD() {
    const month = getCurrentMonth();
    hudMonthName.textContent = month.name;
    hudSeasonLabel.textContent = month.seasonLabel;
    hudMonthIndex.textContent = `${month.id} / 12`;

    // Update painting progress indicator (jewel dots for <=10, sleek gold bar + counter for large scrapbook months)
    hudPips.innerHTML = "";
    const total = month.paintings.length;
    if (total > 10) {
      const viewedCount = month.paintings.filter((p) => viewedPaintings.has(p.id)).length;
      const pct = Math.round((viewedCount / total) * 100);
      hudPips.classList.add("hud-pips-compact");
      hudPips.innerHTML = `
        <span class="hud-bar-track" aria-hidden="true"><span class="hud-bar-fill" style="width:${pct}%"></span></span>
        <span class="hud-bar-count">${viewedCount} / ${total}</span>
      `;
    } else {
      hudPips.classList.remove("hud-pips-compact");
      month.paintings.forEach((p) => {
        const viewed = viewedPaintings.has(p.id);
        const pip = document.createElement("span");
        pip.className = "pip" + (viewed ? " viewed" : "");
        pip.title = p.title;
        hudPips.appendChild(pip);
      });
    }
  }

  function showToast(message) {
    reminderToast.textContent = message;
    reminderToast.classList.add("visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      reminderToast.classList.remove("visible");
    }, 2800);
  }

  function loadMonth(idx) {
    currentMonthIdx = Math.max(0, Math.min(11, idx));
    layout = getMonthLayout(getCurrentMonth());
    unlockedMonthIdx = Math.max(unlockedMonthIdx, currentMonthIdx);
    saveProgress();
    player.x = 180;
    player.vx = 0;
    player.facing = 1;
    player.targetX = null;
    cameraX = 0;
    isFinaleScene = false;
    fireworks = [];
    initParticles();
    updateHUD();
    if (window.ArtworkManager && window.ArtworkManager.prioritizeMonth) {
      window.ArtworkManager.prioritizeMonth(getCurrentMonth());
      const nextM = window.MONTHS_DATA[currentMonthIdx + 1];
      if (nextM) window.ArtworkManager.prioritizeMonth(nextM);
      window.ArtworkManager.prioritizeMonth(getCurrentMonth());
    }
    if (started) {
      const m = getCurrentMonth();
      window.SoundEngine.playMonthMusic(m);
      if (m.specialDay && m.specialDay.toastText) {
        showToast(m.specialDay.toastText);
      }
    }
  }

  function transitionToMonth(idx) {
    transitionTargetMonth = idx;
    transitionAlpha = 0.01;
    if (started && idx !== currentMonthIdx) {
      window.SoundEngine.beginTransitionFade(1800);
    }
  }

  function openPaintingModal(painting) {
    activePainting = painting;
    modalOpen = "painting";
    keys.left = false;
    keys.right = false;
    touch.left = false;
    touch.right = false;
    player.targetX = null;
    player.facing = 1; // Face right toward the enlarged gallery painting!

    const displayUrl = window.ArtworkManager.getDisplayDataURL(painting.id);
    paintingModalImg.src = displayUrl;
    // If real photo finishes loading a moment later, swap immediately
    const entry = window.ArtworkManager.getEntry(painting.id);
    if (entry && entry.type === "fallback" && entry.photoSrc) {
      const probe = new Image();
      probe.onload = () => {
        if (probe.naturalWidth > 0 && activePainting && activePainting.id === painting.id) {
          paintingModalImg.src = entry.photoSrc;
        }
      };
      probe.src = entry.photoSrc;
    }
    paintingModalTitle.textContent = painting.title;
    paintingModalDate.textContent = painting.date || getCurrentMonth().name;
    paintingModalCaption.textContent = painting.poet ? `“${painting.caption}”` : painting.caption;
    paintingModalPoet.textContent = painting.poet ? `— ${painting.poet}` : "";

    const alreadyViewed = viewedPaintings.has(painting.id);
    btnClosePainting.textContent = alreadyViewed
      ? "Devam Et"
      : "Kaydet & Devam";

    paintingModal.classList.add("open");
    if (painting.isSpecial) {
      window.SoundEngine.playMonthComplete();
      spawnFireworkBurst();
    } else {
      window.SoundEngine.playOpenPainting();
    }
  }

  function closePaintingModal() {
    if (activePainting) {
      const wasViewed = viewedPaintings.has(activePainting.id);
      viewedPaintings.add(activePainting.id);
      saveProgress();
      updateHUD();
      if (!wasViewed) {
        window.SoundEngine.playSaveMemory();
        const month = getCurrentMonth();
        const total = month.paintings.length;
        const count = month.paintings.filter((p) => viewedPaintings.has(p.id)).length;
        if (count === total) {
          showToast(`${month.name} ayının ${total} tablosunu da gördünüz! Şimdi sağdaki Ay Kapısı'na yürüyün ✨`);
        }
      }
    }
    paintingModal.classList.remove("open");
    activePainting = null;
    if (returnToAlbumAfterPainting) {
      returnToAlbumAfterPainting = false;
      modalOpen = "album";
      albumModal.classList.add("open");
    } else {
      modalOpen = null;
    }
  }

  function openMonthQuote() {
    const month = getCurrentMonth();
    modalOpen = "quote";
    keys.left = false;
    keys.right = false;
    touch.left = false;
    touch.right = false;
    player.targetX = null;

    quoteMonthBadge.textContent = `${month.name} • ${month.id} / 12`;
    quoteTitle.textContent = month.quoteTitle;
    quoteText.textContent = `“${month.quote}”`;

    if (month.id < 12) {
      const nextMonth = window.MONTHS_DATA[month.id];
      btnNextMonth.textContent = `${nextMonth.name} Ayına Geç →`;
    } else {
      btnNextMonth.textContent = "Yılbaşı Gecesine Geç ✨";
    }

    quoteModal.classList.add("open");
    window.SoundEngine.playMonthComplete();
  }

  function proceedFromQuote() {
    quoteModal.classList.remove("open");
    modalOpen = null;
    if (currentMonthIdx < 11) {
      unlockedMonthIdx = Math.max(unlockedMonthIdx, currentMonthIdx + 1);
      saveProgress();
      transitionToMonth(currentMonthIdx + 1);
    } else {
      if (window.FinaleCutscene && typeof window.FinaleCutscene.start === "function") {
        modalOpen = "finale_cutscene";
        window.FinaleCutscene.start(() => {
          openFinaleModal();
        });
      } else {
        openFinaleModal();
      }
    }
  }

  function openFinaleModal() {
    isFinaleScene = true;
    modalOpen = "finale";
    const f = window.GAME_CONFIG.finale;
    const totalCount = window.MONTHS_DATA.reduce((sum, m) => sum + m.paintings.length, 0);

    if (finaleEyebrow && f.eyebrow) finaleEyebrow.textContent = f.eyebrow;
    finaleHeading.textContent = f.heading;
    finaleSubheading.textContent = `12 Ay • ${totalCount} Anı • Tek Bir Hikaye`;
    if (finalePaperDate && f.paperDate) finalePaperDate.textContent = f.paperDate;
    if (finaleSalutation && f.salutation) finaleSalutation.textContent = f.salutation;

    finaleLetter.innerHTML = "";
    const paragraphs = Array.isArray(f.paragraphs)
      ? f.paragraphs
      : String(f.letter || "").split(/\n+/).filter(Boolean);
    paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      finaleLetter.appendChild(p);
    });
    if (finalePaperScroll) finalePaperScroll.scrollTop = 0;

    finaleSignature.textContent = f.signature || "";
    if (finaleSignatureName) finaleSignatureName.textContent = f.signatureName || "";
    const finaleWishEl = document.getElementById("finaleWishText");
    if (finaleWishEl && f.wishNote) finaleWishEl.textContent = `“${f.wishNote}”`;

    finaleModal.classList.add("open");
    if (f.music && f.music.src) {
      window.SoundEngine.playMonthMusic({ id: 12, name: "Yılbaşı Finali", music: f.music }, { keepCurrentOnError: true });
    }
    // Immediate symmetrical left & right fireworks salvo framing the centered letter!
    clearFinaleFx();
    finaleFxCooldown = 1.05;
    requestAnimationFrame(() => {
      spawnFinaleSideBurst("left", 0.24, 1.12, true);
      spawnFinaleSideBurst("right", 0.24, 1.12, false);
    });
    finaleFxTimers.push(
      setTimeout(() => spawnFinaleSideBurst("left", 0.52, 1.05, true), 220),
      setTimeout(() => spawnFinaleSideBurst("right", 0.52, 1.05, false), 280),
      setTimeout(() => spawnFinaleSideBurst("left", 0.16, 1.16, true), 520),
      setTimeout(() => spawnFinaleSideBurst("right", 0.16, 1.16, false), 580),
      setTimeout(() => spawnFinaleSideBurst("left", 0.68, 1.0, false), 820),
      setTimeout(() => spawnFinaleSideBurst("right", 0.68, 1.0, true), 860)
    );
    spawnFireworkBurst();
    setTimeout(spawnFireworkBurst, 350);
    setTimeout(spawnFireworkBurst, 750);
  }

  function openMonthsDrawer() {
    modalOpen = "months";
    monthsGrid.innerHTML = "";
    window.MONTHS_DATA.forEach((m, idx) => {
      const total = m.paintings.length;
      const viewedCount = m.paintings.filter((p) => viewedPaintings.has(p.id)).length;
      const card = document.createElement("button");
      card.className =
        "month-card" +
        (idx === currentMonthIdx ? " active" : "") +
        (viewedCount === total ? " completed" : "") +
        (m.specialDay ? " special-month" : "");
      const specialTag = m.specialDay
        ? `<span class="mc-special">${m.specialDay.shortBadge}</span>`
        : "";
      card.innerHTML = `
        <div class="mc-top">
          <span class="mc-num">${String(m.id).padStart(2, "0")}</span>
          ${specialTag}
        </div>
        <span class="mc-name">${m.name}</span>
        <span class="mc-meta">${viewedCount}/${total} Tablo ${viewedCount === total ? "♥" : ""}</span>
      `;
      card.addEventListener("click", () => {
        monthsModal.classList.remove("open");
        modalOpen = null;
        transitionToMonth(idx);
      });
      monthsGrid.appendChild(card);
    });
    monthsModal.classList.add("open");
  }

  function renderAlbumContent(filterMonthId) {
    activeAlbumFilter = filterMonthId || "all";
    albumGrid.innerHTML = "";
    albumGrid.scrollTop = 0;

    // Update filter pills active state
    albumFilterBar.querySelectorAll(".album-filter-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === String(activeAlbumFilter));
    });

    const list =
      activeAlbumFilter === "all"
        ? window.MONTHS_DATA
        : window.MONTHS_DATA.filter((m) => String(m.id) === String(activeAlbumFilter));

    list.forEach((m) => {
      const section = document.createElement("div");
      section.className = "album-month";
      const songLabel =
        m.music && m.music.title
          ? `<span class="album-song-tag">♪ ${m.music.title}${m.music.artist ? " — " + m.music.artist : ""}</span>`
          : "";
      section.innerHTML = `
        <div class="album-month-header">
          <div class="album-month-top">
            <div class="album-month-title-wrap">
              <span class="album-month-num">${String(m.id).padStart(2, "0")}</span>
              <h4>${m.name} <span>${m.seasonLabel}</span></h4>
            </div>
            ${songLabel}
          </div>
          <p class="album-quote">“${m.quote}”</p>
        </div>
        <div class="album-photos ${
          m.paintings.length === 8 || m.paintings.length === 4
            ? "cols-4"
            : m.paintings.length === 6 || m.paintings.length === 3
            ? "cols-3"
            : ""
        }"></div>
      `;
      const row = section.querySelector(".album-photos");
      m.paintings.forEach((p) => {
        const item = document.createElement("div");
        item.className = "album-item";
        const imgSrc = window.ArtworkManager.getDisplayDataURL(p.id);
        const capText = p.poet ? `${p.poet}` : p.caption;
        const badgeHtml =
          p.isSpecial && p.specialBadge
            ? `<span class="album-special-pill">${p.specialBadge}</span>`
            : "";
        item.innerHTML = `
          <img src="${imgSrc}" alt="${p.title}" loading="lazy" />
          ${badgeHtml}
          <div class="album-item-cap">
            <strong>${p.title}</strong>
            <span>${capText}</span>
          </div>
        `;
        item.addEventListener("click", () => {
          albumModal.classList.remove("open");
          returnToAlbumAfterPainting = returnToFinaleAfterAlbum;
          openPaintingModal(p);
        });
        row.appendChild(item);
      });
      albumGrid.appendChild(section);
    });
  }

  function openAlbumModal() {
    modalOpen = "album";
    const totalCount = window.MONTHS_DATA.reduce((sum, m) => sum + m.paintings.length, 0);
    if (albumSubCount) {
      albumSubCount.textContent = `Esra & Alihan • 12 Ay • ${totalCount} Anı Tablosu`;
    }

    // Build sleek month filter bar
    albumFilterBar.innerHTML = "";
    const allBtn = document.createElement("button");
    allBtn.className = "album-filter-pill";
    allBtn.dataset.filter = "all";
    allBtn.textContent = "Tümü";
    allBtn.addEventListener("click", () => renderAlbumContent("all"));
    albumFilterBar.appendChild(allBtn);

    window.MONTHS_DATA.forEach((m) => {
      const btn = document.createElement("button");
      btn.className = "album-filter-pill";
      btn.dataset.filter = String(m.id);
      btn.textContent = m.name;
      btn.addEventListener("click", () => renderAlbumContent(m.id));
      albumFilterBar.appendChild(btn);
    });

    renderAlbumContent("all");
    albumModal.classList.add("open");
  }

  function triggerInteraction() {
    if (!started || modalOpen) return;
    if (player.nearPainting) {
      openPaintingModal(player.nearPainting);
      return;
    }
    if (player.nearGate) {
      const month = getCurrentMonth();
      const total = month.paintings.length;
      const viewedCount = month.paintings.filter((p) => viewedPaintings.has(p.id)).length;
      if (viewedCount < total) {
        showToast(
          `Bu ayın ${total - viewedCount} tablosu daha var! Yine de geçmek için kapıda tekrar basabilirsin.`
        );
        if (player._gateWarnedMonth === month.id) {
          openMonthQuote();
          player._gateWarnedMonth = null;
        } else {
          player._gateWarnedMonth = month.id;
        }
      } else {
        openMonthQuote();
      }
    }
  }

  function update(dt) {
    time += dt;
    if (!started && !introPlaying) {
      updateTitleBackdrop(dt);
    }
    updateParticles(dt);
    updateFireworks(dt);

    // Smooth fade transition between months
    if (transitionTargetMonth !== null) {
      transitionAlpha += dt * 2.6;
      if (transitionAlpha >= 1) {
        loadMonth(transitionTargetMonth);
        transitionTargetMonth = null;
      }
    } else if (transitionAlpha > 0) {
      transitionAlpha = Math.max(0, transitionAlpha - dt * 2.2);
    }

    if (!started || modalOpen) {
      player.vx = 0;
      return;
    }

    // Movement
    const speed = 265;
    let moveDir = 0;
    if (keys.left || touch.left) moveDir -= 1;
    if (keys.right || touch.right) moveDir += 1;

    if (moveDir !== 0) {
      player.targetX = null;
      player.vx = moveDir * speed;
      player.facing = moveDir;
    } else if (player.targetX !== null) {
      const diff = player.targetX - player.x;
      if (Math.abs(diff) < 12) {
        player.targetX = null;
        player.vx = 0;
      } else {
        const dir = Math.sign(diff);
        player.vx = dir * speed;
        player.facing = dir;
      }
    } else {
      player.vx *= Math.pow(0.001, dt);
      if (Math.abs(player.vx) < 4) player.vx = 0;
    }

    player.x += player.vx * dt;
    player.x = Math.max(80, Math.min(layout.worldWidth - 90, player.x));

    if (Math.abs(player.vx) > 8) {
      const prevStep = Math.floor(player.walkCycle / Math.PI);
      player.walkCycle += dt * 9.5;
      const nextStep = Math.floor(player.walkCycle / Math.PI);
      if (nextStep > prevStep) {
        window.SoundEngine.playFootstep(getCurrentMonth().season);
      }
    }

    // Smooth camera following couple
    const desiredCam = Math.max(0, Math.min(layout.worldWidth - width, player.x - width * 0.42));
    cameraX += (desiredCam - cameraX) * Math.min(1, dt * 6.5);

    // Check nearby paintings & gate
    const month = getCurrentMonth();
    player.nearPainting = null;
    for (let i = 0; i < month.paintings.length; i++) {
      if (Math.abs(player.x - layout.paintingXs[i]) < 95) {
        player.nearPainting = month.paintings[i];
        break;
      }
    }
    player.nearGate = Math.abs(player.x - layout.gateX) < 95;

    // Update mobile action button highlight
    if (player.nearPainting) {
      btnTouchAction.classList.add("ready");
      btnTouchAction.textContent = "Tabloya Bak";
    } else if (player.nearGate) {
      btnTouchAction.classList.add("ready");
      btnTouchAction.textContent = "Aya Geç ✨";
    } else {
      btnTouchAction.classList.remove("ready");
      btnTouchAction.textContent = "İncele";
    }
  }

  function render() {
    if (!started && !introPlaying) {
      drawRomanticTitleBackdrop();
      return;
    }

    const month = getCurrentMonth();
    const R = window.WorldRenderer;

    R.drawSky(ctx, width, height, month, time);
    R.drawParallaxHills(ctx, width, height, groundY, cameraX, month);

    // Background trees
    layout.treeXs.forEach((tx, idx) => {
      const sx = tx - cameraX;
      if (sx > -180 && sx < width + 180) {
        const scale = 0.85 + (idx % 3) * 0.12;
        R.drawSeasonalTree(ctx, sx, groundY, scale, month, time, idx);
      }
    });

    // Lamp posts
    layout.lampXs.forEach((lx) => {
      const sx = lx - cameraX;
      if (sx > -140 && sx < width + 140) {
        R.drawLampPost(ctx, sx, groundY, month, time);
      }
    });

    // Festive fairy lights in December, February & 29 Eylül Anniversary!
    if (month.id === 12 || month.id === 2 || month.id === 9) {
      R.drawFairyLights(ctx, layout.lampXs, groundY, cameraX, width, time);
    }

    // Special milestone decorations (8 Nisan, 29 Eylül, 30 Ekim)
    R.drawSpecialMonthDecorations(ctx, width, height, groundY, cameraX, month, time, layout.paintingXs);

    // Ground & walkway
    R.drawGround(ctx, width, height, groundY, cameraX, month);

    // Paintings for this month (dynamic count: 5, 8, etc.)
    paintingHitboxes = [];
    month.paintings.forEach((painting, idx) => {
      const worldX = layout.paintingXs[idx];
      const sx = worldX - cameraX;
      if (sx > -220 && sx < width + 220) {
        const isNear = started && player.nearPainting && player.nearPainting.id === painting.id;
        const isViewed = viewedPaintings.has(painting.id);
        const box = R.drawPaintingFrame(ctx, sx, groundY, painting, idx, isNear, isViewed, time);
        paintingHitboxes.push({ painting, box, worldX });
      }
    });

    // Month Gate at the end of the lane
    const gateScreenX = layout.gateX - cameraX;
    if (gateScreenX > -180 && gateScreenX < width + 180) {
      const allViewed = month.paintings.every((p) => viewedPaintings.has(p.id));
      R.drawMonthGate(ctx, gateScreenX, groundY, month, allViewed, started && player.nearGate, time);
    }

    // Hand-holding couple characters (hidden in background while speaking beside zoomed painting on desktop)
    if (!(modalOpen === "painting" && width > 1020)) {
      R.drawCouple(
        ctx,
        player.x - cameraX,
        groundY,
        player,
        month,
        time,
        window.GAME_CONFIG.couple
      );
    }

    // Weather particles & fireworks
    R.drawWeatherParticles(ctx, particles, month, time);
    if (fireworks.length > 0) {
      R.drawFireworks(ctx, fireworks);
    }

    // Subtle helpful walking hint on Month 1 before moving
    if (started && !modalOpen && currentMonthIdx === 0 && player.x < 300 && viewedPaintings.size === 0) {
      ctx.save();
      const pulse = 0.72 + 0.28 * Math.sin(time * 3);
      ctx.globalAlpha = pulse;
      ctx.fillStyle = "rgba(18, 16, 30, 0.72)";
      const hint = "Sağa yürüyerek 5 tabloyu keşfet  →   (Ok tuşları / A-D / Dokun)";
      ctx.font = "600 13.5px 'Quicksand', sans-serif";
      const tw = ctx.measureText(hint).width + 32;
      ctx.beginPath();
      ctx.roundRect(width / 2 - tw / 2, groundY + 28, tw, 32, 16);
      ctx.fill();
      ctx.fillStyle = "#fff5db";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(hint, width / 2, groundY + 44);
      ctx.restore();
    }

    // Smooth fade transition curtain
    if (transitionAlpha > 0) {
      ctx.fillStyle = `rgba(12, 14, 28, ${Math.min(1, transitionAlpha)})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    update(dt);
    render();
    updateAndRenderFinaleFx(dt);
    requestAnimationFrame(loop);
  }

  // === Event Listeners ===
  window.addEventListener("resize", resize);

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;

    if (e.key === "e" || e.key === "E" || e.key === " " || e.key === "Enter" || e.key === "ArrowUp") {
      if (modalOpen === "painting") {
        e.preventDefault();
        closePaintingModal();
      } else if (modalOpen === "quote") {
        e.preventDefault();
        proceedFromQuote();
      } else if (!modalOpen && started) {
        e.preventDefault();
        triggerInteraction();
      }
    }

    if (e.key === "f" || e.key === "F") {
      toggleFullscreen();
      return;
    }

    if (e.key === "Escape") {
      if (modalOpen === "painting") closePaintingModal();
      else if (modalOpen === "months") {
        monthsModal.classList.remove("open");
        modalOpen = null;
      } else if (modalOpen === "album") {
        closeAlbumModal();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
  });

  // Canvas click / tap to inspect painting or walk there
  canvas.addEventListener("pointerdown", (e) => {
    if (!started || modalOpen) return;
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    // Check if user clicked on a painting frame
    for (const item of paintingHitboxes) {
      const b = item.box;
      if (cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) {
        if (Math.abs(player.x - item.worldX) < 160) {
          openPaintingModal(item.painting);
        } else {
          player.targetX = item.worldX;
        }
        return;
      }
    }

    // Check if user clicked on the Month Gate
    const gateScreenX = layout.gateX - cameraX;
    if (cx >= gateScreenX - 75 && cx <= gateScreenX + 75 && cy >= groundY - 220 && cy <= groundY + 10) {
      if (Math.abs(player.x - layout.gateX) < 140) {
        triggerInteraction();
      } else {
        player.targetX = layout.gateX;
      }
      return;
    }

    // Otherwise walk toward clicked world X
    player.targetX = Math.max(80, Math.min(layout.worldWidth - 90, cx + cameraX));
  });

  // Mobile touch buttons
  function bindHoldButton(el, prop) {
    const start = (e) => {
      e.preventDefault();
      touch[prop] = true;
    };
    const end = (e) => {
      e.preventDefault();
      touch[prop] = false;
    };
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointerleave", end);
    el.addEventListener("pointercancel", end);
  }
  bindHoldButton(btnTouchLeft, "left");
  bindHoldButton(btnTouchRight, "right");
  btnTouchAction.addEventListener("click", triggerInteraction);

  // UI buttons
  btnStartGame.addEventListener("click", () => {
    if (started || introPlaying) return;
    introPlaying = true;
    titleScreen.classList.add("leaving");
    setTimeout(() => {
      titleScreen.classList.add("hidden");
    }, 620);

    // Play soft snowy twilight music-box & wind during the opening cutscene; Ocak's song begins once entering Ocak!
    if (window.SoundEngine && window.SoundEngine.playIntroAmbience) {
      window.SoundEngine.playIntroAmbience();
    }
    window.SoundEngine.playOpenPainting();

    const enterGameWorld = () => {
      introPlaying = false;
      started = true;
      hud.classList.remove("hidden");
      touchControls.classList.remove("hidden");
      window.SoundEngine.playMonthMusic(getCurrentMonth());
    };

    if (window.IntroCutscene && typeof window.IntroCutscene.start === "function") {
      window.IntroCutscene.start(enterGameWorld);
    } else {
      enterGameWorld();
    }
  });

  btnClosePainting.addEventListener("click", closePaintingModal);
  paintingModal.addEventListener("click", (e) => {
    if (e.target === paintingModal) {
      closePaintingModal();
    }
  });
  btnNextMonth.addEventListener("click", proceedFromQuote);

  btnMonthsDrawer.addEventListener("click", openMonthsDrawer);
  btnCloseMonths.addEventListener("click", () => {
    monthsModal.classList.remove("open");
    modalOpen = null;
  });
  monthsModal.addEventListener("click", (e) => {
    if (e.target === monthsModal) {
      monthsModal.classList.remove("open");
      modalOpen = null;
    }
  });

  function closeAlbumModal() {
    albumModal.classList.remove("open");
    if (returnToFinaleAfterAlbum) {
      returnToFinaleAfterAlbum = false;
      modalOpen = "finale";
      finaleModal.classList.add("open");
      finaleFxCooldown = 0.65;
      requestAnimationFrame(() => {
        spawnFinaleSideBurst("left", 0.26, 1.05, false);
        spawnFinaleSideBurst("right", 0.26, 1.05, false);
      });
    } else {
      modalOpen = null;
    }
  }

  btnAlbum.addEventListener("click", () => {
    returnToFinaleAfterAlbum = false;
    openAlbumModal();
  });
  btnCloseAlbum.addEventListener("click", closeAlbumModal);
  albumModal.addEventListener("click", (e) => {
    if (e.target === albumModal) {
      closeAlbumModal();
    }
  });

  const muteSvgOn = document.getElementById("muteSvgOn");
  const muteSvgOff = document.getElementById("muteSvgOff");
  btnMute.addEventListener("click", () => {
    const isMuted = window.SoundEngine.toggleMute();
    if (muteSvgOn && muteSvgOff) {
      muteSvgOn.classList.toggle("hidden", isMuted);
      muteSvgOff.classList.toggle("hidden", !isMuted);
    }
  });

  // Fullscreen toggle (HUD button, Title Screen button & 'F' shortcut)
  const btnFullscreen = document.getElementById("btnFullscreen");
  const btnTitleFullscreen = document.getElementById("btnTitleFullscreen");
  const fsButtons = [btnFullscreen, btnTitleFullscreen].filter(Boolean);

  function getFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function isFullscreenSupported() {
    const el = document.documentElement;
    return Boolean(
      (document.fullscreenEnabled || document.webkitFullscreenEnabled) &&
        (el.requestFullscreen || el.webkitRequestFullscreen)
    );
  }

  function syncFullscreenUI() {
    const isFs = Boolean(getFullscreenElement());
    fsButtons.forEach((btn) => {
      const enterSvg = btn.querySelector(".fs-icon-enter");
      const exitSvg = btn.querySelector(".fs-icon-exit");
      const label = btn.querySelector(".fs-label");
      if (enterSvg) enterSvg.classList.toggle("hidden", isFs);
      if (exitSvg) exitSvg.classList.toggle("hidden", !isFs);
      if (label) label.textContent = isFs ? "Çık" : "Tam Ekran";
      btn.title = isFs ? "Tam ekrandan çık (F / Esc)" : "Tam ekran (F)";
    });
  }

  function toggleFullscreen() {
    if (!isFullscreenSupported()) return;
    const el = document.documentElement;
    if (!getFullscreenElement()) {
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) {
        try {
          const p = req.call(el);
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
      }
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) {
        try {
          const p = exit.call(document);
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
      }
    }
  }

  if (!isFullscreenSupported()) {
    fsButtons.forEach((btn) => btn.classList.add("hidden"));
  } else {
    fsButtons.forEach((btn) => btn.addEventListener("click", toggleFullscreen));
    document.addEventListener("fullscreenchange", () => {
      syncFullscreenUI();
      setTimeout(resize, 60);
    });
    document.addEventListener("webkitfullscreenchange", () => {
      syncFullscreenUI();
      setTimeout(resize, 60);
    });
    syncFullscreenUI();
  }

  btnOpenAlbumFromFinale.addEventListener("click", () => {
    clearFinaleFx();
    returnToFinaleAfterAlbum = true;
    finaleModal.classList.remove("open");
    openAlbumModal();
  });

  btnRestartFromFinale.addEventListener("click", () => {
    clearFinaleFx();
    if (window.FinaleCutscene && window.FinaleCutscene.close) window.FinaleCutscene.close();
    finaleModal.classList.remove("open");
    albumModal.classList.remove("open");
    paintingModal.classList.remove("open");
    quoteModal.classList.remove("open");
    monthsModal.classList.remove("open");

    modalOpen = null;
    isFinaleScene = false;
    returnToFinaleAfterAlbum = false;
    returnToAlbumAfterPainting = false;
    started = false;
    introPlaying = false;

    // Reset silently back to Month 1 ready for a fresh playthrough from the opening Title Screen
    currentMonthIdx = 0;
    layout = getMonthLayout(window.MONTHS_DATA[0]);
    player.x = 180;
    player.vx = 0;
    player.facing = 1;
    player.targetX = null;
    cameraX = 0;
    fireworks = [];
    initParticles();
    initTitleBackdrop();
    updateHUD();

    hud.classList.add("hidden");
    touchControls.classList.add("hidden");
    if (window.SoundEngine && window.SoundEngine.beginTransitionFade) {
      window.SoundEngine.beginTransitionFade(900);
    }
    titleScreen.classList.remove("hidden", "leaving");
  });

  // === Initialize ===
  const totalMemories = window.MONTHS_DATA.reduce((sum, m) => sum + m.paintings.length, 0);
  document.getElementById("titleHeading").textContent = window.GAME_CONFIG.title;
  document.getElementById("titleSubtitle").textContent = "Esra & Alihan";
  const yearTextEl = document.getElementById("titleYearText");
  if (yearTextEl) yearTextEl.textContent = `${window.GAME_CONFIG.yearLabel} • YILBAŞI ÖZEL`;
  if (window.MEKTUPLAR && window.MEKTUPLAR.giris) {
    const descEl = document.getElementById("titleDesc");
    const epiEl = document.getElementById("titleEpigraph");
    if (descEl && window.MEKTUPLAR.giris.aciklama) descEl.textContent = window.MEKTUPLAR.giris.aciklama;
    if (epiEl && window.MEKTUPLAR.giris.not) epiEl.textContent = `“${window.MEKTUPLAR.giris.not}”`;
  }
  window.GAME_CONFIG.finale.subheading = `12 Ay • ${totalMemories} Anı • Tek Bir Hikaye`;

  window.SoundEngine.onTrackChange((info) => {
    if (!info || !info.title) {
      nowPlayingBadge.classList.add("hidden");
      return;
    }
    const label = info.artist ? `${info.title} — ${info.artist}` : info.title;
    nowPlayingText.textContent = label;
    nowPlayingBadge.classList.remove("hidden");
    nowPlayingBadge.classList.toggle("muted", Boolean(info.muted));
  });

  window.ArtworkManager.preloadAll(window.MONTHS_DATA);
  loadProgress();
  resize();
  updateHUD();
  requestAnimationFrame(loop);
})();
