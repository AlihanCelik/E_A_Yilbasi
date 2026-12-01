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
  let activeTargetVolume = 0.65;
  let activeTrackInfo = { title: "", artist: "", isCustom: false };
  let requestCounter = 0;

  let fallbackTimer = null;
  let fallbackMonthId = 1;
  let noteIdx = 0;
  let onTrackChangeCb = null;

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

  function fadeOutAndDestroy(audioEl, durationMs) {
    if (!audioEl) return;
    const startVol = audioEl.volume;
    const steps = 16;
    const stepMs = Math.max(16, Math.floor((durationMs || 650) / steps));
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const ratio = Math.max(0, 1 - step / steps);
      try {
        audioEl.volume = startVol * ratio;
      } catch (_) {}
      if (step >= steps) {
        clearInterval(timer);
        try {
          audioEl.pause();
          audioEl.src = "";
        } catch (_) {}
      }
    }, stepMs);
  }

  function fadeInAudio(audioEl, targetVol, durationMs) {
    if (!audioEl) return;
    const steps = 20;
    const stepMs = Math.max(16, Math.floor((durationMs || 850) / steps));
    let step = 0;
    try {
      audioEl.volume = 0;
    } catch (_) {}
    const timer = setInterval(() => {
      if (audioEl !== activeAudio || muted) {
        clearInterval(timer);
        return;
      }
      step++;
      const ratio = Math.min(1, step / steps);
      try {
        audioEl.volume = targetVol * ratio;
      } catch (_) {}
      if (step >= steps) {
        clearInterval(timer);
      }
    }, stepMs);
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
    const targetVol = typeof musicCfg.volume === "number" ? Math.max(0, Math.min(1, musicCfg.volume)) : 0.65;
    const startAt = typeof musicCfg.startAt === "number" && musicCfg.startAt > 0 ? musicCfg.startAt : 0;

    let handled = false;

    const onReady = () => {
      if (handled) return;
      handled = true;
      if (reqId !== requestCounter) {
        nextAudio.pause();
        nextAudio.src = "";
        return;
      }

      // Stop old audio & fallback melody smoothly
      stopFallbackMelody();
      if (activeAudio && activeAudio !== nextAudio) {
        fadeOutAndDestroy(activeAudio, 700);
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
                fadeInAudio(nextAudio, targetVol, 900);
              }
            })
            .catch(() => {
              // Autoplay blocked fallback
              if (reqId === requestCounter) {
                startFallbackMelody(monthId, musicCfg.title);
              }
            });
        } else {
          fadeInAudio(nextAudio, targetVol, 900);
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
        fadeOutAndDestroy(activeAudio, 600);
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

  function toggleMute() {
    muted = !muted;
    if (muted) {
      if (activeAudio) {
        try {
          activeAudio.pause();
        } catch (_) {}
      }
    } else {
      ensureContext();
      if (activeAudio) {
        const p = activeAudio.play();
        if (p && typeof p.then === "function") {
          p.then(() => fadeInAudio(activeAudio, activeTargetVolume, 450)).catch(() => {});
        } else {
          fadeInAudio(activeAudio, activeTargetVolume, 450);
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

  return {
    playMonthMusic,
    playOpenPainting,
    playSaveMemory,
    playMonthComplete,
    playFireworkPop,
    toggleMute,
    isMuted,
    onTrackChange,
  };
})();
