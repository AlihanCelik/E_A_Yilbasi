/**
 * Ana Oyun Motoru — Esra & Alihan: Bir Yılın Hikayesi
 */

(function () {
  const WORLD_WIDTH = 3680;
  const PAINTING_XS = [600, 1220, 1840, 2460, 3080];
  const GATE_X = 3480;
  const STORAGE_KEY = "esra_alihan_yilbasi_progress_v1";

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
  const btnClosePainting = document.getElementById("btnClosePainting");

  const quoteModal = document.getElementById("quoteModal");
  const quoteMonthBadge = document.getElementById("quoteMonthBadge");
  const quoteTitle = document.getElementById("quoteTitle");
  const quoteText = document.getElementById("quoteText");
  const btnNextMonth = document.getElementById("btnNextMonth");

  const reminderToast = document.getElementById("reminderToast");

  const finaleModal = document.getElementById("finaleModal");
  const finaleHeading = document.getElementById("finaleHeading");
  const finaleSubheading = document.getElementById("finaleSubheading");
  const finaleLetter = document.getElementById("finaleLetter");
  const finaleSignature = document.getElementById("finaleSignature");
  const btnOpenAlbumFromFinale = document.getElementById("btnOpenAlbumFromFinale");
  const btnRestartFromFinale = document.getElementById("btnRestartFromFinale");

  const monthsModal = document.getElementById("monthsModal");
  const monthsGrid = document.getElementById("monthsGrid");
  const btnCloseMonths = document.getElementById("btnCloseMonths");

  const albumModal = document.getElementById("albumModal");
  const albumGrid = document.getElementById("albumGrid");
  const btnCloseAlbum = document.getElementById("btnCloseAlbum");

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
  let paintingHitboxes = [];
  let toastTimeout = null;

  // In-world character dialogue state (short conversations before paintings)
  let dialogueQueue = [];
  let activeBubble = null;
  let bubbleGapTimer = 0;
  let triggeredDialogues = new Set();

  // Static scenery positions across 5-painting lane
  const TREE_XS = [90, 340, 880, 1060, 1520, 1680, 2120, 2290, 2760, 2920, 3320, 3600];
  const LAMP_XS = [220, 760, 1380, 1980, 2600, 3220, 3560];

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
    groundY = Math.round(height * 0.78);
    initParticles();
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
    if (isFinaleScene || (getCurrentMonth().id === 12 && player.x > 2600)) {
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

  function updateHUD() {
    const month = getCurrentMonth();
    hudMonthName.textContent = month.name;
    hudSeasonLabel.textContent = month.seasonLabel;
    hudMonthIndex.textContent = `${month.id} / 12`;

    // Update 3 painting pips
    hudPips.innerHTML = "";
    month.paintings.forEach((p, idx) => {
      const viewed = viewedPaintings.has(p.id);
      const pip = document.createElement("span");
      pip.className = "pip" + (viewed ? " viewed" : "");
      pip.title = p.title;
      pip.textContent = viewed ? "♥" : String(idx + 1);
      hudPips.appendChild(pip);
    });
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
    unlockedMonthIdx = Math.max(unlockedMonthIdx, currentMonthIdx);
    saveProgress();
    player.x = 180;
    player.vx = 0;
    player.facing = 1;
    player.targetX = null;
    cameraX = 0;
    isFinaleScene = false;
    fireworks = [];
    dialogueQueue = [];
    activeBubble = null;
    bubbleGapTimer = 0;
    triggeredDialogues = new Set();
    initParticles();
    updateHUD();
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

    paintingModalImg.src = window.ArtworkManager.getDisplayDataURL(painting.id);
    paintingModalTitle.textContent = painting.title;
    paintingModalDate.textContent = painting.date || getCurrentMonth().name;
    paintingModalCaption.textContent = painting.caption;

    const alreadyViewed = viewedPaintings.has(painting.id);
    btnClosePainting.textContent = alreadyViewed
      ? "Yürüyüşe Devam Et ♥"
      : "Anıyı Kalbine Kaydet ♥";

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
    modalOpen = null;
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
      btnNextMonth.textContent = "Yılbaşı Sürprizini Aç ✨";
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
      openFinaleModal();
    }
  }

  function openFinaleModal() {
    isFinaleScene = true;
    modalOpen = "finale";
    const f = window.GAME_CONFIG.finale;
    finaleHeading.textContent = f.heading;
    finaleSubheading.textContent = f.subheading;
    finaleLetter.textContent = f.letter;
    finaleSignature.textContent = f.signature;
    finaleModal.classList.add("open");
    if (f.music && f.music.src) {
      window.SoundEngine.playMonthMusic({ id: 12, name: "Yılbaşı Finali", music: f.music }, { keepCurrentOnError: true });
    }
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

  function openAlbumModal() {
    modalOpen = "album";
    albumGrid.innerHTML = "";
    window.MONTHS_DATA.forEach((m) => {
      const section = document.createElement("div");
      section.className = "album-month";
      section.innerHTML = `
        <div class="album-month-header">
          <h4>${m.name} <span>— ${m.seasonLabel}</span></h4>
          <p class="album-quote">“${m.quote}”</p>
        </div>
        <div class="album-photos"></div>
      `;
      const row = section.querySelector(".album-photos");
      m.paintings.forEach((p) => {
        const item = document.createElement("div");
        item.className = "album-item";
        const imgSrc = window.ArtworkManager.getDisplayDataURL(p.id);
        item.innerHTML = `
          <img src="${imgSrc}" alt="${p.title}" />
          <div class="album-item-cap">
            <strong>${p.title}</strong>
            <span>${p.caption}</span>
          </div>
        `;
        item.addEventListener("click", () => {
          albumModal.classList.remove("open");
          openPaintingModal(p);
        });
        row.appendChild(item);
      });
      albumGrid.appendChild(section);
    });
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

  function updateDialogues(dt) {
    if (!started || modalOpen) return;

    // Trigger short Esra & Alihan dialogues just before paintings
    const monthDialogues =
      (window.MONTH_DIALOGUES && window.MONTH_DIALOGUES[getCurrentMonth().id]) || [];
    if (!activeBubble && dialogueQueue.length === 0 && bubbleGapTimer <= 0) {
      for (const d of monthDialogues) {
        if (triggeredDialogues.has(d.triggerPaintingIndex)) continue;
        const pX = PAINTING_XS[d.triggerPaintingIndex];
        if (typeof pX !== "number") continue;
        const triggerX = Math.max(210, pX - 275);
        if (player.x >= triggerX && player.x <= pX + 40) {
          triggeredDialogues.add(d.triggerPaintingIndex);
          d.lines.forEach((line) => {
            const readTime = Math.max(2.6, Math.min(4.0, 1.55 + line.text.length * 0.045));
            dialogueQueue.push({ speaker: line.speaker, text: line.text, duration: readTime });
          });
          break;
        }
      }
    }

    if (activeBubble) {
      activeBubble.elapsed += dt;
      const tIn = 0.24;
      const tOut = 0.32;
      if (activeBubble.elapsed < tIn) {
        const p = activeBubble.elapsed / tIn;
        activeBubble.alpha = p;
        activeBubble.scale = 0.84 + 0.16 * (1 - Math.pow(1 - p, 3));
      } else if (activeBubble.elapsed > activeBubble.duration - tOut) {
        const remain = Math.max(0, (activeBubble.duration - activeBubble.elapsed) / tOut);
        activeBubble.alpha = remain;
        activeBubble.scale = 0.94 + 0.06 * remain;
      } else {
        activeBubble.alpha = 1;
        activeBubble.scale = 1;
      }

      if (activeBubble.elapsed >= activeBubble.duration) {
        activeBubble = null;
        bubbleGapTimer = 0.28;
      }
    } else if (bubbleGapTimer > 0) {
      bubbleGapTimer -= dt;
    } else if (dialogueQueue.length > 0) {
      const next = dialogueQueue.shift();
      activeBubble = {
        speaker: next.speaker,
        text: next.text,
        duration: next.duration,
        elapsed: 0,
        alpha: 0,
        scale: 0.84,
      };
      window.SoundEngine.playDialogueBlip(next.speaker);
    }
  }

  function update(dt) {
    time += dt;
    updateParticles(dt);
    updateFireworks(dt);
    updateDialogues(dt);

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
    player.x = Math.max(80, Math.min(WORLD_WIDTH - 90, player.x));

    if (Math.abs(player.vx) > 8) {
      const prevStep = Math.floor(player.walkCycle / Math.PI);
      player.walkCycle += dt * 9.5;
      const nextStep = Math.floor(player.walkCycle / Math.PI);
      if (nextStep > prevStep) {
        window.SoundEngine.playFootstep(getCurrentMonth().season);
      }
    }

    // Smooth camera following couple
    const desiredCam = Math.max(0, Math.min(WORLD_WIDTH - width, player.x - width * 0.42));
    cameraX += (desiredCam - cameraX) * Math.min(1, dt * 6.5);

    // Check nearby paintings & gate
    const month = getCurrentMonth();
    player.nearPainting = null;
    for (let i = 0; i < month.paintings.length; i++) {
      if (Math.abs(player.x - PAINTING_XS[i]) < 95) {
        player.nearPainting = month.paintings[i];
        break;
      }
    }
    player.nearGate = Math.abs(player.x - GATE_X) < 95;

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
    const month = getCurrentMonth();
    const R = window.WorldRenderer;

    R.drawSky(ctx, width, height, month, time);
    R.drawParallaxHills(ctx, width, height, groundY, cameraX, month);

    // Background trees
    TREE_XS.forEach((tx, idx) => {
      const sx = tx - cameraX;
      if (sx > -180 && sx < width + 180) {
        const scale = 0.85 + (idx % 3) * 0.12;
        R.drawSeasonalTree(ctx, sx, groundY, scale, month, time, idx);
      }
    });

    // Lamp posts
    LAMP_XS.forEach((lx) => {
      const sx = lx - cameraX;
      if (sx > -140 && sx < width + 140) {
        R.drawLampPost(ctx, sx, groundY, month, time);
      }
    });

    // Festive fairy lights in December, February & 29 Eylül Anniversary!
    if (month.id === 12 || month.id === 2 || month.id === 9) {
      R.drawFairyLights(ctx, LAMP_XS, groundY, cameraX, width, time);
    }

    // Special milestone decorations (8 Nisan, 29 Eylül, 30 Ekim)
    R.drawSpecialMonthDecorations(ctx, width, height, groundY, cameraX, month, time, PAINTING_XS);

    // Ground & walkway
    R.drawGround(ctx, width, height, groundY, cameraX, month);

    // 3 Paintings for this month
    paintingHitboxes = [];
    month.paintings.forEach((painting, idx) => {
      const sx = PAINTING_XS[idx] - cameraX;
      if (sx > -200 && sx < width + 200) {
        const isNear = started && player.nearPainting && player.nearPainting.id === painting.id;
        const isViewed = viewedPaintings.has(painting.id);
        const box = R.drawPaintingFrame(ctx, sx, groundY, painting, idx, isNear, isViewed, time);
        paintingHitboxes.push({ painting, box, worldX: PAINTING_XS[idx] });
      }
    });

    // Month Gate at the end of the lane
    const gateScreenX = GATE_X - cameraX;
    if (gateScreenX > -180 && gateScreenX < width + 180) {
      const allViewed = month.paintings.every((p) => viewedPaintings.has(p.id));
      R.drawMonthGate(ctx, gateScreenX, groundY, month, allViewed, started && player.nearGate, time);
    }

    // Hand-holding couple characters!
    R.drawCouple(
      ctx,
      player.x - cameraX,
      groundY,
      player,
      month,
      time,
      window.GAME_CONFIG.couple
    );

    // Floating Esra & Alihan speech bubble above speaker's head
    if (started && !modalOpen && activeBubble) {
      R.drawSpeechBubble(ctx, player.x - cameraX, groundY, player.facing, activeBubble, width);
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

    if (e.key === "Escape") {
      if (modalOpen === "painting") closePaintingModal();
      else if (modalOpen === "months") {
        monthsModal.classList.remove("open");
        modalOpen = null;
      } else if (modalOpen === "album") {
        albumModal.classList.remove("open");
        modalOpen = null;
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
    const gateScreenX = GATE_X - cameraX;
    if (cx >= gateScreenX - 75 && cx <= gateScreenX + 75 && cy >= groundY - 220 && cy <= groundY + 10) {
      if (Math.abs(player.x - GATE_X) < 140) {
        triggerInteraction();
      } else {
        player.targetX = GATE_X;
      }
      return;
    }

    // Otherwise walk toward clicked world X
    player.targetX = Math.max(80, Math.min(WORLD_WIDTH - 90, cx + cameraX));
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
    if (started) return;
    started = true;
    titleScreen.classList.add("leaving");
    setTimeout(() => {
      titleScreen.classList.add("hidden");
    }, 620);
    hud.classList.remove("hidden");
    touchControls.classList.remove("hidden");
    window.SoundEngine.playMonthMusic(getCurrentMonth());
    window.SoundEngine.playOpenPainting();
  });

  btnClosePainting.addEventListener("click", closePaintingModal);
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

  btnAlbum.addEventListener("click", openAlbumModal);
  btnCloseAlbum.addEventListener("click", () => {
    albumModal.classList.remove("open");
    modalOpen = null;
  });
  albumModal.addEventListener("click", (e) => {
    if (e.target === albumModal) {
      albumModal.classList.remove("open");
      modalOpen = null;
    }
  });

  btnMute.addEventListener("click", () => {
    const isMuted = window.SoundEngine.toggleMute();
    btnMute.textContent = isMuted ? "🔇 Ses" : "🔊 Ses";
  });

  btnOpenAlbumFromFinale.addEventListener("click", () => {
    finaleModal.classList.remove("open");
    openAlbumModal();
  });

  btnRestartFromFinale.addEventListener("click", () => {
    finaleModal.classList.remove("open");
    modalOpen = null;
    isFinaleScene = false;
    transitionToMonth(0);
  });

  // === Initialize ===
  document.getElementById("titleHeading").textContent = window.GAME_CONFIG.title;
  document.getElementById("titleSubtitle").textContent = "Esra & Alihan";
  document.getElementById("titleYearBadge").textContent = `✦ ${window.GAME_CONFIG.yearLabel} • YILBAŞI ÖZEL ✦`;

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
