const STORAGE_KEY = 'rdl.sound';

const MORSE_TABLE = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  '0': '-----',
  '1': '.----',
  '2': '..---',
  '3': '...--',
  '4': '....-',
  '5': '.....',
  '6': '-....',
  '7': '--...',
  '8': '---..',
  '9': '----.'
};

let soundButton = null;
let wantOn = false;
let labelOn = 'Sound: on';
let labelOff = 'Sound: off';

let ctx = null;
let masterGain = null;

let staticSource = null;
let staticFilter = null;
let staticGain = null;
let pendingStaticLevel = 0;

let tickBuffer = null;
let lastTickMs = 0;

let suspendTimer = null;
let gestureHandler = null;
const activeMorseCleanups = new Set();

function nowMs() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

function readStoredState() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

function writeStoredState(on) {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    // Ignore storage errors
  }
}

function renderButton() {
  if (!soundButton) return;
  soundButton.textContent = wantOn ? labelOn : labelOff;
  soundButton.setAttribute('aria-pressed', wantOn ? 'true' : 'false');
}

function removeGestureListeners() {
  if (!gestureHandler || typeof document === 'undefined') return;
  document.removeEventListener('pointerdown', gestureHandler, true);
  document.removeEventListener('keydown', gestureHandler, true);
  gestureHandler = null;
}

function ensureContext() {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(1, ctx.currentTime);
    masterGain.connect(ctx.destination);
    window.__rdlAudio = ctx;
  } catch {
    ctx = null;
    masterGain = null;
  }
  return ctx;
}

function resumeAudio() {
  if (suspendTimer !== null) {
    clearTimeout(suspendTimer);
    suspendTimer = null;
  }

  const audioCtx = ensureContext();
  if (!audioCtx || !masterGain) return;

  try {
    if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
      const p = audioCtx.resume();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    }
    const t0 = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(t0);
    masterGain.gain.setTargetAtTime(1, t0, 0.02);
  } catch {
    // Ignore audio errors
  }

  if (pendingStaticLevel > 0) {
    setStatic(pendingStaticLevel);
  }
}

function suspendAudio() {
  for (const stopMorse of Array.from(activeMorseCleanups)) {
    stopMorse();
  }

  if (!ctx || !masterGain) return;

  try {
    const t0 = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(t0);
    masterGain.gain.setValueAtTime(masterGain.gain.value, t0);
    masterGain.gain.linearRampToValueAtTime(0, t0 + 0.04);
  } catch {
    // Ignore audio errors
  }

  if (suspendTimer !== null) {
    clearTimeout(suspendTimer);
  }

  suspendTimer = setTimeout(() => {
    suspendTimer = null;
    if (wantOn || !ctx) return;
    try {
      if (typeof ctx.suspend === 'function' && ctx.state === 'running') {
        const p = ctx.suspend();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      }
    } catch {
      // Ignore audio errors
    }
  }, 55);
}

function attachGestureUnlock() {
  removeGestureListeners();
  if (typeof document === 'undefined') return;

  gestureHandler = (event) => {
    if (soundButton && event.target && soundButton.contains(event.target)) {
      return;
    }
    removeGestureListeners();
    if (wantOn) {
      resumeAudio();
    }
  };

  document.addEventListener('pointerdown', gestureHandler, true);
  document.addEventListener('keydown', gestureHandler, true);
}

function handleButtonClick() {
  wantOn = !wantOn;
  writeStoredState(wantOn);
  renderButton();
  removeGestureListeners();

  if (wantOn) {
    resumeAudio();
  } else {
    suspendAudio();
  }
}

export function initSound(button, labels) {
  if (labels && typeof labels === 'object') {
    if (typeof labels.on === 'string') labelOn = labels.on;
    if (typeof labels.off === 'string') labelOff = labels.off;
  }

  if (soundButton) {
    soundButton.removeEventListener('click', handleButtonClick);
  }
  removeGestureListeners();

  soundButton = button || null;
  wantOn = readStoredState();
  renderButton();

  if (soundButton) {
    soundButton.addEventListener('click', handleButtonClick);
  }

  if (wantOn && !ctx) {
    attachGestureUnlock();
  }
}

export function setLabels(on, off) {
  if (typeof on === 'string') labelOn = on;
  if (typeof off === 'string') labelOff = off;
  renderButton();
}

export function isOn() {
  return Boolean(wantOn && ctx);
}

function ensureStaticGraph() {
  if (staticGain || !ctx || !masterGain) return;
  try {
    const sampleRate = ctx.sampleRate || 44100;
    const length = Math.max(1, Math.round(sampleRate * 2));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    source.start();

    staticSource = source;
    staticFilter = filter;
    staticGain = gain;
  } catch {
    staticSource = null;
    staticFilter = null;
    staticGain = null;
  }
}

export function setStatic(level) {
  const numeric = Number(level);
  const clamped = Number.isFinite(numeric) ? Math.min(1, Math.max(0, numeric)) : 0;
  pendingStaticLevel = clamped;

  if (!isOn()) return;

  if (!staticGain && clamped > 0) {
    ensureStaticGraph();
  }
  if (!staticGain || !ctx) return;

  try {
    staticGain.gain.setTargetAtTime(0.12 * clamped, ctx.currentTime, 0.04);
  } catch {
    // Ignore audio errors
  }
}

export function lockTone() {
  if (!isOn() || !ctx || !masterGain) return;

  try {
    const t0 = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(220, t0);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(330, t0);

    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(0.04, t0 + 0.3);
    gain.gain.setValueAtTime(0.04, t0 + 0.7);
    gain.gain.linearRampToValueAtTime(0, t0 + 1.1);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(masterGain);

    osc1.start(t0);
    osc2.start(t0);
    osc1.stop(t0 + 1.12);
    osc2.stop(t0 + 1.12);

    osc1.onended = () => {
      try {
        osc1.disconnect();
        osc2.disconnect();
        gain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    };
  } catch {
    // Ignore audio errors
  }
}

function getTickBuffer() {
  if (tickBuffer || !ctx) return tickBuffer;
  try {
    const sampleRate = ctx.sampleRate || 44100;
    const length = Math.max(1, Math.round(sampleRate * 0.008));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const env = 1 - i / length;
      data[i] = (Math.random() * 2 - 1) * env;
    }
    tickBuffer = buffer;
  } catch {
    tickBuffer = null;
  }
  return tickBuffer;
}

export function tick() {
  if (!isOn() || !ctx || !masterGain) return;

  const current = nowMs();
  if (current - lastTickMs < 30) return;
  lastTickMs = current;

  const buffer = getTickBuffer();
  if (!buffer) return;

  try {
    const t0 = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.05, t0);
    gain.gain.linearRampToValueAtTime(0, t0 + 0.008);

    src.connect(gain);
    gain.connect(masterGain);

    src.start(t0);
    src.stop(t0 + 0.009);

    src.onended = () => {
      try {
        src.disconnect();
        gain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    };
  } catch {
    // Ignore audio errors
  }
}

export function morse(text) {
  if (!isOn() || !ctx || !masterGain) {
    return Promise.resolve();
  }

  const input = String(text || '').toUpperCase().trim();
  if (!input) {
    return Promise.resolve();
  }

  const DOT = 0.08;
  const DASH = 0.24;
  const INTRA_GAP = 0.08;
  const LETTER_GAP = 0.24;
  const WORD_GAP = 0.56;
  const RAMP = 0.004;

  const words = input.split(/\s+/);
  const segments = [];
  let cursor = 0;

  for (let w = 0; w < words.length; w++) {
    const letters = [];
    for (const ch of words[w]) {
      const code = MORSE_TABLE[ch];
      if (code) letters.push(code);
    }
    if (letters.length === 0) continue;

    if (segments.length > 0) {
      cursor += WORD_GAP;
    }

    for (let l = 0; l < letters.length; l++) {
      if (l > 0) {
        cursor += LETTER_GAP;
      }
      const code = letters[l];
      for (let s = 0; s < code.length; s++) {
        if (s > 0) {
          cursor += INTRA_GAP;
        }
        const dur = code[s] === '-' ? DASH : DOT;
        segments.push({ start: cursor, end: cursor + dur });
        cursor += dur;
      }
    }
  }

  if (segments.length === 0) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    let finished = false;
    let osc = null;
    let gain = null;
    let fallbackTimer = null;

    const cleanup = () => {
      if (finished) return;
      finished = true;
      activeMorseCleanups.delete(abort);
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      try {
        if (osc) osc.disconnect();
        if (gain) gain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      resolve();
    };

    const abort = () => {
      try {
        if (osc) osc.stop();
      } catch {
        // Ignore stop errors
      }
      cleanup();
    };

    try {
      const t0 = ctx.currentTime + 0.01;
      osc = ctx.createOscillator();
      gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, t0);
      gain.gain.setValueAtTime(0, t0);

      for (const seg of segments) {
        const s = t0 + seg.start;
        const e = t0 + seg.end;
        gain.gain.setValueAtTime(0, s);
        gain.gain.linearRampToValueAtTime(0.06, s + RAMP);
        gain.gain.setValueAtTime(0.06, Math.max(s + RAMP, e - RAMP));
        gain.gain.linearRampToValueAtTime(0, e);
      }

      osc.connect(gain);
      gain.connect(masterGain);

      activeMorseCleanups.add(abort);
      osc.onended = cleanup;

      const totalDuration = cursor + 0.02;
      osc.start(t0);
      osc.stop(t0 + totalDuration);

      fallbackTimer = setTimeout(cleanup, Math.ceil((totalDuration + 0.15) * 1000));
    } catch {
      cleanup();
    }
  });
}
