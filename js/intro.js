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

  let snowflakes = [];
  let floatingHearts = [];
  let sparkles = [];
  let stars = [];

  const sceneMonth = {
    id: 0,
    slug: "intro",
    name: "Ocak",
    season: "newyear",
    timeOfDay: "night",
    palette: {
      skyTop: "#070f24",
      skyMid: "#13264d",
      skyBottom: "#2b4a78",
      hillFar: "#142645",
      hillNear: "#1f3a63",
      groundTop: "#edf4ff",
      groundBottom: "#c4d6ee",
      accent: "#ffd875",
      lampGlow: "rgba(255, 222, 140, 0.62)",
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
    for (let i = 0; i < 82; i++) {
      snowflakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.3 + Math.random() * 2.8,
        vy: 18 + Math.random() * 34,
        vx: (Math.random() - 0.5) * 18,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.32 + Math.random() * 0.58,
      });
    }
    stars = [];
    for (let i = 0; i < 64; i++) {
      stars.push({
        x: Math.random() * w,
        y: 62 + Math.random() * (groundY * 0.54),
        r: 0.8 + Math.random() * 1.7,
        phase: Math.random() * Math.PI * 2,
        spd: 1.4 + Math.random() * 2.4,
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

  function getHeadScreenPos(speaker) {
    // Matches Renderer.drawCouple upperSprite geometry scaled by coupleScale
    const isEsra = speaker === "esra";
    const headX = coupleX + (isEsra ? -34 : 34) * coupleScale;
    const headY = groundY - (isEsra ? 182 : 198) * coupleScale;
    return { x: headX, y: headY };
  }

  function positionBubble() {
    if (!bubbleEl || !activeSpeaker) return;
    const head = getHeadScreenPos(activeSpeaker);
    const bubbleW = Math.min(350, w * 0.84);
    const halfW = bubbleW / 2;
    const margin = 16;

    // Slightly nudge Esra's bubble left and Alihan's bubble right for clean natural framing
    const idealCenterX = head.x + (activeSpeaker === "esra" ? -26 : 36);
    const clampedX = Math.max(halfW + margin, Math.min(w - halfW - margin, idealCenterX));
    const bubbleBottomY = Math.max(150, head.y - 16);

    // Point the speech tail straight down toward the actual speaker head!
    const tailOffsetPx = Math.max(28, Math.min(bubbleW - 28, head.x - (clampedX - halfW)));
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

    if (item.efekt === "portal") {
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

    // 1. Deep New Year's Eve sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    skyGrad.addColorStop(0, pal.skyTop);
    skyGrad.addColorStop(0.55, pal.skyMid);
    skyGrad.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle magical aurora veil across upper sky
    ctx.save();
    const aurGrad = ctx.createLinearGradient(0, 60, w, groundY * 0.55);
    aurGrad.addColorStop(0, "rgba(120, 170, 255, 0)");
    aurGrad.addColorStop(0.35, "rgba(140, 200, 255, 0.07)");
    aurGrad.addColorStop(0.68, "rgba(245, 198, 130, 0.08)");
    aurGrad.addColorStop(1, "rgba(255, 150, 180, 0)");
    ctx.fillStyle = aurGrad;
    ctx.beginPath();
    ctx.moveTo(0, groundY * 0.25);
    for (let x = 0; x <= w; x += 60) {
      const y = groundY * 0.26 + Math.sin(x * 0.005 + time * 0.45) * 26;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, groundY * 0.52);
    ctx.lineTo(0, groundY * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. Twinkling stars
    stars.forEach((s) => {
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * s.spd + s.phase));
      ctx.fillStyle = `rgba(255, 248, 232, ${tw * 0.85})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Crescent Moon with soft halo
    const moonX = w * 0.2;
    const moonY = Math.max(115, groundY * 0.24);
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 85);
    moonGlow.addColorStop(0, "rgba(255, 244, 214, 0.34)");
    moonGlow.addColorStop(1, "rgba(255, 244, 214, 0)");
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 85, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff5d6";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.skyMid;
    ctx.beginPath();
    ctx.arc(moonX + 8, moonY - 5, 19, 0, Math.PI * 2);
    ctx.fill();

    // 4. Distant snowy hills + warm distant city lights
    ctx.fillStyle = pal.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= w + 40; x += 40) {
      const hy = groundY - 76 - Math.sin(x * 0.0045 + 0.6) * 34 - Math.cos(x * 0.009) * 14;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(w, groundY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= w + 40; x += 40) {
      const hy = groundY - 38 - Math.sin(x * 0.006 + 2.1) * 20;
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(w, groundY);
    ctx.closePath();
    ctx.fill();

    // 5. Snowy pine trees & warm vintage streetlamp
    if (window.WorldRenderer) {
      const treePositions = [
        Math.round(w * 0.08),
        Math.round(stopX - 170),
        Math.round(stopX + 165),
        Math.round(portalX + 115),
      ];
      treePositions.forEach((tx, idx) => {
        window.WorldRenderer.drawSeasonalTree(ctx, tx, groundY, sceneMonth, 0.92 + (idx % 2) * 0.16, time, idx + 3);
      });

      const lampX = stopX - 108;
      window.WorldRenderer.drawLampPost(ctx, lampX, groundY, sceneMonth, time);
      if (portalX - lampX > 180) {
        window.WorldRenderer.drawFairyLights(ctx, lampX, portalX - 58, groundY - 122, time, "#ffd875");
      }
      window.WorldRenderer.drawGround(ctx, w, h, groundY, 0, sceneMonth);
    }

    // 6. Enchanted Golden Year-Archway ("2026 • Anıların Kapısı") on the right!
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

    // Draw Esra & Alihan slightly larger (cinematic medium shot) with gentle speaker pop bounce
    if (window.WorldRenderer && window.GAME_CONFIG) {
      ctx.save();
      const popLift = Math.sin(speakerPop * Math.PI) * -5;
      // Softly fade the couple into the golden archway at the very end of walk_out
      if (phase === "walk_out" && coupleX > portalX - 70) {
        ctx.globalAlpha = Math.max(0, (portalX + 20 - coupleX) / 90);
      }
      ctx.translate(coupleX, groundY + popLift);
      ctx.scale(coupleScale, coupleScale);
      window.WorldRenderer.drawCouple(ctx, 0, 0, couplePlayer, sceneMonth, time, window.GAME_CONFIG.couple);
      ctx.restore();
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
