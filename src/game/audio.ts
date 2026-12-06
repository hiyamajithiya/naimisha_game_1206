import { useEffect } from 'react';
import { store, useStore } from '../state/store';
import type { Locale } from '../state/types';

/**
 * All sound is made in the browser: effects and animal calls are synthesised with Web Audio (no audio files),
 * and lines are read aloud with on-device speech voices only. Nothing is sent to a network speech service.
 * Every failure is silent: the text on screen is always the source of truth.
 */
let ctx: AudioContext | undefined;
let out: GainNode;
let muted = false;

function ac() {
  if (muted) return;
  try {
    if (!ctx) {
      ctx = new AudioContext();
      out = ctx.createGain();
      out.gain.value = 0.55;
      out.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return; // no audio device or blocked: play nothing
  }
}

type Opts = { type?: OscillatorType; vol?: number; vib?: number; depth?: number; cut?: number };

/** One note: pitch glides through `freqs` over `dur` seconds, with a soft attack and decay. */
function tone(at: number, dur: number, freqs: number[], { type = 'sine', vol = 0.25, vib = 0, depth = 0, cut = 0 }: Opts = {}) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freqs[0], t);
  freqs.slice(1).forEach((f, i) => o.frequency.exponentialRampToValueAtTime(f, t + (dur * (i + 1)) / (freqs.length - 1)));
  if (vib) {
    const l = c.createOscillator(), lg = c.createGain();
    l.frequency.value = vib;
    lg.gain.value = depth;
    l.connect(lg).connect(o.frequency);
    l.start(t);
    l.stop(t + dur);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node: AudioNode = o;
  if (cut) {
    const f = c.createBiquadFilter();
    f.frequency.value = cut;
    node = o.connect(f);
  }
  node.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Filtered noise burst: breath, footsteps and the rumble in a roar. */
function noise(at: number, dur: number, cut: number, vol: number) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + at, n = Math.ceil(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = buf;
  f.frequency.value = cut;
  g.gain.value = vol;
  s.connect(f).connect(g).connect(out);
  s.start(t);
}

const notes = (fs: number[], gap: number, dur: number, o?: Opts) => fs.forEach((f, i) => tone(i * gap, dur, [f], o));
const whinny = (vol: number) => tone(0, 0.75, [900, 1500, 1100, 600], { type: 'sawtooth', vol, vib: 13, depth: 110, cut: 1800 });

/** Animal calls. Each returns nothing; `VOICE_MS` says how long to wait before speech starts. */
const VOICES: Record<string, () => void> = {
  rabbit: () => [0, 0.14, 0.3].forEach((at) => tone(at, 0.09, [950, 1650], { vol: 0.2 })),
  deer: () => tone(0, 0.5, [520, 660, 560], { type: 'triangle', vol: 0.28, vib: 24, depth: 34 }),
  monkey: () => [420, 470, 620, 700, 660].forEach((f, i) => tone(i * 0.13, 0.1, [f, f * 1.5], { type: 'triangle', vol: 0.26 })),
  lion: () => {
    tone(0, 1.3, [150, 120, 72], { type: 'sawtooth', vol: 0.5, vib: 28, depth: 22, cut: 520 });
    tone(0, 1.3, [76, 62, 40], { type: 'square', vol: 0.3, cut: 300 });
    noise(0, 1.3, 700, 0.35);
  },
  elephant: () => tone(0, 0.8, [380, 760, 700, 520], { type: 'sawtooth', vol: 0.3, vib: 30, depth: 40, cut: 2400 }),
  pony: () => whinny(0.26),
  unicorn: () => {
    whinny(0.16);
    notes([1320, 1760, 2090, 2640], 0.09, 0.3, { vol: 0.12 });
  },
  jugnu: () => notes([1320, 1760, 2090], 0.08, 0.22, { vol: 0.16 }),
};
const VOICE_MS = 850;

const SFX = {
  step: () => noise(0, 0.06, 500, 0.05),
  pop: () => tone(0, 0.07, [520, 760], { vol: 0.12 }),
  hop: () => tone(0, 0.12, [300, 520], { type: 'triangle', vol: 0.2 }),
  light: () => tone(0, 0.5, [600, 2400], { vol: 0.14, vib: 18, depth: 60 }),
  lamp: () => notes([880, 1320], 0.14, 0.7, { vol: 0.2 }),
  good: () => notes([523, 659, 784, 1047], 0.1, 0.35, { type: 'triangle', vol: 0.22 }),
  bad: () => notes([300, 220], 0.16, 0.22, { type: 'triangle', vol: 0.2 }),
  portal: () => tone(0, 0.8, [180, 900], { type: 'triangle', vol: 0.18, vib: 9, depth: 40 }),
  win: () => notes([523, 659, 784, 1047, 784, 1047, 1319], 0.13, 0.45, { type: 'triangle', vol: 0.24 }),
  cricket: () => [0, 0.07, 0.14].forEach((at) => tone(at, 0.04, [4300], { vol: 0.025 })),
  tweet: () => [0, 0.13, 0.26].forEach((at) => tone(at, 0.09, [2600, 3700], { vol: 0.05 })),
  warble: () => tone(0, 0.55, [3100, 2700, 3300], { vol: 0.045, vib: 26, depth: 420 }),
  // rising two-note call, repeated higher each time, like a koel
  koel: () => [0, 0.45, 0.9].forEach((at, i) => tone(at, 0.32, [820 + i * 90, 1250 + i * 130], { vol: 0.06 })),
  frog: () => [0, 0.2].forEach((at) => tone(at, 0.12, [190, 150], { type: 'square', vol: 0.035, vib: 45, depth: 30, cut: 700 })),
  owl: () => [0, 0.34].forEach((at) => tone(at, 0.28, [430, 380], { vol: 0.06 })),
};

export const sfx = (name: keyof typeof SFX) => SFX[name]();
export const voice = (who: string) => VOICES[who]?.();

// ---- Speech: on-device voices only ----
/** Per character: [voice slot, pitch, rate]. Each slot picks a different installed voice when the device has several. */
const CAST: Record<string, [number, number, number]> = {
  rabbit: [1, 1.7, 1.1], deer: [2, 1.2, 0.82], monkey: [3, 1.5, 1.35], jugnu: [4, 2, 1.15], unicorn: [5, 1.6, 0.95], pony: [6, 1, 1.05], elephant: [7, 0.3, 0.8],
};
let speechTimer = 0;
// Chrome fills its voice list lazily: ask once at load so the first line can be spoken.
try {
  speechSynthesis.getVoices();
} catch {
  /* no speech support */
}

export function hush() {
  clearTimeout(speechTimer);
  try {
    speechSynthesis.cancel();
  } catch {
    /* no speech support */
  }
}

/** Reads `text` aloud if this device has a local voice for the language. Hindi and Gujarati voices are often not installed; then it stays silent. */
export function speak(text: string, locale: Locale, who = '', delay = 80) {
  hush();
  if (muted || !('speechSynthesis' in window)) return;
  speechTimer = window.setTimeout(() => {
    // localService only: remote voices would send the text (which can hold the player's name) to a network speech service.
    const v = speechSynthesis.getVoices().filter((x) => x.localService && x.lang.toLowerCase().startsWith(locale));
    if (!v.length) return;
    const u = new SpeechSynthesisUtterance(text);
    v.sort((a, b) => Number(b.lang.endsWith('IN')) - Number(a.lang.endsWith('IN')) || a.name.localeCompare(b.name));
    const [slot, pitch, rate] = CAST[who] ?? [0, 1, 0.95];
    u.voice = v[slot % v.length];
    u.lang = u.voice.lang;
    u.pitch = pitch;
    u.rate = rate;
    speechSynthesis.speak(u);
  }, delay);
}

/** A speaker starts talking: animal call first (on the first line), then the line is read aloud. */
export function talk(who: string, text: string, locale: Locale, first: boolean) {
  if (first) voice(who);
  else sfx('pop');
  speak(text, locale, who, first ? VOICE_MS : 80);
}

/** Narration for React screens: reads `text` while it is shown. */
export function useNarration(text: string) {
  const locale = useStore((s) => s.locale);
  useEffect(() => {
    if (text) speak(text, locale);
    return hush;
  }, [text, locale]);
}

export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  if (m) hush();
  if (ctx) void (m ? ctx.suspend() : ctx.resume());
}

// ---- Game events to sound: one store listener, so scenes and screens need no audio calls for these ----
let prev = store.get();
store.subscribe(() => {
  const s = store.get(), p = prev;
  prev = s;
  if (s.loreFound.length > p.loreFound.length) sfx('lamp');
  if (s.toast && s.toast !== p.toast) {
    const k = s.toast.key;
    if (k === 'puzzle.correct') sfx('good');
    else if (k === 'puzzle.wrong' || k === 'puzzle.needLight') sfx('bad');
    else if (k === 'puzzle.lightRevealed' || k === 'ui.nothingHere') sfx('light');
    else if (!k.startsWith('lore.')) sfx('pop');
  }
  if (s.puzzle.open && s.puzzle.selectedStone !== p.puzzle.selectedStone) sfx('hop');
  if (s.screen !== p.screen) {
    if (s.screen === 'forest' || s.screen === 'hub') sfx('portal');
    if (s.screen === 'complete') sfx('win');
  }
});

// ---- Jungle ambience: a bed of wind in the leaves, falling water that grows louder near the pond, and wildlife calls ----
let wind: GainNode | undefined, water: GainNode | undefined;
let waterLevel = 0;

/** 0..1: how close the player is to the water. The forest scene sets it every frame. */
export const setWater = (v: number) => (waterLevel = Math.max(0, Math.min(1, v)));

function bed(c: AudioContext) {
  // two seconds of noise, looped; each layer filters it differently
  const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const layer = (type: BiquadFilterType, freq: number, q: number) => {
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf;
    s.loop = true;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.value = 0;
    s.connect(f).connect(g).connect(out);
    s.start();
    return g;
  };
  wind = layer('lowpass', 420, 0.5);
  water = layer('bandpass', 1500, 0.4);
}

// Only once audio has been unlocked by a tap. Levels ease toward their targets, so nothing clicks or jumps.
setInterval(() => {
  if (!ctx) return;
  const sc = store.get().screen, on = !document.hidden && (sc === 'forest' || sc === 'hub');
  try {
    if (!wind) bed(ctx);
    const now = ctx.currentTime;
    wind!.gain.setTargetAtTime(on ? 0.05 + Math.random() * 0.05 : 0, now, 1.2); // gusts
    water!.gain.setTargetAtTime(on && sc === 'forest' ? 0.012 + waterLevel * 0.13 : 0, now, 0.4);
  } catch {
    return;
  }
  if (sc !== 'forest') waterLevel = 0;
  if (!on) return;
  const r = Math.random();
  if (waterLevel > 0.5 && r < 0.25) sfx('frog');
  else if (r < 0.14) sfx('tweet');
  else if (r < 0.24) sfx('warble');
  else if (r < 0.3) sfx('koel');
  else if (r < 0.36) sfx('owl');
  else if (r < 0.75) sfx('cricket');
}, 1500);
