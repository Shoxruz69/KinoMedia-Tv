/* ==========================================================================
   KinoMedia Tv — 6-Voice Web Audio API Formant & Pitch Vocal Preview Engine
   100% Offline, Deterministic, Distinct Fundamental Frequencies & Formants
   ========================================================================== */

(function attachVoiceEngine(global) {
  const VOICE_PROFILES = {
    alisher: {
      id: 'alisher',
      name: 'Alisher',
      role: 'Bosh qahramon (Chuqur, salobatli erkak ovozi)',
      initials: 'AL',
      color: '#0B4F71',
      baseFreq: 102,
      vibratoHz: 4.8,
      vibratoDepth: 2.6,
      formants: [
        [520, 1080, 2400],
        [430, 920, 2280],
        [610, 1180, 2460],
        [460, 960, 2320],
      ],
      melody: [1.0, 1.07, 0.96, 1.03, 0.92],
      syllableSec: 0.34,
      subGain: 0.24,
      sampleLine: "Rim qumlari bizning g'alabamizni eslab qoladi.",
    },
    madina: {
      id: 'madina',
      name: 'Madina',
      role: 'Bosh qahramon (Mayin, hissiyotli ayol ovozi)',
      initials: 'MD',
      color: '#9D174D',
      baseFreq: 218,
      vibratoHz: 5.8,
      vibratoDepth: 4.2,
      formants: [
        [760, 1820, 2850],
        [590, 2140, 2960],
        [720, 1680, 2790],
        [540, 1980, 2880],
      ],
      melody: [1.0, 1.11, 1.05, 1.14, 0.97],
      syllableSec: 0.33,
      subGain: 0.1,
      sampleLine: "Umid hech qachon so'nmaydi, qalbimizdagi nur yo'l ko'rsatadi.",
    },
    sardor: {
      id: 'sardor',
      name: 'Sardor',
      role: 'Yosh yigit (Dinamik, chaqqon ovoz)',
      initials: 'SR',
      color: '#0E7490',
      baseFreq: 144,
      vibratoHz: 5.2,
      vibratoDepth: 2.2,
      formants: [
        [620, 1420, 2550],
        [490, 1780, 2650],
        [680, 1340, 2510],
        [540, 1620, 2600],
      ],
      melody: [1.04, 1.15, 1.02, 1.18, 1.08, 0.98],
      syllableSec: 0.25,
      subGain: 0.14,
      sampleLine: "Tezroq harakat qilamiz! Vaqt juda kam qoldi!",
    },
    nilufar: {
      id: 'nilufar',
      name: 'Nilufar',
      role: 'Yosh qiz (Jonli, tabiiy ovoz)',
      initials: 'NL',
      color: '#7C3AED',
      baseFreq: 258,
      vibratoHz: 6.1,
      vibratoDepth: 3.4,
      formants: [
        [820, 2080, 3050],
        [620, 2320, 3140],
        [790, 1920, 2980],
        [660, 2210, 3080],
      ],
      melody: [1.02, 1.16, 1.08, 1.2, 1.04],
      syllableSec: 0.27,
      subGain: 0.06,
      sampleLine: "Qarang, yulduzlar bu kecha qanchalik yorqin porlamoqda!",
    },
    rustam: {
      id: 'rustam',
      name: 'Rustam',
      role: "Donishmand / Qariya (Og'ir, bosiq ovoz)",
      initials: 'RS',
      color: '#92400E',
      baseFreq: 84,
      vibratoHz: 4.1,
      vibratoDepth: 2.1,
      formants: [
        [450, 880, 2120],
        [390, 790, 2040],
        [510, 960, 2180],
        [420, 840, 2090],
      ],
      melody: [1.0, 0.96, 1.02, 0.93, 0.89],
      syllableSec: 0.42,
      subGain: 0.30,
      sampleLine: "Sabr va zakovat eng buyuk quroldan ham kuchliroqdir.",
    },
    bobur: {
      id: 'bobur',
      name: 'Bobur',
      role: 'Treyler diktori / Kadr orti (Kinematografik ovoz)',
      initials: 'BB',
      color: '#1E3A5F',
      baseFreq: 92,
      vibratoHz: 4.4,
      vibratoDepth: 1.9,
      formants: [
        [480, 1020, 2360],
        [560, 1140, 2480],
        [430, 920, 2260],
        [520, 1080, 2420],
      ],
      melody: [0.98, 1.06, 1.01, 0.94, 0.86],
      syllableSec: 0.38,
      subGain: 0.38,
      cinematicPad: true,
      sampleLine: "Faqat KinoMedia Tv'da — yilning eng yirik premyerasi!",
    },
  };

  const EMOTION_MODS = {
    Dramatik: { pitchMul: 0.97, energy: 1.05, speedMul: 0.95 },
    Xotirjam: { pitchMul: 0.94, energy: 0.85, speedMul: 0.90 },
    Hayajonli: { pitchMul: 1.09, energy: 1.15, speedMul: 1.12 },
    Shivirlab: { pitchMul: 0.92, energy: 0.55, speedMul: 0.88 },
  };

  let audioCtx = null;
  let activeStopFn = null;
  let activeVoiceId = null;

  function ensureContext() {
    const Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function stopPreview() {
    if (typeof activeStopFn === 'function') {
      const fn = activeStopFn;
      activeStopFn = null;
      activeVoiceId = null;
      fn();
    }
  }

  function playVoicePreview(voiceId, options) {
    const opts = options || {};
    const onStateChange = typeof opts.onStateChange === 'function' ? opts.onStateChange : function () {};

    if (activeVoiceId === voiceId) {
      stopPreview();
      onStateChange(null);
      return false;
    }

    stopPreview();

    const profile = VOICE_PROFILES[voiceId] || VOICE_PROFILES.alisher;
    const emotion = EMOTION_MODS[opts.emotion] || EMOTION_MODS.Dramatik;
    const userSpeed = Math.max(0.85, Math.min(1.25, Number(opts.speed) || 1.0));
    const speedFactor = userSpeed * emotion.speedMul;

    const ctx = ensureContext();
    activeVoiceId = voiceId;
    onStateChange(voiceId);

    // Fallback timer if Web Audio is unavailable in a headless environment
    if (!ctx) {
      const fallbackTimer = setTimeout(() => {
        activeVoiceId = null;
        activeStopFn = null;
        onStateChange(null);
      }, 1600);
      activeStopFn = () => {
        clearTimeout(fallbackTimer);
        onStateChange(null);
      };
      return true;
    }

    const now = ctx.currentTime + 0.02;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.connect(ctx.destination);

    // Glottal source (Sawtooth harmonics + warm triangle fundamental)
    const glottalOsc = ctx.createOscillator();
    glottalOsc.type = 'sawtooth';

    const subOsc = ctx.createOscillator();
    subOsc.type = 'triangle';

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(profile.subGain * emotion.energy, now);

    // Vibrato LFO for organic vocal prosody
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(profile.vibratoHz, now);
    lfoGain.gain.setValueAtTime(profile.vibratoDepth, now);
    lfo.connect(lfoGain);
    lfoGain.connect(glottalOsc.frequency);

    // Parallel 3-Formant Vocal Tract Bandpass Filter Bank
    const formantFilters = [0, 1, 2].map((idx) => {
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(idx === 0 ? 5.2 : idx === 1 ? 6.8 : 8.5, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(idx === 0 ? 0.65 : idx === 1 ? 0.36 : 0.18, now);
      glottalOsc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      return filter;
    });

    // Subtle breath / whisper texture when emotion === 'Shivirlab'
    let noiseNode = null;
    if (opts.emotion === 'Shivirlab') {
      const bufferLen = Math.floor(ctx.sampleRate * 2.2);
      const noiseBuf = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferLen; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.12;
      }
      noiseNode = ctx.createBufferSource();
      noiseNode.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1400, now);
      noiseNode.connect(hp);
      hp.connect(masterGain);
      noiseNode.start(now);
    }

    // Cinematic sub-bass swell for Bobur (Trailer Narrator)
    let padOsc = null;
    if (profile.cinematicPad) {
      padOsc = ctx.createOscillator();
      padOsc.type = 'sine';
      padOsc.frequency.setValueAtTime(52, now);
      const padGain = ctx.createGain();
      padGain.gain.setValueAtTime(0.001, now);
      padGain.gain.linearRampToValueAtTime(0.18, now + 0.35);
      padGain.gain.linearRampToValueAtTime(0.001, now + 1.9);
      padOsc.connect(padGain);
      padGain.connect(ctx.destination);
      padOsc.start(now);
    }

    subOsc.connect(subGain);
    subGain.connect(masterGain);

    // Schedule expressive syllable cadence
    const stepDur = profile.syllableSec / speedFactor;
    let cursor = now;

    profile.melody.forEach((ratio, idx) => {
      const freq = profile.baseFreq * emotion.pitchMul * ratio;
      const vowel = profile.formants[idx % profile.formants.length];

      glottalOsc.frequency.setValueAtTime(freq, cursor);
      glottalOsc.frequency.exponentialRampToValueAtTime(freq * (idx % 2 === 0 ? 1.03 : 0.97), cursor + stepDur * 0.85);
      subOsc.frequency.setValueAtTime(freq * 0.5, cursor);

      formantFilters.forEach((f, fIdx) => {
        f.frequency.setTargetAtTime(vowel[fIdx], cursor, 0.03);
      });

      // Syllable envelope
      masterGain.gain.setValueAtTime(0.005, cursor);
      masterGain.gain.linearRampToValueAtTime(0.32 * emotion.energy, cursor + 0.045);
      masterGain.gain.setValueAtTime(0.28 * emotion.energy, cursor + stepDur * 0.70);
      masterGain.gain.linearRampToValueAtTime(0.012, cursor + stepDur * 0.96);

      cursor += stepDur;
    });

    const totalMs = Math.ceil((cursor - now) * 1000) + 80;
    glottalOsc.start(now);
    subOsc.start(now);
    lfo.start(now);

    glottalOsc.stop(cursor + 0.05);
    subOsc.stop(cursor + 0.05);
    lfo.stop(cursor + 0.05);
    if (noiseNode) noiseNode.stop(cursor + 0.05);
    if (padOsc) padOsc.stop(cursor + 0.05);

    const endTimer = setTimeout(() => {
      if (activeVoiceId === voiceId) {
        activeVoiceId = null;
        activeStopFn = null;
        onStateChange(null);
      }
    }, totalMs);

    activeStopFn = () => {
      clearTimeout(endTimer);
      try {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.03);
        glottalOsc.stop(ctx.currentTime + 0.04);
        subOsc.stop(ctx.currentTime + 0.04);
        lfo.stop(ctx.currentTime + 0.04);
        if (noiseNode) noiseNode.stop(ctx.currentTime + 0.04);
        if (padOsc) padOsc.stop(ctx.currentTime + 0.04);
      } catch (_err) {
        // already stopped
      }
      onStateChange(null);
    };

    return true;
  }

  global.KinoVoiceEngine = {
    VOICE_PROFILES,
    VOICES_LIST: Object.values(VOICE_PROFILES),
    playVoicePreview,
    stopPreview,
    getActiveVoiceId: () => activeVoiceId,
  };
})(window);
