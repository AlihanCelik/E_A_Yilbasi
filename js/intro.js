/**
 * Açılış Animasyon Sahnesi — Esra & Alihan (Diyaloglu & Konuşma Baloncuklu Giriş)
 * Oyuna başlamadan önce ayrı bir yılbaşı akşamı sahnesinde karakterlerin yürüyerek
 * sahneye girip konuşma baloncuklarıyla diyalog kurmasını ve anı kapısından geçmesini yönetir.
 */

window.IntroCutscene = (function () {
  const root = document.getElementById("introCutscene");
  const canvas = document.getElementById("introCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const bubbleEl = document.getElementById("introBubble");
  const speakerNameEl = document.getElementById("introSpeakerName");
  const bubbleTextEl = document.getElementById("introBubbleText");
  const dotsEl = document.getElementById("introDots");
  const btnNext = document.getElementById("btnIntroNext");
  const btnSkip = document.getElementById("btnSkipIntro");
  const fadeCurtain = document.getElementById("introFadeCurtain");

  let running = false;
  let rafId = null;
  let onDoneCallback = null;

  let w = window.innerWidth;
  let h = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let groundY = Math.round(h * 0.78);
  let lastNow = 0;
  let time = 0;

  // Phase: "walk_in" | "dialogue" | "walk_out" | "finishing"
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
  let portalX = 820;
  let couplePlayer = { vx: 0, facing: 1, walkCycle: 0 };
  let lastStepHalf = 0;

  let portalGlow = 0.25;
  let targetPortalGlow = 0.28;
  let activeSpeaker = null; // "esra" | "alihan" | null
  let speakerPop = 0;

  // Cutscene sprites: kneeling Kokina proposal pose, Esra cradling Kokina pose, & walking bouquet
  const kokinaImg = new Image();
  kokinaImg.src = "assets/kokina-bouquet.png";
  const kneelPoseImg = new Image();
  kneelPoseImg.src = "assets/cutscene-kneel-kokina.png";
  const holdPoseImg = new Image();
  holdPoseImg.src = "assets/cutscene-esra-kokina.png";

  // Smooth crossfading pose state: "walk" | "kneel" | "hold"
  let currentPose = "walk";
  let prevPose = "walk";
  let poseBlend = 1;
  let hasReceivedKokina = false;
  let kokinaBounce = 0;

  let snowflakes = [];
  let floatingHearts = [];
  let sparkles = [];
  let stars = [];
  let skyLanterns = [];
  let bokehOrbs = [];
  let shootingStar = null;
  let shootingStarCooldown = 2.6;

  const sceneMonth = {
    id: 0,
    slug: "intro",
    name: "Ocak",
    season: "newyear",
    timeOfDay: "dusk",
    palette: {
      skyTop: "#121029",
      skyMid: "#3b2249",
      skyBottom: "#c97b7a",
      hillFar: "#24193a",
      hillNear: "#2e1f42",
      groundTop: "#f3e8e2",
      groundBottom: "#c9b6bf",
      accent: "#ffd88a",
      lampGlow: "rgba(255, 210, 138, 0.72)",
    },
  };

  function getScript() {
    if (window.MEKTUPLAR && Array.isArray(window.MEKTUPLAR.acilisDiyaloglari) && window.MEKTUPLAR.acilisDiyaloglari.length) {
      return window.MEKTUPLAR.acilisDiyaloglari;
    }
    return [
      { kim: "esra", soz: "Hava ne kadar güzel soğumuş… Beni nereye getirdin bakalım?" },
      { kim: "alihan", soz: "Sana küçük bir yılbaşı sürprizim var prensesim. Gözlerini ayırma, hemen ileride." },
      { kim: "esra", soz: "Bu ışıklı kapı ne böyle, masal gibi görünüyor!", efekt: "portal" },
      { kim: "alihan", soz: "Ocak’tan Aralık’a bütün anılarımızı ve şarkılarımızı bu yola tek tek dizdim aşkım." },
      { kim: "esra", soz: "Hazırım! Hadi gel, el ele ilk aya gidelim!", efekt: "sparkle" },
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

    groundY = Math.round(h * 0.77);
    coupleScale = w < 640 ? 1.02 : w < 960 ? 1.16 : 1.28;
    stopX = w < 720 ? Math.round(w * 0.44) : Math.round(Math.min(w * 0.44, w * 0.5 - 90));
    portalX = w < 720 ? Math.round(w * 0.84) : Math.round(Math.min(w - 135, stopX + Math.min(400, w * 0.36)));

    if (phase === "dialogue") {
      coupleX = stopX;
      positionBubble();
    }
    initBackdropParticles();
  }

  function initBackdropParticles() {
    snowflakes = [];
    for (let i = 0; i < 64; i++) {
      snowflakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.2 + Math.random() * 2.5,
        vy: 15 + Math.random() * 28,
        vx: (Math.random() - 0.5) * 16,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.52,
      });
    }
    stars = [];
    for (let i = 0; i < 72; i++) {
      stars.push({
        x: Math.random() * w,
        y: 62 + Math.random() * (groundY * 0.44),
        r: 0.75 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        spd: 1.4 + Math.random() * 2.4,
      });
    }
    // Floating romantic sky lanterns (dilek fenerleri) drifting softly upward
    skyLanterns = [];
    for (let i = 0; i < 13; i++) {
      const depth = 0.42 + Math.random() * 0.68;
      skyLanterns.push({
        x: Math.random() * w,
        y: 80 + Math.random() * (groundY - 170),
        depth,
        vy: -(7 + depth * 11),
        swayAmp: 8 + Math.random() * 12,
        swaySpd: 0.5 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
      });
    }
    // Soft cinematic warm golden bokeh orbs
    bokehOrbs = [];
    for (let i = 0; i < 16; i++) {
      bokehOrbs.push({
        x: Math.random() * w,
        y: 75 + Math.random() * (groundY - 60),
        r: 14 + Math.random() * 34,
        vx: (Math.random() - 0.5) * 7,
        vy: -(3 + Math.random() * 6),
        alpha: 0.04 + Math.random() * 0.08,
        hue: i % 3 === 0 ? "255, 182, 198" : "255, 222, 150",
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function spawnHearts(count) {
    for (let i = 0; i < count; i++) {
      floatingHearts.push({
        x: coupleX + (Math.random() - 0.5) * 90 * coupleScale,
        y: groundY - (125 + Math.random() * 55) * coupleScale,
        vx: (Math.random() - 0.5) * 24,
        vy: -(34 + Math.random() * 32),
        size: 5 + Math.random() * 4.5,
        life: 1,
        decay: 0.42 + Math.random() * 0.25,
        color: i % 2 === 0 ? "#ff85a8" : "#ffd875",
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function spawnPortalSparkles(cx, cy, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 115;
      sparkles.push({
        x: cx + (Math.random() - 0.5) * 60,
        y: cy + (Math.random() - 0.5) * 90,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 24,
        r: 1.6 + Math.random() * 2.6,
        life: 1,
        decay: 0.55 + Math.random() * 0.45,
        color: i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#ffd875" : "#ffabc3",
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

  function setPose(nextPose) {
    if (nextPose === currentPose) return;
    prevPose = currentPose;
    currentPose = nextPose;
    poseBlend = 0;
  }

  function getHeadScreenPos(speaker) {
    const isEsra = speaker === "esra";
    if (currentPose === "kneel") {
      return isEsra
        ? { x: coupleX - 38 * coupleScale, y: groundY - 182 * coupleScale }
        : { x: coupleX + 48 * coupleScale, y: groundY - 150 * coupleScale };
    }
    if (currentPose === "hold") {
      return isEsra
        ? { x: coupleX - 24 * coupleScale, y: groundY - 182 * coupleScale }
        : { x: coupleX + 24 * coupleScale, y: groundY - 198 * coupleScale };
    }
    // Default "walk" pose (Renderer.drawCouple geometry)
    return {
      x: coupleX + (isEsra ? -34 : 34) * coupleScale,
      y: groundY - (isEsra ? 182 : 198) * coupleScale,
    };
  }

  function positionBubble() {
    if (!bubbleEl || !activeSpeaker) return;
    const head = getHeadScreenPos(activeSpeaker);
    const bubbleW = Math.min(332, w * 0.84);
    const halfW = bubbleW / 2;
    const margin = 18;

    // Keep the bubble ALWAYS well above the tallest character's head so neither face is EVER covered!
    const highestHeadY =
      currentPose === "kneel"
        ? groundY - 202 * coupleScale
        : groundY - 210 * coupleScale;

    // Nudge Esra's bubble slightly left and Alihan's bubble cleanly right (extra right when kneeling)
    const xNudge =
      activeSpeaker === "esra"
        ? -38
        : currentPose === "kneel"
        ? 92
        : 48;
    const idealCenterX = head.x + xNudge;
    const clampedX = Math.max(halfW + margin, Math.min(w - halfW - margin, idealCenterX));

    // Minimum clearance above the top bar (60px) while staying clearly above both faces
    const bubbleBottomY = Math.max(190, Math.min(highestHeadY - 14, head.y - 20));

    // Point the diamond tail cleanly toward the speaker's actual head
    const tailOffsetPx = Math.max(26, Math.min(bubbleW - 26, head.x - (clampedX - halfW)));
    bubbleEl.style.left = clampedX + "px";
    bubbleEl.style.top = bubbleBottomY + "px";
    bubbleEl.style.setProperty("--tail-x", tailOffsetPx + "px");
  }

  function showLine(idx) {
    lineIdx = idx;
    const item = lines[idx];
    if (!item) {
      beginWalkOut();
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
      btnNext.textContent = idx === lines.length - 1 ? "Yolculuğa Gir ✨" : "Devam →";
    }

    if (window.SoundEngine && window.SoundEngine.playDialogueChime) {
      window.SoundEngine.playDialogueChime(activeSpeaker);
    }

    if (item.efekt === "kokina_offer") {
      setPose("kneel");
      kokinaBounce = 1.0;
      positionBubble();
      spawnPortalSparkles(coupleX + 6 * coupleScale, groundY - 110 * coupleScale, 32);
      spawnHearts(7);
      if (window.SoundEngine && window.SoundEngine.playOpenPainting) {
        window.SoundEngine.playOpenPainting();
      }
    } else if (item.efekt === "kokina_receive") {
      hasReceivedKokina = true;
      setPose("hold");
      kokinaBounce = 1.0;
      positionBubble();
      spawnHearts(12);
      spawnPortalSparkles(coupleX - 16 * coupleScale, groundY - 115 * coupleScale, 28);
      if (window.SoundEngine && window.SoundEngine.playSaveMemory) {
        window.SoundEngine.playSaveMemory();
      }
    } else if (item.efekt === "portal") {
      if (currentPose === "kneel") {
        hasReceivedKokina = true;
        setPose("hold");
        positionBubble();
      }
      targetPortalGlow = 1.0;
      spawnPortalSparkles(portalX, groundY - 105, 34);
    } else if (item.efekt === "hearts") {
      spawnHearts(9);
      targetPortalGlow = Math.max(targetPortalGlow, 0.78);
    } else if (item.efekt === "sparkle") {
      targetPortalGlow = 1.25;
      spawnHearts(12);
      spawnPortalSparkles(portalX, groundY - 105, 48);
    }
  }

  function advanceDialogue() {
    if (!running) return;
    if (phase === "walk_in") {
      // Allow clicking to arrive immediately under the lamp
      coupleX = stopX;
      couplePlayer.vx = 0;
      phase = "dialogue";
      showLine(0);
      return;
    }
    if (phase !== "dialogue") return;

    if (isTyping) {
      // Reveal full sentence immediately on click/Space
      typedChars = fullText.length;
      bubbleTextEl.textContent = fullText;
      bubbleTextEl.classList.remove("typing");
      isTyping = false;
      return;
    }

    if (lineIdx + 1 < lines.length) {
      showLine(lineIdx + 1);
    } else {
      beginWalkOut();
    }
  }

  function beginWalkOut() {
    phase = "walk_out";
    activeSpeaker = null;
    setPose("walk");
    targetPortalGlow = 1.35;
    bubbleEl.classList.remove("visible");
    spawnHearts(10);
    spawnPortalSparkles(portalX, groundY - 105, 42);
    if (window.SoundEngine && window.SoundEngine.playMonthComplete) {
      window.SoundEngine.playMonthComplete();
    }
  }

  function finishCutscene() {
    if (phase === "finishing") return;
    phase = "finishing";
    bubbleEl.classList.remove("visible");
    fadeCurtain.classList.add("on");

    setTimeout(() => {
      running = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      root.classList.remove("active");
      root.classList.add("hidden");
      fadeCurtain.classList.remove("on");
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKeyDown, true);
      if (typeof onDoneCallback === "function") {
        const cb = onDoneCallback;
        onDoneCallback = null;
        cb();
      }
    }, 680);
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

  function drawSceneBackdrop() {
    const pal = sceneMonth.palette;
    const waterTopY = groundY - 66;

    // 1. Romantic velvety twilight sky (midnight indigo -> plum rose -> warm blush gold horizon)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, waterTopY);
    skyGrad.addColorStop(0, "#100e26");
    skyGrad.addColorStop(0.32, "#27183c");
    skyGrad.addColorStop(0.66, "#663455");
    skyGrad.addColorStop(0.88, "#bd6f75");
    skyGrad.addColorStop(1, "#f0b494");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Dreamy rose-gold romantic glow behind the horizon
    const horizonGlow = ctx.createRadialGradient(w * 0.52, waterTopY, 20, w * 0.52, waterTopY, w * 0.65);
    horizonGlow.addColorStop(0, "rgba(255, 204, 152, 0.34)");
    horizonGlow.addColorStop(0.45, "rgba(232, 134, 156, 0.16)");
    horizonGlow.addColorStop(1, "rgba(232, 134, 156, 0)");
    ctx.fillStyle = horizonGlow;
    ctx.fillRect(0, 0, w, waterTopY + 40);

    // 2. Twinkling stars in upper twilight sky
    stars.forEach((s) => {
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * s.spd + s.phase));
      ctx.fillStyle = `rgba(255, 245, 228, ${tw * 0.88})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Occasional delicate shooting star
    if (shootingStar) {
      ctx.save();
      const grad = ctx.createLinearGradient(
        shootingStar.x,
        shootingStar.y,
        shootingStar.x - shootingStar.vx * 0.14,
        shootingStar.y - shootingStar.vy * 0.14
      );
      grad.addColorStop(0, `rgba(255, 248, 225, ${shootingStar.life})`);
      grad.addColorStop(1, "rgba(255, 220, 175, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(shootingStar.x, shootingStar.y);
      ctx.lineTo(shootingStar.x - shootingStar.vx * 0.14, shootingStar.y - shootingStar.vy * 0.14);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Large warm pearl-gold full moon with romantic rose-gold halo
    const moonX = w * 0.22;
    const moonY = Math.max(112, waterTopY * 0.32);
    const moonOuter = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 145);
    moonOuter.addColorStop(0, "rgba(255, 236, 198, 0.48)");
    moonOuter.addColorStop(0.42, "rgba(255, 190, 185, 0.18)");
    moonOuter.addColorStop(1, "rgba(255, 190, 185, 0)");
    ctx.fillStyle = moonOuter;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 145, 0, Math.PI * 2);
    ctx.fill();

    const moonDisk = ctx.createRadialGradient(moonX - 7, moonY - 7, 3, moonX, moonY, 30);
    moonDisk.addColorStop(0, "#fffdf5");
    moonDisk.addColorStop(0.7, "#ffecc4");
    moonDisk.addColorStop(1, "#f2cf94");
    ctx.fillStyle = moonDisk;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 29, 0, Math.PI * 2);
    ctx.fill();

    // 4. Floating Sky Lanterns (Dilek Fenerleri) drifting softly up into the night
    skyLanterns.forEach((l) => {
      const lx = l.x + Math.sin(time * l.swaySpd + l.phase) * l.swayAmp;
      const ly = l.y;
      const lw = 8.5 * l.depth;
      const lh = 12 * l.depth;
      const flicker = 0.86 + 0.14 * Math.sin(time * 5.2 + l.phase);

      // Warm lantern halo
      const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, lh * 2.8);
      lg.addColorStop(0, `rgba(255, 206, 122, ${0.42 * l.depth * flicker})`);
      lg.addColorStop(0.55, `rgba(255, 152, 96, ${0.14 * l.depth})`);
      lg.addColorStop(1, "rgba(255, 152, 96, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, lh * 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Lantern paper body
      ctx.save();
      ctx.translate(lx, ly);
      const bodyGrad = ctx.createLinearGradient(0, -lh * 0.5, 0, lh * 0.5);
      bodyGrad.addColorStop(0, `rgba(255, 178, 102, ${0.86 * l.depth})`);
      bodyGrad.addColorStop(0.65, `rgba(255, 224, 152, ${0.95 * l.depth})`);
      bodyGrad.addColorStop(1, `rgba(255, 250, 225, ${0.95 * l.depth})`);
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(-lw * 0.5, -lh * 0.5, lw, lh, lw * 0.35);
      ctx.fill();
      ctx.restore();
    });

    // 5. Distant romantic hills & warm twinkling city skyline across the water
    ctx.fillStyle = "#261838";
    ctx.beginPath();
    ctx.moveTo(0, waterTopY + 4);
    for (let x = 0; x <= w + 40; x += 36) {
      const hy = waterTopY - 26 - Math.sin(x * 0.005 + 0.7) * 24 - Math.cos(x * 0.011) * 10;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(w, waterTopY + 4);
    ctx.closePath();
    ctx.fill();

    // Subtle twinkling distant warm amber city lights along the far shore
    for (let i = 0; i < 42; i++) {
      const cx = ((i * 89) % (w + 40)) - 20;
      const cy = waterTopY - 4 - ((i * 23) % 14);
      const tw = 0.45 + 0.55 * Math.sin(time * 2.1 + i * 1.3);
      ctx.fillStyle = i % 4 === 0 ? `rgba(255, 185, 198, ${tw * 0.65})` : `rgba(255, 224, 156, ${tw * 0.72})`;
      ctx.fillRect(cx, cy, 2.2, 2.2);
    }

    // 6. Calm twilight waterfront sea with shimmering moon & city light reflections
    const waterGrad = ctx.createLinearGradient(0, waterTopY, 0, groundY);
    waterGrad.addColorStop(0, "#46284d");
    waterGrad.addColorStop(0.5, "#281b3d");
    waterGrad.addColorStop(1, "#18132d");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, waterTopY, w, groundY - waterTopY);

    // Shimmering golden moon reflection ripples on the water
    for (let r = 0; r < 11; r++) {
      const ry = waterTopY + 5 + r * ((groundY - waterTopY - 10) / 11);
      const rw = (36 - r * 1.4) + Math.sin(time * 2.4 + r * 1.1) * 9;
      const rx = moonX + Math.sin(time * 1.6 + r * 0.9) * 5;
      ctx.fillStyle = `rgba(255, 224, 168, ${0.34 - r * 0.022})`;
      ctx.beginPath();
      ctx.roundRect(rx - rw / 2, ry, rw, 2.4, 2);
      ctx.fill();
    }

    // Warm rose-gold reflections from shore lights
    for (let i = 0; i < 18; i++) {
      const rx = ((i * 113) % w);
      const ry = waterTopY + 8 + ((i * 17) % Math.max(18, groundY - waterTopY - 16));
      const rw = 10 + Math.sin(time * 2.8 + i) * 5;
      ctx.fillStyle = `rgba(255, 206, 150, 0.16)`;
      ctx.fillRect(rx - rw / 2, ry, rw, 1.8);
    }

    // 7. Elegant waterfront promenade railing draped with twinkling warm fairy lights
    const railTopY = groundY - 36;
    ctx.strokeStyle = "rgba(22, 16, 36, 0.85)";
    ctx.lineWidth = 2.6;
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
    // Delicate warm fairy bulbs draped along the railing
    for (let px = 26; px < w; px += 52) {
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

    // 8. Soft bokeh glow orbs drifting dreamily across the background
    bokehOrbs.forEach((b) => {
      const pulse = 0.75 + 0.25 * Math.sin(time * 1.4 + b.phase);
      const bg = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, b.r);
      bg.addColorStop(0, `rgba(${b.hue}, ${b.alpha * pulse})`);
      bg.addColorStop(1, `rgba(${b.hue}, 0)`);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 9. Cozy snowy pine trees, romantic park bench & warm vintage streetlamp
    if (window.WorldRenderer) {
      const treePositions = [
        Math.round(w * 0.07),
        Math.round(stopX - 185),
        Math.round(portalX + 115),
      ];
      treePositions.forEach((tx, idx) => {
        window.WorldRenderer.drawSeasonalTree(ctx, tx, groundY, sceneMonth, 0.9 + (idx % 2) * 0.16, time, idx + 3);
      });

      // Romantic wooden bench right next to the streetlamp
      const benchX = stopX - 138;
      ctx.save();
      ctx.translate(benchX, groundY);
      ctx.fillStyle = "#4d2f2e";
      ctx.fillRect(-34, -22, 68, 6);
      ctx.fillRect(-34, -32, 68, 6);
      ctx.fillStyle = "#261b26";
      ctx.fillRect(-30, -34, 4, 34);
      ctx.fillRect(26, -34, 4, 34);
      ctx.fillStyle = "#69413d";
      ctx.fillRect(-36, -14, 72, 5);
      ctx.restore();

      const lampX = stopX - 102;
      window.WorldRenderer.drawLampPost(ctx, lampX, groundY, sceneMonth, time);
      if (portalX - lampX > 180) {
        window.WorldRenderer.drawFairyLights(ctx, lampX, portalX - 58, groundY - 122, time, "#ffd88a");
      }
      window.WorldRenderer.drawGround(ctx, w, h, groundY, 0, sceneMonth);

      // Warm golden lamp reflection pool on the snowy walkway
      const pool = ctx.createRadialGradient(lampX + 40, groundY + 12, 8, lampX + 40, groundY + 12, 165);
      pool.addColorStop(0, "rgba(255, 214, 146, 0.28)");
      pool.addColorStop(1, "rgba(255, 214, 146, 0)");
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.ellipse(lampX + 40, groundY + 12, 165, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 10. Enchanted Golden Year-Archway ("2026 • Anıların Kapısı") on the right
    drawPortalArchway();
  }

  function drawPortalArchway() {
    ctx.save();
    ctx.translate(portalX, groundY);

    const pulse = 0.88 + 0.12 * Math.sin(time * 2.8);
    const glowIntensity = portalGlow * pulse;

    // Warm radiant portal aura
    const aura = ctx.createRadialGradient(0, -108, 12, 0, -108, 130 + glowIntensity * 45);
    aura.addColorStop(0, `rgba(255, 224, 140, ${Math.min(0.68, 0.24 + glowIntensity * 0.38)})`);
    aura.addColorStop(0.55, `rgba(255, 178, 130, ${Math.min(0.28, 0.08 + glowIntensity * 0.18)})`);
    aura.addColorStop(1, "rgba(255, 224, 140, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -108, 175, 0, Math.PI * 2);
    ctx.fill();

    // Inner magical golden doorway shimmer
    const doorGrad = ctx.createLinearGradient(0, -172, 0, 0);
    doorGrad.addColorStop(0, `rgba(255, 232, 165, ${0.14 + glowIntensity * 0.34})`);
    doorGrad.addColorStop(1, `rgba(255, 212, 125, ${0.05 + glowIntensity * 0.18})`);
    ctx.fillStyle = doorGrad;
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.lineTo(-46, -124);
    ctx.arc(0, -124, 46, Math.PI, 0, false);
    ctx.lineTo(46, 0);
    ctx.closePath();
    ctx.fill();

    // Outer wrought-gold archway frame
    ctx.strokeStyle = "#f2cf83";
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-50, 2);
    ctx.lineTo(-50, -124);
    ctx.arc(0, -124, 50, Math.PI, 0, false);
    ctx.lineTo(50, 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 250, 235, 0.72)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(-42, -124);
    ctx.arc(0, -124, 42, Math.PI, 0, false);
    ctx.lineTo(42, 0);
    ctx.stroke();

    // Tiny fairy lights pinned along the arch curve
    for (let i = 0; i <= 8; i++) {
      const ang = Math.PI + (i / 8) * Math.PI;
      const lx = Math.cos(ang) * 50;
      const ly = -124 + Math.sin(ang) * 50;
      const tw = 0.55 + 0.45 * Math.sin(time * 4.2 + i * 0.9);
      ctx.fillStyle = i % 2 === 0 ? `rgba(255, 240, 175, ${tw})` : `rgba(255, 185, 205, ${tw})`;
      ctx.beginPath();
      ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Elegant sign plaque above the arch
    const signY = -194;
    ctx.fillStyle = "rgba(14, 18, 34, 0.88)";
    ctx.beginPath();
    ctx.roundRect(-72, signY - 15, 144, 30, 15);
    ctx.fill();
    ctx.strokeStyle = "rgba(231, 201, 139, 0.75)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = "#fae7bc";
    ctx.font = "700 12px 'Quicksand', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("2026 • Anıların Kapısı", 0, signY + 0.5);

    ctx.restore();
  }

  function update(dt) {
    time += dt;
    portalGlow += (targetPortalGlow - portalGlow) * Math.min(1, dt * 2.4);
    if (speakerPop > 0) speakerPop = Math.max(0, speakerPop - dt * 3.2);
    if (poseBlend < 1) poseBlend = Math.min(1, poseBlend + dt * 2.5);
    if (kokinaBounce > 0) kokinaBounce = Math.max(0, kokinaBounce - dt * 2.2);

    // 1. Couple choreography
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
        typeAccum += dt * 34; // crisp comfortable reading speed (~34 chars/sec)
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
    } else if (phase === "walk_out") {
      const speed = 158;
      couplePlayer.vx = speed;
      couplePlayer.facing = 1;
      coupleX += speed * dt;
      couplePlayer.walkCycle += dt * 8.2;

      const stepHalf = Math.floor(couplePlayer.walkCycle / Math.PI);
      if (stepHalf !== lastStepHalf) {
        lastStepHalf = stepHalf;
        if (window.SoundEngine && window.SoundEngine.playFootstep) {
          window.SoundEngine.playFootstep("winter");
        }
      }

      if (Math.random() < dt * 16) {
        spawnPortalSparkles(portalX, groundY - 95, 2);
      }

      if (coupleX >= portalX - 8) {
        finishCutscene();
      }
    }

    // 2. Snowflakes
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

    // 2b. Floating sky lanterns & dreamy bokeh orbs
    skyLanterns.forEach((l) => {
      l.y += l.vy * dt;
      if (l.y < 52) {
        l.y = groundY - 72;
        l.x = Math.random() * w;
      }
    });
    bokehOrbs.forEach((b) => {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < 40) {
        b.y = groundY - 30;
        b.x = Math.random() * w;
      }
    });

    // 2c. Occasional romantic shooting star
    if (shootingStar) {
      shootingStar.x += shootingStar.vx * dt;
      shootingStar.y += shootingStar.vy * dt;
      shootingStar.life -= dt * 1.35;
      if (shootingStar.life <= 0) shootingStar = null;
    } else {
      shootingStarCooldown -= dt;
      if (shootingStarCooldown <= 0) {
        shootingStar = {
          x: w * (0.28 + Math.random() * 0.58),
          y: 72 + Math.random() * (groundY * 0.22),
          vx: 360 + Math.random() * 140,
          vy: 105 + Math.random() * 55,
          life: 1,
        };
        shootingStarCooldown = 3.8 + Math.random() * 3.5;
      }
    }

    // 3. Floating hearts
    for (let i = floatingHearts.length - 1; i >= 0; i--) {
      const fh = floatingHearts[i];
      fh.x += (fh.vx + Math.sin(time * 3 + fh.phase) * 14) * dt;
      fh.y += fh.vy * dt;
      fh.life -= fh.decay * dt;
      if (fh.life <= 0) floatingHearts.splice(i, 1);
    }

    // 4. Portal sparkles
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const sp = sparkles[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 45 * dt;
      sp.vx *= 0.97;
      sp.life -= sp.decay * dt;
      if (sp.life <= 0) sparkles.splice(i, 1);
    }
  }

  function render() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    drawSceneBackdrop();

    // Soft warm spotlight beneath the speaker during dialogue
    if (phase === "dialogue" && activeSpeaker) {
      const head = getHeadScreenPos(activeSpeaker);
      const glow = ctx.createRadialGradient(head.x, head.y + 40, 8, head.x, head.y + 40, 125);
      glow.addColorStop(0, activeSpeaker === "esra" ? "rgba(255, 195, 212, 0.24)" : "rgba(255, 224, 152, 0.24)");
      glow.addColorStop(1, "rgba(255, 224, 152, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(head.x, head.y + 40, 125, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Esra & Alihan with smooth crossfading between walking, Alihan kneeling with Kokina, and Esra cradling Kokina!
    if (window.WorldRenderer && window.GAME_CONFIG) {
      const popLift = Math.sin(speakerPop * Math.PI) * -4.5;
      let coupleAlpha = 1;
      if (phase === "walk_out" && coupleX > portalX - 70) {
        coupleAlpha = Math.max(0, (portalX + 20 - coupleX) / 90);
      }

      const ease = 1 - Math.pow(1 - poseBlend, 3);
      if (poseBlend < 1 && prevPose !== currentPose) {
        drawCouplePose(prevPose, coupleAlpha * (1 - ease), popLift);
      }
      drawCouplePose(currentPose, coupleAlpha * ease, popLift);
    }

    // Floating reaction hearts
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

    // Golden portal sparkles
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

    // Falling gentle snowflakes on foreground
    snowflakes.forEach((s) => {
      ctx.fillStyle = `rgba(255, 252, 245, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawCouplePose(poseName, alpha, popLift) {
    if (alpha <= 0.01) return;

    if (poseName === "kneel" && kneelPoseImg.complete && kneelPoseImg.naturalWidth > 0) {
      const drawH = 190 * coupleScale;
      const drawW = drawH * (kneelPoseImg.naturalWidth / kneelPoseImg.naturalHeight);
      const cx = coupleX + 12 * coupleScale;
      const breathe = 1 + Math.sin(time * 2.1) * 0.006;
      const gentlePop = Math.sin(kokinaBounce * Math.PI) * -4;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Ground contact shadows under Esra's boots & Alihan's kneeling knee/boots
      ctx.fillStyle = "rgba(10, 6, 22, 0.34)";
      ctx.beginPath();
      ctx.ellipse(cx - 48 * coupleScale, groundY + 4, 28 * coupleScale, 7 * coupleScale, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 36 * coupleScale, groundY + 4, 46 * coupleScale, 8 * coupleScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Warm golden romantic glow right around the Kokina bouquet being offered!
      const aura = ctx.createRadialGradient(
        cx - 2 * coupleScale,
        groundY - 114 * coupleScale,
        8,
        cx - 2 * coupleScale,
        groundY - 114 * coupleScale,
        72 * coupleScale
      );
      aura.addColorStop(0, "rgba(255, 222, 152, 0.42)");
      aura.addColorStop(0.55, "rgba(235, 92, 118, 0.16)");
      aura.addColorStop(1, "rgba(235, 92, 118, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx - 2 * coupleScale, groundY - 114 * coupleScale, 72 * coupleScale, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(cx, groundY + 4 + gentlePop + (popLift || 0) * 0.4);
      ctx.scale(1, breathe);
      ctx.shadowColor = "rgba(10, 8, 22, 0.38)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 3;
      ctx.drawImage(kneelPoseImg, -drawW / 2, -drawH, drawW, drawH);
      ctx.restore();
      return;
    }

    if (poseName === "hold" && holdPoseImg.complete && holdPoseImg.naturalWidth > 0) {
      const drawH = 200 * coupleScale;
      const drawW = drawH * (holdPoseImg.naturalWidth / holdPoseImg.naturalHeight);
      const cx = coupleX;
      const breathe = 1 + Math.sin(time * 2.2) * 0.006;
      const gentlePop = Math.sin(kokinaBounce * Math.PI) * -4.5;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Ground contact shadows under both standing figures
      ctx.fillStyle = "rgba(10, 6, 22, 0.32)";
      ctx.beginPath();
      ctx.ellipse(cx - 24 * coupleScale, groundY + 4, 24 * coupleScale, 6.5 * coupleScale, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 24 * coupleScale, groundY + 4, 26 * coupleScale, 6.8 * coupleScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle warm glow behind the Kokina in Esra's hands
      const aura = ctx.createRadialGradient(
        cx - 12 * coupleScale,
        groundY - 126 * coupleScale,
        6,
        cx - 12 * coupleScale,
        groundY - 126 * coupleScale,
        54 * coupleScale
      );
      aura.addColorStop(0, "rgba(255, 222, 152, 0.28)");
      aura.addColorStop(1, "rgba(255, 222, 152, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx - 12 * coupleScale, groundY - 126 * coupleScale, 54 * coupleScale, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(cx, groundY + 4 + gentlePop + (popLift || 0) * 0.65);
      ctx.scale(1, breathe);
      ctx.shadowColor = "rgba(10, 8, 22, 0.36)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 3;
      ctx.drawImage(holdPoseImg, -drawW / 2, -drawH, drawW, drawH);
      ctx.restore();
      return;
    }

    // Default "walk" pose using articulated Renderer.drawCouple
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(coupleX, groundY + (popLift || 0));
    ctx.scale(coupleScale, coupleScale);
    window.WorldRenderer.drawCouple(ctx, 0, 0, couplePlayer, sceneMonth, time, window.GAME_CONFIG.couple);
    ctx.restore();

    // When walking out into the portal after receiving the Kokina, Esra keeps carrying it warmly!
    if (hasReceivedKokina && kokinaImg.complete && kokinaImg.naturalWidth > 0) {
      const walkBob = Math.abs(couplePlayer.vx) > 6 ? -Math.abs(Math.sin(couplePlayer.walkCycle)) * 4.2 * coupleScale : 0;
      const drawH = 52 * coupleScale;
      const drawW = drawH * (kokinaImg.naturalWidth / kokinaImg.naturalHeight);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(coupleX - 42 * coupleScale, groundY - 96 * coupleScale + walkBob);
      ctx.rotate(-0.16);
      ctx.drawImage(kokinaImg, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  // Bind UI controls once
  if (root) {
    root.addEventListener("click", (e) => {
      if (e.target.closest("#btnSkipIntro") || e.target.closest("#btnIntroNext")) return;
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
    portalGlow = 0.22;
    targetPortalGlow = 0.28;
    floatingHearts = [];
    sparkles = [];
    lastStepHalf = 0;
    currentPose = "walk";
    prevPose = "walk";
    poseBlend = 1;
    hasReceivedKokina = false;
    kokinaBounce = 0;

    bubbleEl.classList.remove("visible");
    bubbleEl.classList.add("hidden");
    fadeCurtain.classList.remove("on");
    root.classList.remove("hidden");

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

  return { start };
})();
