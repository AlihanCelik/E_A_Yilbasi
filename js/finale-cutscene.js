/**
 * Yılbaşı Finali Animasyon Sahnesi — Esra & Alihan (Gece Yarısı, Havai Fişekler, Sarılma & Mühürlü Mektup Zarfı)
 * Aralık ayı tamamlandığında yılbaşı mektubunu açmadan önce oynayan sinematik final sahnesi.
 */

window.FinaleCutscene = (function () {
  const root = document.getElementById("finaleCutscene");
  const canvas = document.getElementById("finaleCutsceneCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const bubbleEl = document.getElementById("finaleBubble");
  const speakerNameEl = document.getElementById("finaleSpeakerName");
  const bubbleTextEl = document.getElementById("finaleBubbleText");
  const dotsEl = document.getElementById("finaleDots");
  const btnNext = document.getElementById("btnFinaleNext");
  const btnSkip = document.getElementById("btnSkipFinaleCutscene");
  const fadeCurtain = document.getElementById("finaleCutsceneFade");

  let running = false;
  let rafId = null;
  let onDoneCallback = null;

  let w = window.innerWidth;
  let h = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let groundY = Math.round(h * 0.78);
  let lastNow = 0;
  let time = 0;

  // Phase: "walk_in" | "dialogue" | "envelope_open" | "finishing"
  let phase = "walk_in";
  let lines = [];
  let lineIdx = -1;
  let fullText = "";
  let typedChars = 0;
  let typeAccum = 0;
  let isTyping = false;

  let coupleScale = 1.24;
  let coupleX = -110;
  let stopX = 360;
  let treeX = 760;
  let benchX = 220;
  let couplePlayer = { vx: 0, facing: 1, walkCycle: 0 };
  let lastStepHalf = 0;

  // Pose: "walk_kokina" | "embrace"
  let currentPose = "walk_kokina";
  let prevPose = "walk_kokina";
  let poseBlend = 1;
  let activeSpeaker = null;
  let speakerPop = 0;

  // Midnight celebration states
  let fireworksActive = false;
  let fwCooldown = 0;
  let yearGlow = 0;
  let targetYearGlow = 0;
  let envelopeShown = false;
  let envelopeProgress = 0; // 0 -> 1 rise in
  let envelopeZoom = 0;     // 0 -> 1 fly to center & open

  const hugPoseImg = new Image();
  hugPoseImg.src = "assets/cutscene-finale-hug.png";
  const kokinaImg = new Image();
  kokinaImg.src = "assets/kokina-bouquet.png";
  const walkKokinaPreload = new Image();
  walkKokinaPreload.src = "assets/couple-upper-kokina.png";

  let snowflakes = [];
  let stars = [];
  let skyLanterns = [];
  let fireworks = [];
  let floatingHearts = [];
  let sparkles = [];

  const sceneMonth = {
    id: 12,
    slug: "finale_scene",
    name: "Aralık",
    season: "newyear",
    timeOfDay: "night",
    palette: {
      skyTop: "#09081b",
      skyMid: "#21153d",
      skyBottom: "#7b3d5c",
      hillFar: "#1a1230",
      hillNear: "#24193c",
      groundTop: "#eef2fc",
      groundBottom: "#c3c9e0",
      accent: "#ffd88a",
      lampGlow: "rgba(255, 214, 142, 0.72)",
    },
  };

  function getScript() {
    if (window.MEKTUPLAR && Array.isArray(window.MEKTUPLAR.finalDiyaloglari) && window.MEKTUPLAR.finalDiyaloglari.length) {
      return window.MEKTUPLAR.finalDiyaloglari;
    }
    return [
      { kim: "esra", soz: "On iki ayın hepsini el ele baştan yürüdük… Her karede yeniden aynı heyecanı hissettim!" },
      { kim: "alihan", soz: "Koca bir yılı birlikte geride bıraktık prensesim… Saat tam on iki oldu, gökyüzüne bak!", efekt: "midnight_fireworks" },
      { kim: "esra", soz: "Vay canına, gökyüzü ışıl ışıl! Mutlu yıllar aşkım… İyi ki her anımda yanımdasın!", efekt: "embrace" },
      { kim: "alihan", soz: "Mutlu yıllar ballı turtam… Bu yılbaşı gecesi için sana içimden gelenleri yazdığım bir mektup var.", efekt: "envelope" },
      { kim: "esra", soz: "Bir mektup mu?! Hemen açıp okuyalım birtanem!", efekt: "open_letter" },
    ];
  }

  function resize() {
    if (!canvas || !ctx) return;
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    groundY = Math.round(h * 0.78);
    coupleScale = w < 640 ? 1.02 : w < 960 ? 1.16 : 1.28;
    stopX = Math.round(w * 0.48);
    treeX = w < 720 ? Math.round(w * 0.86) : Math.round(Math.min(w - 130, stopX + Math.min(340, w * 0.32)));
    benchX = w < 720 ? Math.round(w * 0.16) : Math.round(Math.max(110, stopX - Math.min(240, w * 0.24)));

    if (phase === "dialogue" || phase === "envelope_open") {
      coupleX = stopX;
      positionBubble();
    }
    initBackdrop();
  }

  function initBackdrop() {
    snowflakes = [];
    for (let i = 0; i < 66; i++) {
      snowflakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.2 + Math.random() * 2.4,
        vy: 15 + Math.random() * 28,
        vx: (Math.random() - 0.5) * 16,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.54,
      });
    }
    stars = [];
    for (let i = 0; i < 78; i++) {
      stars.push({
        x: Math.random() * w,
        y: 62 + Math.random() * (groundY * 0.48),
        r: 0.75 + Math.random() * 1.7,
        phase: Math.random() * Math.PI * 2,
        spd: 1.4 + Math.random() * 2.4,
      });
    }
    skyLanterns = [];
    for (let i = 0; i < 12; i++) {
      const depth = 0.42 + Math.random() * 0.65;
      skyLanterns.push({
        x: Math.random() * w,
        y: 80 + Math.random() * (groundY - 170),
        depth,
        vy: -(7 + depth * 10),
        swayAmp: 8 + Math.random() * 11,
        swaySpd: 0.48 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function setPose(nextPose) {
    if (nextPose === currentPose) return;
    prevPose = currentPose;
    currentPose = nextPose;
    poseBlend = 0;
  }

  function spawnSkyFirework(nx, ny, scale = 1, withSound = true) {
    const cx = w * (nx !== undefined ? nx : 0.14 + Math.random() * 0.72);
    const cy = 90 + (groundY - 210) * (ny !== undefined ? ny : 0.12 + Math.random() * 0.55);
    const palettes = [
      ["#ffe29a", "#ffd166", "#fff8e0"],
      ["#ff8fab", "#ffb3c6", "#fff0f4"],
      ["#ffd166", "#ff9ebb", "#ffffff"],
      ["#90e0ef", "#caf0f8", "#ffd166"],
      ["#e0aaff", "#ffd88a", "#fff7eb"],
    ];
    const pal = palettes[Math.floor(Math.random() * palettes.length)];
    const count = Math.round(42 * scale);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
      const spd = (55 + Math.random() * 145) * scale;
      fireworks.push({
        x: cx,
        y: cy,
        px: cx,
        py: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1.0,
        decay: 0.58 + Math.random() * 0.4,
        size: (2.0 + Math.random() * 2.2) * Math.min(1.15, scale),
        color: pal[i % pal.length],
        sparkle: i % 3 === 0,
      });
    }
    if (withSound && window.SoundEngine && window.SoundEngine.playFireworkPop) {
      window.SoundEngine.playFireworkPop();
    }
  }

  function spawnHearts(count) {
    for (let i = 0; i < count; i++) {
      floatingHearts.push({
        x: coupleX + (Math.random() - 0.5) * 85 * coupleScale,
        y: groundY - (130 + Math.random() * 55) * coupleScale,
        vx: (Math.random() - 0.5) * 24,
        vy: -(34 + Math.random() * 32),
        size: 5 + Math.random() * 4.5,
        life: 1,
        decay: 0.4 + Math.random() * 0.25,
        color: i % 2 === 0 ? "#ff85a8" : "#ffd875",
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function spawnSparkles(cx, cy, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 115;
      sparkles.push({
        x: cx + (Math.random() - 0.5) * 32,
        y: cy + (Math.random() - 0.5) * 32,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 16,
        r: 1.5 + Math.random() * 2.5,
        life: 1,
        decay: 0.65 + Math.random() * 0.45,
        color: i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#ffd88a" : "#ffabc3",
      });
    }
  }

  function buildDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = "";
    lines.forEach((_, idx) => {
      const dot = document.createElement("span");
      dot.className = "intro-dot" + (idx < lineIdx ? " done" : idx === lineIdx ? " active" : "");
      dotsEl.appendChild(dot);
    });
  }

  function getHeadScreenPos(speaker) {
    const isEsra = speaker === "esra";
    if (currentPose === "embrace") {
      return isEsra
        ? { x: coupleX - 18 * coupleScale, y: groundY - 184 * coupleScale }
        : { x: coupleX + 14 * coupleScale, y: groundY - 198 * coupleScale };
    }
    return {
      x: coupleX + (isEsra ? -34 : 34) * coupleScale,
      y: groundY - (isEsra ? 182 : 198) * coupleScale,
    };
  }

  function positionBubble() {
    if (!bubbleEl || !activeSpeaker) return;
    const head = getHeadScreenPos(activeSpeaker);
    const bubbleW = Math.min(336, w * 0.84);
    const halfW = bubbleW / 2;
    const margin = 18;
    const highestHeadY = groundY - 210 * coupleScale;

    const xNudge = activeSpeaker === "esra" ? -42 : 48;
    const idealCenterX = head.x + xNudge;
    const clampedX = Math.max(halfW + margin, Math.min(w - halfW - margin, idealCenterX));
    const bubbleBottomY = Math.max(190, Math.min(highestHeadY - 14, head.y - 20));
    const tailOffsetPx = Math.max(26, Math.min(bubbleW - 26, head.x - (clampedX - halfW)));

    bubbleEl.style.left = clampedX + "px";
    bubbleEl.style.top = bubbleBottomY + "px";
    bubbleEl.style.setProperty("--tail-x", tailOffsetPx + "px");
  }

  function showLine(idx) {
    lineIdx = idx;
    const item = lines[idx];
    if (!item) {
      beginEnvelopeOpen();
      return;
    }

    activeSpeaker = item.kim === "alihan" ? "alihan" : "esra";
    speakerPop = 1.0;
    fullText = item.soz || "";
    typedChars = 0;
    typeAccum = 0;
    isTyping = true;

    bubbleEl.classList.remove("hidden", "speaker-esra", "speaker-alihan");
    bubbleEl.classList.add(activeSpeaker === "esra" ? "speaker-esra" : "speaker-alihan");
    speakerNameEl.textContent = activeSpeaker === "esra" ? "ESRA" : "ALİHAN";
    bubbleTextEl.textContent = "";
    bubbleTextEl.classList.add("typing");

    positionBubble();
    requestAnimationFrame(() => bubbleEl.classList.add("visible"));

    buildDots();
    if (btnNext) {
      btnNext.textContent = idx === lines.length - 1 ? "Mektubu Aç ♥" : "Devam →";
    }

    if (window.SoundEngine && window.SoundEngine.playDialogueChime) {
      window.SoundEngine.playDialogueChime(activeSpeaker);
    }

    if (item.efekt === "midnight_fireworks") {
      fireworksActive = true;
      targetYearGlow = 1.0;
      fwCooldown = 0.85;
      spawnSkyFirework(0.22, 0.24, 1.12, true);
      setTimeout(() => running && spawnSkyFirework(0.76, 0.22, 1.15, true), 240);
      setTimeout(() => running && spawnSkyFirework(0.5, 0.14, 1.25, false), 460);
    } else if (item.efekt === "embrace") {
      fireworksActive = true;
      targetYearGlow = 1.0;
      setPose("embrace");
      positionBubble();
      spawnHearts(14);
      spawnSkyFirework(0.3, 0.2, 1.05, true);
      if (window.SoundEngine && window.SoundEngine.playSaveMemory) {
        window.SoundEngine.playSaveMemory();
      }
    } else if (item.efekt === "envelope") {
      fireworksActive = true;
      targetYearGlow = 1.0;
      setPose("embrace");
      envelopeShown = true;
      envelopeProgress = 0;
      const envX = coupleX + Math.min(185, w * 0.2);
      const envY = groundY - 145 * coupleScale;
      spawnSparkles(envX, envY, 34);
      if (window.SoundEngine && window.SoundEngine.playOpenPainting) {
        window.SoundEngine.playOpenPainting();
      }
    } else if (item.efekt === "open_letter") {
      envelopeShown = true;
      spawnHearts(10);
      spawnSkyFirework(0.72, 0.28, 1.1, true);
    }
  }

  function advanceDialogue() {
    if (!running) return;
    if (phase === "walk_in") {
      coupleX = stopX;
      couplePlayer.vx = 0;
      phase = "dialogue";
      showLine(0);
      return;
    }
    if (phase !== "dialogue") return;

    if (isTyping) {
      typedChars = fullText.length;
      bubbleTextEl.textContent = fullText;
      bubbleTextEl.classList.remove("typing");
      isTyping = false;
      return;
    }

    if (lineIdx + 1 < lines.length) {
      showLine(lineIdx + 1);
    } else {
      beginEnvelopeOpen();
    }
  }

  function beginEnvelopeOpen() {
    phase = "envelope_open";
    activeSpeaker = null;
    envelopeShown = true;
    envelopeProgress = 1;
    envelopeZoom = 0;
    bubbleEl.classList.remove("visible");
    spawnHearts(12);
    spawnSkyFirework(0.24, 0.22, 1.15, true);
    spawnSkyFirework(0.76, 0.22, 1.15, false);
    if (window.SoundEngine && window.SoundEngine.playMonthComplete) {
      window.SoundEngine.playMonthComplete();
    }
  }

  function finishCutscene() {
    if (phase === "backdrop" || phase === "finishing") return;
    // Stay open seamlessly as the live magical backdrop behind the New Year's Letter!
    phase = "backdrop";
    activeSpeaker = null;
    envelopeShown = false;
    fireworksActive = false; // Letter modal runs its own crisp twin side fireworks
    targetYearGlow = 1.0;
    setPose("embrace");
    coupleX = stopX;
    couplePlayer.vx = 0;

    bubbleEl.classList.remove("visible");
    fadeCurtain.classList.remove("on");
    root.classList.add("backdrop-mode");
    window.removeEventListener("keydown", onKeyDown, true);

    if (typeof onDoneCallback === "function") {
      const cb = onDoneCallback;
      onDoneCallback = null;
      cb();
    }
  }

  function close() {
    running = false;
    phase = "finishing";
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    root.classList.remove("active", "backdrop-mode");
    root.classList.add("hidden");
    fadeCurtain.classList.remove("on");
    window.removeEventListener("resize", resize);
    window.removeEventListener("keydown", onKeyDown, true);
  }

  function onKeyDown(e) {
    if (!running) return;
    if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight" || e.key === "e" || e.key === "E") {
      e.preventDefault();
      e.stopImmediatePropagation();
      advanceDialogue();
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopImmediatePropagation();
      finishCutscene();
    }
  }

  function drawDecoratedNewYearTree(tx) {
    const scale = coupleScale * 1.05;
    ctx.save();
    ctx.translate(tx, groundY);

    // Warm golden tree aura
    const glow = ctx.createRadialGradient(0, -110 * scale, 10, 0, -110 * scale, 125 * scale);
    glow.addColorStop(0, "rgba(255, 224, 148, 0.3)");
    glow.addColorStop(1, "rgba(255, 224, 148, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -110 * scale, 125 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = "#3f2622";
    ctx.fillRect(-10 * scale, -26 * scale, 20 * scale, 28 * scale);

    // Layered snowy pine tiers
    const tiers = [
      { y: -22, w: 66, h: 64 },
      { y: -64, w: 54, h: 58 },
      { y: -104, w: 42, h: 52 },
      { y: -140, w: 28, h: 42 },
    ];
    tiers.forEach((t, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? "#183d38" : "#1f4b44";
      ctx.beginPath();
      ctx.moveTo(0, (t.y - t.h) * scale);
      ctx.lineTo(-t.w * scale, t.y * scale);
      ctx.lineTo(t.w * scale, t.y * scale);
      ctx.closePath();
      ctx.fill();

      // Delicate snow trim on branch tips
      ctx.strokeStyle = "rgba(240, 245, 255, 0.55)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-t.w * 0.85 * scale, (t.y - 2) * scale);
      ctx.quadraticCurveTo(0, (t.y + 5) * scale, t.w * 0.85 * scale, (t.y - 2) * scale);
      ctx.stroke();
    });

    // Twinkling champagne & crimson ornaments
    const bulbs = [
      [-26, -42], [22, -46], [0, -36],
      [-22, -80], [18, -84], [-4, -74],
      [-14, -116], [14, -118], [0, -108],
      [-7, -148], [8, -146],
    ];
    bulbs.forEach(([bx, by], i) => {
      const tw = 0.55 + 0.45 * Math.sin(time * 3.8 + i * 1.1);
      const col = i % 3 === 0 ? "#ff6b8b" : i % 3 === 1 ? "#ffd875" : "#fff5db";
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.45 * tw;
      ctx.beginPath();
      ctx.arc(bx * scale, by * scale, 7.5 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(bx * scale, by * scale, 3.1 * scale, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Radiant golden star on top
    const starY = -186 * scale;
    const starPulse = 0.85 + 0.15 * Math.sin(time * 4.2);
    const sg = ctx.createRadialGradient(0, starY, 2, 0, starY, 26 * scale);
    sg.addColorStop(0, `rgba(255, 242, 185, ${0.85 * starPulse})`);
    sg.addColorStop(1, "rgba(255, 212, 120, 0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, starY, 26 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff4cc";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 === 0 ? 11 : 4.5) * scale;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const sx = Math.cos(a) * r;
      const sy = starY + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSceneBackdrop() {
    const waterTopY = groundY - 68;

    // 1. Deep romantic New Year's Eve midnight sky
    const sky = ctx.createLinearGradient(0, 0, 0, waterTopY);
    sky.addColorStop(0, "#08071a");
    sky.addColorStop(0.35, "#1a1238");
    sky.addColorStop(0.7, "#45234d");
    sky.addColorStop(1, "#9a546d");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 2. Twinkling stars
    stars.forEach((s) => {
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * s.spd + s.phase));
      ctx.fillStyle = `rgba(255, 248, 234, ${tw * 0.9})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Soft shimmering "2027" starlight sky emblem when midnight strikes!
    if (yearGlow > 0.02) {
      ctx.save();
      const yx = w * 0.5;
      const yy = Math.max(108, groundY * 0.21);
      ctx.globalAlpha = Math.min(1, yearGlow) * (0.78 + 0.14 * Math.sin(time * 2.4));
      ctx.font = "700 " + Math.round(Math.min(64, w * 0.075)) + "px 'Playfair Display', Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(255, 215, 130, 0.85)";
      ctx.shadowBlur = 24;
      ctx.fillStyle = "#fff5d8";
      ctx.fillText("2027", yx, yy);
      ctx.shadowBlur = 0;
      ctx.font = "600 11px 'Quicksand', sans-serif";
      ctx.fillStyle = "rgba(255, 232, 185, 0.88)";
      ctx.fillText("✦  MUTLU YILLAR  ✦", yx, yy + 36);
      ctx.restore();
    }

    // 4. Glowing pearl-gold moon
    const moonX = w * 0.16;
    const moonY = Math.max(110, waterTopY * 0.3);
    const mGlow = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 135);
    mGlow.addColorStop(0, "rgba(255, 238, 198, 0.45)");
    mGlow.addColorStop(0.45, "rgba(255, 190, 195, 0.16)");
    mGlow.addColorStop(1, "rgba(255, 190, 195, 0)");
    ctx.fillStyle = mGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 135, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff3d0";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 27, 0, Math.PI * 2);
    ctx.fill();

    // 5. Sky lanterns drifting upward
    skyLanterns.forEach((l) => {
      const lx = l.x + Math.sin(time * l.swaySpd + l.phase) * l.swayAmp;
      const ly = l.y;
      const lw = 8.5 * l.depth;
      const lh = 12 * l.depth;
      const flk = 0.86 + 0.14 * Math.sin(time * 4.8 + l.phase);

      const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, lh * 2.8);
      lg.addColorStop(0, `rgba(255, 206, 122, ${0.42 * l.depth * flk})`);
      lg.addColorStop(1, "rgba(255, 152, 96, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, lh * 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 224, 152, ${0.92 * l.depth})`;
      ctx.beginPath();
      ctx.roundRect(lx - lw / 2, ly - lh / 2, lw, lh, lw * 0.35);
      ctx.fill();
    });

    // 6. Midnight sky fireworks bursting in the starry sky above the water!
    if (fireworks.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      fireworks.forEach((p) => {
        const flk = p.sparkle ? 0.55 + 0.45 * Math.sin(time * 26 + p.x) : 1;
        const alpha = Math.max(0, Math.min(1, p.life * flk));
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = alpha * 0.72;
        ctx.lineWidth = p.size * 0.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.45 + 0.55 * p.life), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // 7. Distant hills, twinkling city shore lights & calm shimmering water
    ctx.fillStyle = "#1d1332";
    ctx.beginPath();
    ctx.moveTo(0, waterTopY + 4);
    for (let x = 0; x <= w + 40; x += 36) {
      const hy = waterTopY - 24 - Math.sin(x * 0.005 + 0.6) * 20;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(w, waterTopY + 4);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 40; i++) {
      const cx = (i * 89) % (w + 30);
      const cy = waterTopY - 4 - ((i * 19) % 12);
      const tw = 0.45 + 0.55 * Math.sin(time * 2.1 + i);
      ctx.fillStyle = `rgba(255, 224, 156, ${tw * 0.72})`;
      ctx.fillRect(cx, cy, 2.2, 2.2);
    }

    const sea = ctx.createLinearGradient(0, waterTopY, 0, groundY);
    sea.addColorStop(0, "#351e45");
    sea.addColorStop(0.55, "#1f1537");
    sea.addColorStop(1, "#130f29");
    ctx.fillStyle = sea;
    ctx.fillRect(0, waterTopY, w, groundY - waterTopY);

    for (let r = 0; r < 10; r++) {
      const ry = waterTopY + 6 + r * ((groundY - waterTopY - 10) / 10);
      const rw = 34 - r * 1.4 + Math.sin(time * 2.3 + r) * 8;
      ctx.fillStyle = `rgba(255, 224, 168, ${0.32 - r * 0.022})`;
      ctx.beginPath();
      ctx.roundRect(moonX - rw / 2, ry, rw, 2.2, 2);
      ctx.fill();
    }

    // 8. Waterfront railing with warm twinkling fairy bulbs
    const railTopY = groundY - 36;
    ctx.strokeStyle = "rgba(18, 13, 32, 0.88)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, railTopY);
    ctx.lineTo(w, railTopY);
    ctx.stroke();

    ctx.lineWidth = 1.6;
    for (let px = 16; px < w; px += 34) {
      ctx.beginPath();
      ctx.moveTo(px, railTopY);
      ctx.lineTo(px, groundY);
      ctx.stroke();
    }
    for (let px = 28; px < w; px += 52) {
      const tw = 0.55 + 0.45 * Math.sin(time * 3.1 + px * 0.04);
      const rg = ctx.createRadialGradient(px, railTopY + 3, 1, px, railTopY + 3, 11);
      rg.addColorStop(0, `rgba(255, 232, 170, ${0.65 * tw})`);
      rg.addColorStop(1, "rgba(255, 200, 130, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(px, railTopY + 3, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 246, 214, ${0.9 * tw})`;
      ctx.beginPath();
      ctx.arc(px, railTopY + 3, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 9. Cozy bench (where Esra's Kokina rests safely while they embrace!), streetlamp, & decorated New Year's tree!
    ctx.save();
    ctx.translate(benchX, groundY);
    ctx.fillStyle = "#4d2f2e";
    ctx.fillRect(-38, -22, 76, 6);
    ctx.fillRect(-38, -32, 76, 6);
    ctx.fillStyle = "#241928";
    ctx.fillRect(-34, -34, 4, 34);
    ctx.fillRect(30, -34, 4, 34);
    ctx.fillStyle = "#69413d";
    ctx.fillRect(-40, -14, 80, 5);
    // When hugging, Esra's Kokina bouquet rests lovingly on the bench!
    if (currentPose === "embrace" && kokinaImg.complete && kokinaImg.naturalWidth > 0) {
      const kh = 42 * coupleScale;
      const kw = kh * (kokinaImg.naturalWidth / kokinaImg.naturalHeight);
      ctx.save();
      ctx.translate(8, -26);
      ctx.rotate(0.42);
      ctx.drawImage(kokinaImg, -kw / 2, -kh / 2, kw, kh);
      ctx.restore();
    }
    ctx.restore();

    if (window.WorldRenderer) {
      const lampLeft = benchX + 64;
      window.WorldRenderer.drawLampPost(ctx, lampLeft, groundY, sceneMonth, time);
      window.WorldRenderer.drawGround(ctx, w, h, groundY, 0, sceneMonth);
    }

    drawDecoratedNewYearTree(treeX);
  }

  function drawCouplePose(poseName, alpha, popLift) {
    if (alpha <= 0.01) return;

    if (poseName === "embrace" && hugPoseImg.complete && hugPoseImg.naturalWidth > 0) {
      const drawH = 202 * coupleScale;
      const drawW = drawH * (hugPoseImg.naturalWidth / hugPoseImg.naturalHeight);
      const breathe = 1 + Math.sin(time * 2.1) * 0.006;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Ground contact shadow
      ctx.fillStyle = "rgba(8, 5, 20, 0.34)";
      ctx.beginPath();
      ctx.ellipse(coupleX, groundY + 4, 42 * coupleScale, 7.5 * coupleScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Warm romantic candlelight glow behind the embracing couple
      const aura = ctx.createRadialGradient(
        coupleX,
        groundY - 115 * coupleScale,
        12,
        coupleX,
        groundY - 115 * coupleScale,
        98 * coupleScale
      );
      aura.addColorStop(0, "rgba(255, 214, 152, 0.32)");
      aura.addColorStop(0.55, "rgba(244, 152, 182, 0.14)");
      aura.addColorStop(1, "rgba(244, 152, 182, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(coupleX, groundY - 115 * coupleScale, 98 * coupleScale, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(coupleX, groundY + 4 + (popLift || 0) * 0.5);
      ctx.scale(1, breathe);
      ctx.shadowColor = "rgba(8, 6, 22, 0.4)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 3;
      ctx.drawImage(hugPoseImg, -drawW / 2, -drawH, drawW, drawH);
      ctx.restore();
      return;
    }

    // Default walking-in pose holding hands + Kokina bouquet!
    const coupleCfgWalk = Object.assign({}, window.GAME_CONFIG.couple, {
      upperSprite: "assets/couple-upper-kokina.png",
    });
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(coupleX, groundY + (popLift || 0));
    ctx.scale(coupleScale, coupleScale);
    window.WorldRenderer.drawCouple(ctx, 0, 0, couplePlayer, sceneMonth, time, coupleCfgWalk);
    ctx.restore();
  }

  function drawWaxSealedEnvelope() {
    if (!envelopeShown) return;

    const easeIn = 1 - Math.pow(1 - envelopeProgress, 3);
    const zoomEase = envelopeZoom * envelopeZoom * (3 - 2 * envelopeZoom);

    const startX = coupleX + Math.min(185, w * 0.2);
    const startY = groundY - 148 * coupleScale + Math.sin(time * 2.8) * 6;
    const centerX = w * 0.5;
    const centerY = h * 0.48;

    const ex = startX + (centerX - startX) * zoomEase;
    const ey = startY + (centerY - startY) * zoomEase;
    const scale = (0.35 + 0.65 * easeIn) * (1 + zoomEase * 1.35) * (coupleScale * 0.88);
    const ew = 88 * scale;
    const eh = 58 * scale;

    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(Math.sin(time * 2.1) * 0.05 * (1 - zoomEase));

    // Warm golden candlelight aura behind the envelope
    const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, ew * 1.15);
    aura.addColorStop(0, `rgba(255, 224, 148, ${0.55 + zoomEase * 0.35})`);
    aura.addColorStop(0.55, `rgba(244, 152, 182, ${0.22 + zoomEase * 0.18})`);
    aura.addColorStop(1, "rgba(255, 214, 140, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, ew * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Cream-linen envelope body
    ctx.shadowColor = "rgba(8, 6, 20, 0.55)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    const envGrad = ctx.createLinearGradient(-ew / 2, -eh / 2, ew / 2, eh / 2);
    envGrad.addColorStop(0, "#fdf8ee");
    envGrad.addColorStop(1, "#ede0cb");
    ctx.fillStyle = envGrad;
    ctx.beginPath();
    ctx.roundRect(-ew / 2, -eh / 2, ew, eh, 6 * scale);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Gold envelope outline
    ctx.strokeStyle = "rgba(186, 144, 82, 0.85)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Envelope flap triangle
    ctx.fillStyle = "#f4ead7";
    ctx.beginPath();
    ctx.moveTo(-ew / 2 + 2, -eh / 2 + 2);
    ctx.lineTo(0, eh * 0.14);
    ctx.lineTo(ew / 2 - 2, -eh / 2 + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(176, 134, 72, 0.55)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Embossed crimson-burgundy wax seal (E ♥ A)
    const sealR = 11.5 * scale;
    const sealGrad = ctx.createRadialGradient(-3 * scale, eh * 0.08 - 3 * scale, 1, 0, eh * 0.08, sealR);
    sealGrad.addColorStop(0, "#c2465a");
    sealGrad.addColorStop(0.65, "#8a2335");
    sealGrad.addColorStop(1, "#5c1220");
    ctx.fillStyle = sealGrad;
    ctx.beginPath();
    ctx.arc(0, eh * 0.08, sealR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 236, 214, 0.94)";
    ctx.font = `700 ${Math.round(8.5 * scale)}px 'Playfair Display', Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("♥", 0, eh * 0.08 + 0.5);

    ctx.restore();
  }

  function update(dt) {
    time += dt;
    yearGlow += (targetYearGlow - yearGlow) * Math.min(1, dt * 2.2);
    if (speakerPop > 0) speakerPop = Math.max(0, speakerPop - dt * 3.2);
    if (poseBlend < 1) poseBlend = Math.min(1, poseBlend + dt * 2.4);
    if (envelopeShown && envelopeProgress < 1) {
      envelopeProgress = Math.min(1, envelopeProgress + dt * 1.8);
    }

    if (phase === "walk_in") {
      const dist = stopX - coupleX;
      const speed = Math.min(165, Math.max(55, dist * 1.45));
      couplePlayer.vx = speed;
      couplePlayer.facing = 1;
      coupleX += speed * dt;
      couplePlayer.walkCycle += dt * 7.8;

      const stepHalf = Math.floor(couplePlayer.walkCycle / Math.PI);
      if (stepHalf !== lastStepHalf) {
        lastStepHalf = stepHalf;
        if (window.SoundEngine && window.SoundEngine.playFootstep) {
          window.SoundEngine.playFootstep("winter");
        }
      }

      if (coupleX >= stopX - 2) {
        coupleX = stopX;
        couplePlayer.vx = 0;
        phase = "dialogue";
        showLine(0);
      }
    } else if (phase === "dialogue") {
      couplePlayer.vx = 0;
      if (isTyping) {
        typeAccum += dt * 35;
        const nextChars = Math.min(fullText.length, Math.floor(typeAccum));
        if (nextChars !== typedChars) {
          typedChars = nextChars;
          bubbleTextEl.textContent = fullText.slice(0, typedChars);
        }
        if (typedChars >= fullText.length) {
          isTyping = false;
          bubbleTextEl.classList.remove("typing");
        }
      }
    } else if (phase === "envelope_open") {
      envelopeZoom = Math.min(1, envelopeZoom + dt * 1.15);
      if (Math.random() < dt * 26) {
        spawnSparkles(w * 0.5, h * 0.48, 2);
      }
      if (envelopeZoom >= 1) {
        finishCutscene();
      }
    }

    // Midnight fireworks loop
    if (fireworksActive) {
      fwCooldown -= dt;
      if (fwCooldown <= 0) {
        spawnSkyFirework(undefined, undefined, 0.92 + Math.random() * 0.3, true);
        fwCooldown = 0.85 + Math.random() * 0.7;
      }
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const p = fireworks[i];
      p.px = p.x;
      p.py = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 90 * dt;
      p.vx *= 0.98;
      p.life -= p.decay * dt;
      if (p.life <= 0) fireworks.splice(i, 1);
    }

    // Snowflakes & sky lanterns
    snowflakes.forEach((s) => {
      s.x += (s.vx + Math.sin(time * 1.1 + s.phase) * 14) * dt;
      s.y += s.vy * dt;
      if (s.y > h + 10) {
        s.y = -10;
        s.x = Math.random() * w;
      }
      if (s.x > w + 15) s.x = -10;
      if (s.x < -15) s.x = w + 10;
    });

    skyLanterns.forEach((l) => {
      l.y += l.vy * dt;
      if (l.y < 52) {
        l.y = groundY - 72;
        l.x = Math.random() * w;
      }
    });

    // Hearts & sparkles
    for (let i = floatingHearts.length - 1; i >= 0; i--) {
      const fh = floatingHearts[i];
      fh.x += (fh.vx + Math.sin(time * 3 + fh.phase) * 14) * dt;
      fh.y += fh.vy * dt;
      fh.life -= fh.decay * dt;
      if (fh.life <= 0) floatingHearts.splice(i, 1);
    }
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const sp = sparkles[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 42 * dt;
      sp.vx *= 0.97;
      sp.life -= sp.decay * dt;
      if (sp.life <= 0) sparkles.splice(i, 1);
    }
  }

  function render() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    drawSceneBackdrop();

    if (window.WorldRenderer && window.GAME_CONFIG) {
      const popLift = Math.sin(speakerPop * Math.PI) * -4.5;
      const ease = 1 - Math.pow(1 - poseBlend, 3);
      if (poseBlend < 1 && prevPose !== currentPose) {
        drawCouplePose(prevPose, 1 - ease, popLift);
      }
      drawCouplePose(currentPose, ease, popLift);
    }

    drawWaxSealedEnvelope();

    // Floating hearts
    floatingHearts.forEach((fh) => {
      ctx.save();
      ctx.translate(fh.x, fh.y);
      ctx.globalAlpha = Math.max(0, Math.min(1, fh.life));
      ctx.fillStyle = fh.color;
      const hs = fh.size;
      ctx.beginPath();
      ctx.moveTo(0, hs * 0.35);
      ctx.bezierCurveTo(-hs, -hs * 0.4, -hs * 1.1, hs * 0.65, 0, hs * 1.25);
      ctx.bezierCurveTo(hs * 1.1, hs * 0.65, hs, -hs * 0.4, 0, hs * 0.35);
      ctx.fill();
      ctx.restore();
    });

    // Sparkles
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    sparkles.forEach((sp) => {
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Gentle snow
    snowflakes.forEach((s) => {
      ctx.fillStyle = `rgba(255, 252, 245, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  if (root) {
    root.addEventListener("click", (e) => {
      if (e.target.closest("#btnSkipFinaleCutscene") || e.target.closest("#btnFinaleNext")) return;
      advanceDialogue();
    });
  }
  if (btnNext) {
    btnNext.addEventListener("click", (e) => {
      e.stopPropagation();
      advanceDialogue();
    });
  }
  if (btnSkip) {
    btnSkip.addEventListener("click", (e) => {
      e.stopPropagation();
      finishCutscene();
    });
  }

  function start(onDone) {
    if (!root || !canvas || !ctx) {
      if (typeof onDone === "function") onDone();
      return;
    }

    onDoneCallback = onDone;
    lines = getScript();
    running = true;
    phase = "walk_in";
    lineIdx = -1;
    activeSpeaker = null;
    currentPose = "walk_kokina";
    prevPose = "walk_kokina";
    poseBlend = 1;
    fireworksActive = false;
    fwCooldown = 0;
    yearGlow = 0;
    targetYearGlow = 0;
    envelopeShown = false;
    envelopeProgress = 0;
    envelopeZoom = 0;
    fireworks = [];
    floatingHearts = [];
    sparkles = [];
    lastStepHalf = 0;

    bubbleEl.classList.remove("visible");
    bubbleEl.classList.add("hidden");
    fadeCurtain.classList.remove("on");
    root.classList.remove("hidden", "backdrop-mode");

    resize();
    coupleX = -95;
    couplePlayer = { vx: 130, facing: 1, walkCycle: 0 };
    buildDots();

    requestAnimationFrame(() => root.classList.add("active"));

    window.addEventListener("resize", resize);
    window.addEventListener("keydown", onKeyDown, true);

    lastNow = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  return { start, close };
})();
