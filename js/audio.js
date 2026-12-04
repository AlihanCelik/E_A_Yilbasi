/**
 * Ay Bazlı Müzik & Efekt Motoru
 * - Her ay için music/ klasöründeki gerçek şarkıyı (.mp3, .m4a, .ogg, .wav)
 *   yumuşak geçiş (fade-out / fade-in) ile çalar.
 * - İstenirse months.js üzerinden `startAt` ile şarkıyı belirli bir saniyeden (örn. nakarat) başlatır.
 * - Henüz şarkı dosyası eklenmeyen aylar için her aya özel farklı bir müzik kutusu melodisi çalar.
 */

window.SoundEngine = (function () {
  let ctx = null;
  let muted = false;
  let started = false;

  let activeAudio = null;
  let activeTargetVolume = 0.22;
  const BGM_VOLUME_SCALE = 0.34; // Şarkılar arkada yumuşak fon müziği gibi çalsın (~0.65 * 0.34 ≈ 0.22)
  let activeTrackInfo = { title: "", artist: "", isCustom: false };
  let requestCounter = 0;

  let fallbackTimer = null;
  let fallbackMonthId = 1;
  let noteIdx = 0;
  let onTrackChangeCb = null;

  // Seasonal ambient soundscape state
  let ambientNodes = null;
  let ambientBirdTimer = null;
  let currentAmbientMonth = null;

  // 12 ay için birbirinden farklı müzik kutusu melodileri (şarkı dosyası eklenene kadar çalar)
  const MONTHLY_MELODIES = {
    1: { tempo: 840, notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46] }, // Ocak - Kış valsı
    2: { tempo: 880, notes: [440.0, 523.25, 659.25, 783.99, 698.46, 659.25, 587.33, 523.25] }, // Şubat - Romantik
    3: { tempo: 720, notes: [587.33, 739.99, 880.0, 739.99, 659.25, 783.99, 987.77, 880.0] },   // Mart - Bahar uyanışı
    4: { tempo: 780, notes: [493.88, 587.33, 739.99, 880.0, 739.99, 659.25, 587.33, 659.25] }, // Nisan - Yağmur damlası
    5: { tempo: 680, notes: [523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 783.99] }, // Mayıs - Neşeli güneş
    6: { tempo: 700, notes: [659.25, 783.99, 987.77, 880.0, 783.99, 659.25, 587.33, 659.25] }, // Haziran - Yaz kapısı
    7: { tempo: 760, notes: [587.33, 698.46, 880.0, 783.99, 698.46, 659.25, 523.25, 587.33] }, // Temmuz - Gün batımı
    8: { tempo: 900, notes: [392.0, 493.88, 587.33, 783.99, 739.99, 587.33, 493.88, 587.33] }, // Ağustos - Yıldızlı gece
    9: { tempo: 820, notes: [440.0, 523.25, 659.25, 587.33, 523.25, 493.88, 440.0, 523.25] },  // Eylül - Sonbahar esintisi
    10: { tempo: 840, notes: [392.0, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0] },   // Ekim - Altın yapraklar
    11: { tempo: 920, notes: [329.63, 440.0, 493.88, 523.25, 493.88, 440.0, 392.0, 440.0] },   // Kasım - Huzurlu akşam
    12: { tempo: 740, notes: [659.25, 659.25, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25] }, // Aralık - Yılbaşı çanları
  };

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration, volume, type, delay) {
    if (muted) return;
    ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.06, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  function notifyTrackChange() {
    if (typeof onTrackChangeCb === "function") {
      onTrackChangeCb({ ...activeTrackInfo, muted });
    }
  }

  function stopFallbackMelody() {
    if (fallbackTimer) {
      clearInterval(fallbackTimer);
      fallbackTimer = null;
    }
  }

  function startFallbackMelody(monthId, trackTitle) {
    stopFallbackMelody();
    fallbackMonthId = monthId || 1;
    noteIdx = 0;
    const spec = MONTHLY_MELODIES[fallbackMonthId] || MONTHLY_MELODIES[1];

    activeTrackInfo = {
      title: trackTitle || "Müzik Kutusu",
      artist: "",
      isCustom: false,
    };
    notifyTrackChange();

    ensureContext();
    fallbackTimer = setInterval(() => {
      if (muted || !ctx || ctx.state !== "running") return;
      const freq = spec.notes[noteIdx % spec.notes.length];
      playTone(freq, 1.35, 0.028, "sine", 0);
      if (noteIdx % 4 === 0) {
        playTone(freq * 0.5, 1.85, 0.02, "triangle", 0.02);
      }
      noteIdx++;
    }, spec.tempo);
  }

  function cancelFade(audioEl) {
    if (audioEl && audioEl._fadeRaf) {
      cancelAnimationFrame(audioEl._fadeRaf);
      audioEl._fadeRaf = null;
    }
  }

  // Smooth equal-power cosine S-curve fade-out (no harsh cuts or volume steps)
  function fadeOutAndDestroy(audioEl, durationMs) {
    if (!audioEl) return;
    cancelFade(audioEl);
    const startVol = audioEl.volume;
    const dur = durationMs || 2200;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / dur);
      // Smooth cosine curve: 1 -> 0
      const curve = 0.5 * (1 + Math.cos(Math.PI * t));
      try {
        audioEl.volume = Math.max(0, Math.min(1, startVol * curve));
      } catch (_) {}
      if (t < 1) {
        audioEl._fadeRaf = requestAnimationFrame(step);
      } else {
        audioEl._fadeRaf = null;
        try {
          audioEl.pause();
          audioEl.src = "";
        } catch (_) {}
      }
    }
    audioEl._fadeRaf = requestAnimationFrame(step);
  }

  // Smooth cosine S-curve fade-in
  function fadeInAudio(audioEl, targetVol, durationMs) {
    if (!audioEl) return;
    cancelFade(audioEl);
    const startVol = audioEl.volume;
    const dur = durationMs || 2400;
    const startTime = performance.now();

    function step(now) {
      if (audioEl !== activeAudio || muted) {
        audioEl._fadeRaf = null;
        return;
      }
      const t = Math.min(1, (now - startTime) / dur);
      // Smooth cosine swell: 0 -> 1
      const curve = 0.5 * (1 - Math.cos(Math.PI * t));
      try {
        audioEl.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * curve));
      } catch (_) {}
      if (t < 1) {
        audioEl._fadeRaf = requestAnimationFrame(step);
      } else {
        audioEl._fadeRaf = null;
      }
    }
    audioEl._fadeRaf = requestAnimationFrame(step);
  }

  // Called right when a month transition curtain begins so outgoing music melts away smoothly
  function beginTransitionFade(durationMs) {
    if (activeAudio && !muted) {
      const outgoing = activeAudio;
      activeAudio = null;
      fadeOutAndDestroy(outgoing, durationMs || 1900);
    }
  }

  /**
   * Belirli bir ayın (veya finalin) şarkısını yumuşak geçişle başlatır.
   * @param {Object} monthOrMusic - MONTHS_DATA elemanı veya { id, music } nesnesi
   * @param {Object} options - { keepCurrentOnError: boolean }
   */
  function playMonthMusic(monthObj, options) {
    started = true;
    ensureContext();
    const reqId = ++requestCounter;
    const keepCurrentOnError = Boolean(options && options.keepCurrentOnError);
    const musicCfg = (monthObj && monthObj.music) || null;
    const monthId = (monthObj && monthObj.id) || 12;

    if (!musicCfg || !musicCfg.src) {
      if (!keepCurrentOnError) {
        if (activeAudio) {
          fadeOutAndDestroy(activeAudio, 600);
          activeAudio = null;
        }
        startFallbackMelody(monthId, musicCfg && musicCfg.title);
      }
      return;
    }

    const nextAudio = new Audio();
    nextAudio.preload = "auto";
    nextAudio.loop = true;
    nextAudio.volume = 0;
    const rawVol = typeof musicCfg.volume === "number" ? Math.max(0, Math.min(1, musicCfg.volume)) : 0.65;
    const targetVol = Math.max(0.05, Math.min(0.45, rawVol * BGM_VOLUME_SCALE));
    const startAt = typeof musicCfg.startAt === "number" && musicCfg.startAt > 0 ? musicCfg.startAt : 0;

    // Start matching seasonal ambient environment sound smoothly
    if (monthObj && monthObj.season) {
      startAmbience(monthObj);
    }

    let handled = false;

    const onReady = () => {
      if (handled) return;
      handled = true;
      if (reqId !== requestCounter) {
        nextAudio.pause();
        nextAudio.src = "";
        return;
      }

      // Stop old audio & fallback melody with long gentle crossfade
      stopFallbackMelody();
      if (activeAudio && activeAudio !== nextAudio) {
        fadeOutAndDestroy(activeAudio, 2200);
      }

      activeAudio = nextAudio;
      activeTargetVolume = targetVol;
      activeTrackInfo = {
        title: musicCfg.title || (monthObj.name ? `${monthObj.name} Şarkısı` : "Şarkımız"),
        artist: musicCfg.artist || "",
        isCustom: true,
      };
      notifyTrackChange();

      if (startAt > 0 && nextAudio.duration && startAt < nextAudio.duration - 2) {
        try {
          nextAudio.currentTime = startAt;
        } catch (_) {}
      }

      if (!muted) {
        const playPromise = nextAudio.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              if (reqId === requestCounter && !muted) {
                fadeInAudio(nextAudio, targetVol, 2400);
              }
            })
            .catch(() => {
              // Autoplay blocked fallback
              if (reqId === requestCounter) {
                startFallbackMelody(monthId, musicCfg.title);
              }
            });
        } else {
          fadeInAudio(nextAudio, targetVol, 2400);
        }
      }
    };

    const onError = () => {
      if (handled) return;
      handled = true;
      if (reqId !== requestCounter) return;
      if (keepCurrentOnError && (activeAudio || fallbackTimer)) {
        // Keep December music running during Finale if finale.mp3 wasn't provided
        return;
      }
      if (activeAudio) {
        fadeOutAndDestroy(activeAudio, 1800);
        activeAudio = null;
      }
      startFallbackMelody(monthId, musicCfg.title);
    };

    nextAudio.addEventListener("canplay", onReady, { once: true });
    nextAudio.addEventListener("error", onError, { once: true });
    nextAudio.src = musicCfg.src;
    nextAudio.load();
  }

  function playOpenPainting() {
    playTone(587.33, 0.4, 0.055, "sine", 0);
    playTone(880.0, 0.65, 0.05, "sine", 0.09);
  }

  function playSaveMemory() {
    playTone(659.25, 0.35, 0.055, "sine", 0);
    playTone(783.99, 0.4, 0.055, "sine", 0.09);
    playTone(1046.5, 0.75, 0.06, "sine", 0.18);
  }

  function playMonthComplete() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((f, i) => {
      playTone(f, 1.1, 0.05, "sine", i * 0.11);
    });
  }

  function playFireworkPop() {
    playTone(220 + Math.random() * 180, 0.25, 0.028, "triangle", 0);
    playTone(880 + Math.random() * 440, 0.45, 0.022, "sine", 0.05);
  }

  // Reusable short white-noise buffer for organic soft footsteps
  let noiseBuffer = null;
  function getNoiseBuffer() {
    if (!ctx) return null;
    if (noiseBuffer) return noiseBuffer;
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buf;
    return buf;
  }

  /**
   * Mevsime göre çok hafif, doğal adım sesi (kar çıtırtısı / yaprak hışırtısı / yumuşak taş yol)
   */
  function playFootstep(season) {
    if (muted) return;
    ensureContext();
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const isSnow = season === "winter" || season === "newyear";
    const isAutumn = season === "autumn";

    // 1. Soft filtered noise texture (snow crunch / leaf brush / subtle sole scuff)
    const buf = getNoiseBuffer();
    if (buf) {
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      if (isSnow) {
        filter.frequency.setValueAtTime(1250 + Math.random() * 450, now);
        filter.Q.setValueAtTime(1.1, now);
      } else if (isAutumn) {
        filter.frequency.setValueAtTime(2100 + Math.random() * 700, now);
        filter.Q.setValueAtTime(1.4, now);
      } else {
        filter.frequency.setValueAtTime(520 + Math.random() * 220, now);
        filter.Q.setValueAtTime(1.6, now);
      }

      const gain = ctx.createGain();
      const peak = isSnow ? 0.032 : isAutumn ? 0.026 : 0.022;
      const dur = isSnow ? 0.095 : isAutumn ? 0.085 : 0.065;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + dur + 0.02);
    }

    // 2. Very gentle low step thump
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "sine";
    const baseFreq = isSnow ? 92 : 118;
    osc.frequency.setValueAtTime(baseFreq + Math.random() * 22, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.06);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.exponentialRampToValueAtTime(0.02, now + 0.01);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  }

    // Reusable pink-ish noise buffer (4 seconds seamless loop) for gentle ambient wind/rain/waves
    let ambientNoiseBuffer = null;
    function getAmbientNoiseBuffer() {
      if (!ctx) return null;
      if (ambientNoiseBuffer) return ambientNoiseBuffer;
      const len = Math.floor(ctx.sampleRate * 4.0);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        ch[i] = (b0 + b1 + b2 + white * 0.02) * 1.4;
      }
      // Smooth loop wrap crossfade over last 0.15s
      const wrap = Math.floor(ctx.sampleRate * 0.15);
      for (let i = 0; i < wrap; i++) {
        const t = i / wrap;
        ch[len - wrap + i] = ch[len - wrap + i] * (1 - t) + ch[i] * t;
      }
      ambientNoiseBuffer = buf;
      return buf;
    }

    function stopAmbience(fadeSec) {
      if (ambientBirdTimer) {
        clearInterval(ambientBirdTimer);
        ambientBirdTimer = null;
      }
      if (!ambientNodes || !ctx) {
        ambientNodes = null;
        return;
      }
      const old = ambientNodes;
      ambientNodes = null;
      const now = ctx.currentTime;
      const dur = fadeSec || 1.1;
      try {
        old.masterGain.gain.cancelScheduledValues(now);
        old.masterGain.gain.setValueAtTime(Math.max(0.0001, old.masterGain.gain.value), now);
        old.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      } catch (_) {}
      setTimeout(() => {
        old.sources.forEach((s) => {
          try { s.stop(); } catch (_) {}
        });
      }, Math.floor(dur * 1000) + 120);
    }

    function playSoftBirdChirp() {
      if (muted || !ctx || ctx.state !== "running") return;
      const now = ctx.currentTime;
      const base = 2450 + Math.random() * 650;
      [0, 0.14].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(base + idx * 180, now + offset);
        osc.frequency.exponentialRampToValueAtTime(base + 420 + idx * 140, now + offset + 0.065);
        osc.frequency.exponentialRampToValueAtTime(base - 120, now + offset + 0.11);

        g.gain.setValueAtTime(0.0001, now + offset);
        g.gain.exponentialRampToValueAtTime(0.009, now + offset + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.115);

        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.13);
      });
    }

    function startAmbience(monthObj) {
      currentAmbientMonth = monthObj;
      ensureContext();
      if (!ctx) return;

      stopAmbience(1.2);
      if (muted) return;

      const buf = getAmbientNoiseBuffer();
      if (!buf) return;

      const now = ctx.currentTime;
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.connect(ctx.destination);

      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const sources = [src, lfo];

      let targetAmbVol = 0.032;

      if (monthObj.weather === "rain_petals") {
        // Nisan: Yumuşak bahar yağmuru
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1650, now);
        filter.Q.setValueAtTime(0.65, now);
        lfo.frequency.setValueAtTime(0.18, now);
        lfoGain.gain.setValueAtTime(220, now);
        targetAmbVol = 0.042;
      } else if (monthObj.season === "winter" || monthObj.season === "newyear") {
        // Ocak, Şubat, Aralık: Sakin kış rüzgarı
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(340, now);
        filter.Q.setValueAtTime(1.2, now);
        lfo.frequency.setValueAtTime(0.14, now);
        lfoGain.gain.setValueAtTime(125, now);
        targetAmbVol = 0.034;
      } else if (monthObj.season === "autumn") {
        // Eylül, Ekim, Kasım: Yaprakları okşayan sonbahar esintisi
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(620, now);
        filter.Q.setValueAtTime(0.95, now);
        lfo.frequency.setValueAtTime(0.16, now);
        lfoGain.gain.setValueAtTime(240, now);
        targetAmbVol = 0.032;
      } else if (monthObj.id === 8) {
        // Ağustos: Yıldızlı yaz gecesi esintisi + çok hafif cırcır böceği parıltısı
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(280, now);
        filter.Q.setValueAtTime(0.9, now);
        lfo.frequency.setValueAtTime(0.12, now);
        lfoGain.gain.setValueAtTime(80, now);
        targetAmbVol = 0.025;

        const cricket = ctx.createOscillator();
        const cricketGain = ctx.createGain();
        const cLfo = ctx.createOscillator();
        const cLfoGain = ctx.createGain();
        cricket.type = "sine";
        cricket.frequency.setValueAtTime(4150, now);
        cricketGain.gain.setValueAtTime(0.0022, now);
        cLfo.frequency.setValueAtTime(4.2, now);
        cLfoGain.gain.setValueAtTime(0.0018, now);
        cLfo.connect(cLfoGain);
        cLfoGain.connect(cricketGain.gain);
        cricket.connect(cricketGain);
        cricketGain.connect(masterGain);
        cricket.start(now);
        cLfo.start(now);
        sources.push(cricket, cLfo);
      } else if (monthObj.season === "summer") {
        // Haziran, Temmuz: Yumuşak sahil rüzgarı / uzak dalga nefesi
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(420, now);
        filter.Q.setValueAtTime(0.8, now);
        lfo.frequency.setValueAtTime(0.15, now);
        lfoGain.gain.setValueAtTime(190, now);
        targetAmbVol = 0.036;
      } else {
        // Mart, Mayıs: Hafif bahar esintisi + arada çok uzak kuş cıvıltısı
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(380, now);
        filter.Q.setValueAtTime(0.85, now);
        lfo.frequency.setValueAtTime(0.15, now);
        lfoGain.gain.setValueAtTime(110, now);
        targetAmbVol = 0.024;

        ambientBirdTimer = setInterval(() => {
          if (Math.random() < 0.62) {
            playSoftBirdChirp();
          }
        }, 4200);
      }

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      src.connect(filter);
      filter.connect(masterGain);

      src.start(now);
      lfo.start(now);

      masterGain.gain.exponentialRampToValueAtTime(targetAmbVol, now + 1.8);
      ambientNodes = { masterGain, sources };
    }

  function toggleMute() {
    muted = !muted;
    if (muted) {
      stopAmbience(0.4);
      if (activeAudio) {
        try {
          activeAudio.pause();
        } catch (_) {}
      }
    } else {
      ensureContext();
      if (currentAmbientMonth) {
        startAmbience(currentAmbientMonth);
      }
      if (activeAudio) {
        const p = activeAudio.play();
        if (p && typeof p.then === "function") {
          p.then(() => fadeInAudio(activeAudio, activeTargetVolume, 850)).catch(() => {});
        } else {
          fadeInAudio(activeAudio, activeTargetVolume, 850);
        }
      }
    }
    notifyTrackChange();
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function onTrackChange(cb) {
    onTrackChangeCb = cb;
  }

  function playDialogueChime(speaker) {
    if (muted) return;
    ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const isEsra = speaker === "esra";
    const baseFreq = isEsra ? 659.25 : 493.88; // E5 for Esra (bright & sweet), B4 for Alihan (warm & gentle)
    const secondFreq = isEsra ? 783.99 : 587.33; // G5 / D5

    [baseFreq, secondFreq].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.036, now + idx * 0.055 + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.26);
    });
  }

  function playIntroAmbience() {
    started = true;
    ensureContext();
    requestCounter++;
    if (activeAudio) {
      fadeOutAndDestroy(activeAudio, 600);
      activeAudio = null;
    }
    startAmbience({ id: 0, season: "winter", weather: "snow" });
    startFallbackMelody(12, "Açılış Sahnesi");
  }

  return {
    playMonthMusic,
    playIntroAmbience,
    beginTransitionFade,
    playOpenPainting,
    playSaveMemory,
    playMonthComplete,
    playFireworkPop,
    playFootstep,
    playDialogueChime,
    toggleMute,
    isMuted,
    onTrackChange,
  };
})();
