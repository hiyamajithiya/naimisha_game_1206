/**
 * "Forest light" ambience, synthesised live with the Web Audio API.
 * No audio files: wind, leaf rustle, crickets, a warm drone, firefly
 * twinkles and forest animals (koel, songbirds, owl, frogs, peacock),
 * plus an intro cue that follows the logo animation.
 * Must be started from a user gesture (browsers block autoplay).
 */

// D major pentatonic: warm, never dissonant.
const TWINKLE = [1174.66, 1318.51, 1479.98, 1760.0, 1975.53, 2349.32];
const ARRIVAL = [587.33, 739.99, 880.0, 1174.66];
const LETTERS = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.51, 1479.98];

/** Overall loudness at volume = 1. */
const MASTER_LEVEL = 1.15;

type Ctx = AudioContext;
const rand = (min: number, max: number) => min + Math.random() * (max - min);

export class ForestSound {
  private ctx: Ctx | null = null;
  private master: GainNode | null = null;
  private sparkle: GainNode | null = null;
  private animalBus: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timers = new Set<number>();
  private sources: AudioScheduledSourceNode[] = [];
  private volume = 0.8;
  private animals = true;

  get running() {
    return this.ctx !== null;
  }

  async start(): Promise<void> {
    if (this.ctx) return;
    const AC: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) throw new Error("Web Audio is not available");

    const ctx = new AC();
    this.ctx = ctx;
    await ctx.resume();

    // master → compressor (keeps peaks safe) → make-up gain → speakers
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    const makeup = ctx.createGain();
    makeup.gain.value = 1.5;
    comp.connect(makeup).connect(ctx.destination);
    const master = ctx.createGain();
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(this.volume * MASTER_LEVEL, ctx.currentTime + 2);
    master.connect(comp);
    this.master = master;

    // sparkle bus with a soft echo for twinkles and chimes
    const sparkle = ctx.createGain();
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.33;
    const fb = ctx.createGain();
    fb.gain.value = 0.32;
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 5200;
    sparkle.connect(master);
    sparkle.connect(delay);
    delay.connect(tone);
    tone.connect(fb);
    fb.connect(delay);
    tone.connect(master);
    this.sparkle = sparkle;

    // animal bus with a little "forest space" echo
    const animalBus = ctx.createGain();
    animalBus.gain.value = this.animals ? 1 : 0;
    const aDelay = ctx.createDelay(1);
    aDelay.delayTime.value = 0.21;
    const aFb = ctx.createGain();
    aFb.gain.value = 0.22;
    const aTone = ctx.createBiquadFilter();
    aTone.type = "lowpass";
    aTone.frequency.value = 3800;
    animalBus.connect(master);
    animalBus.connect(aDelay);
    aDelay.connect(aTone).connect(aFb).connect(aDelay);
    aTone.connect(master);
    this.animalBus = animalBus;

    this.noise = this.makeNoise(ctx);
    this.wind(ctx, master);
    this.rustle(ctx, master);
    this.drone(ctx, master);
    this.loop(() => this.crickets(), 900, 1700);
    this.loop(() => this.twinkle(), 1400, 3800);

    // animals, each on its own relaxed schedule
    this.loop(() => this.songbirds(), 4000, 9000, 1200);
    this.loop(() => this.koel(), 11000, 19000, 3000);
    this.loop(() => this.frogs(), 7000, 14000, 5000);
    this.loop(() => this.owl(), 14000, 24000, 8000);
    this.loop(() => this.peacock(), 26000, 45000, 15000);

    this.ping(TWINKLE[3], ctx.currentTime + 0.2, 0.1); // little "hello" sparkle
  }

  /** 0 … 1 */
  setVolume(v: number): void {
    this.volume = Math.min(1, Math.max(0, v));
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    this.master.gain.cancelScheduledValues(ctx.currentTime);
    this.master.gain.setTargetAtTime(this.volume * MASTER_LEVEL, ctx.currentTime, 0.08);
  }

  setAnimals(on: boolean): void {
    this.animals = on;
    const ctx = this.ctx;
    if (!ctx || !this.animalBus) return;
    this.animalBus.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.15);
  }

  stop(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers.clear();
    if (this.master) {
      this.master.gain.cancelScheduledValues(ctx.currentTime);
      this.master.gain.setValueAtTime(this.master.gain.value, ctx.currentTime);
      this.master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
    }
    const sources = this.sources;
    this.ctx = null;
    this.master = null;
    this.sparkle = null;
    this.animalBus = null;
    this.sources = [];
    window.setTimeout(() => {
      sources.forEach((s) => {
        try {
          s.stop();
        } catch {
          /* already stopped */
        }
      });
      void ctx.close().catch(() => undefined);
    }, 700);
  }

  /** Sound cues timed to the logo animation (flight whoosh, arrival chime, letter plinks). */
  playIntro(): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.noise) return;
    const t0 = ctx.currentTime;

    // soft swell as the arch draws
    this.ping(293.66, t0 + 0.05, 0.12, 2.2);

    // whoosh that travels left → right with Jugnu's flight (1.6s → 3.8s)
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(350, t0 + 1.6);
    bp.frequency.exponentialRampToValueAtTime(2600, t0 + 2.8);
    bp.frequency.exponentialRampToValueAtTime(1100, t0 + 3.8);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0 + 1.6);
    g.gain.linearRampToValueAtTime(0.3, t0 + 2.2);
    g.gain.linearRampToValueAtTime(0.2, t0 + 3.2);
    g.gain.linearRampToValueAtTime(0, t0 + 3.9);
    const pan = ctx.createStereoPanner();
    pan.pan.setValueAtTime(-0.9, t0 + 1.6);
    pan.pan.linearRampToValueAtTime(0.7, t0 + 3.0);
    pan.pan.linearRampToValueAtTime(0, t0 + 3.8);
    src.connect(bp).connect(g).connect(pan).connect(this.master);
    src.start(t0 + 1.6);
    src.stop(t0 + 4);

    // arrival: rising sparkle arpeggio + low bell
    ARRIVAL.forEach((f, i) => this.ping(f, t0 + 3.55 + i * 0.07, 0.16, 1.6));
    this.ping(146.83, t0 + 3.55, 0.2, 3);

    // a tiny plink for each letter of the wordmark
    LETTERS.forEach((f, i) => this.ping(f * 2, t0 + 3.75 + i * 0.08, 0.06, 0.5));

    // a happy bird answers once the name appears
    window.setTimeout(() => this.songbirds(0.3), 4600);
  }

  /* ---------------- ambience building blocks ---------------- */

  private makeNoise(ctx: Ctx): AudioBuffer {
    // brown-ish noise: softer and more "outdoors" than white noise
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.2;
    }
    return buf;
  }

  private lfo(ctx: Ctx, rate: number, depth: number, target: AudioParam) {
    const osc = ctx.createOscillator();
    osc.frequency.value = rate;
    const g = ctx.createGain();
    g.gain.value = depth;
    osc.connect(g).connect(target);
    osc.start();
    this.sources.push(osc);
  }

  private wind(ctx: Ctx, out: AudioNode) {
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 420;
    bp.Q.value = 0.6;
    const g = ctx.createGain();
    g.gain.value = 0.32;
    src.connect(bp).connect(g).connect(out);
    this.lfo(ctx, 0.06, 220, bp.frequency); // slow gusts
    this.lfo(ctx, 0.11, 0.14, g.gain);
    src.start();
    this.sources.push(src);
  }

  private rustle(ctx: Ctx, out: AudioNode) {
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    src.playbackRate.value = 1.7;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2400;
    const g = ctx.createGain();
    g.gain.value = 0.05;
    const pan = ctx.createStereoPanner();
    src.connect(hp).connect(g).connect(pan).connect(out);
    this.lfo(ctx, 0.23, 0.04, g.gain);
    this.lfo(ctx, 0.05, 0.6, pan.pan);
    src.start();
    this.sources.push(src);
  }

  private drone(ctx: Ctx, out: AudioNode) {
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    lp.connect(out);
    [146.83, 220.0, 293.66].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? "triangle" : "sine";
      osc.frequency.value = f;
      osc.detune.value = (i - 1) * 4;
      const g = ctx.createGain();
      g.gain.value = 0.05;
      osc.connect(g).connect(lp);
      this.lfo(ctx, 0.08 + i * 0.03, 0.025, g.gain); // breathing warmth
      osc.start();
      this.sources.push(osc);
    });
  }

  private crickets() {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t = ctx.currentTime + 0.02;
    const osc = ctx.createOscillator();
    osc.frequency.value = rand(4300, 4800);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    const pulses = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < pulses; i++) {
      const s = t + i * 0.075;
      g.gain.linearRampToValueAtTime(0.022, s + 0.012);
      g.gain.linearRampToValueAtTime(0, s + 0.045);
    }
    const pan = ctx.createStereoPanner();
    pan.pan.value = rand(-0.8, 0.8);
    osc.connect(g).connect(pan).connect(this.master);
    osc.start(t);
    osc.stop(t + pulses * 0.075 + 0.1);
  }

  private twinkle() {
    const ctx = this.ctx;
    if (!ctx) return;
    const f = TWINKLE[Math.floor(Math.random() * TWINKLE.length)];
    this.ping(f, ctx.currentTime + 0.02, rand(0.07, 0.11), 1.2, rand(-0.7, 0.7));
  }

  /** Bell-like ping: sine + soft octave partial with an exponential tail. */
  private ping(freq: number, when: number, gain: number, decay = 1.2, panValue = 0) {
    const ctx = this.ctx;
    const bus = this.sparkle;
    if (!ctx || !bus) return;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(gain, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + decay);
    const pan = ctx.createStereoPanner();
    pan.pan.value = panValue;
    g.connect(pan).connect(bus);
    [1, 2.01].forEach((mult, i) => {
      const osc = ctx.createOscillator();
      osc.frequency.value = freq * mult;
      const pg = ctx.createGain();
      pg.gain.value = i === 0 ? 1 : 0.25;
      osc.connect(pg).connect(g);
      osc.start(when);
      osc.stop(when + decay + 0.05);
    });
  }

  /* ---------------- forest animals (all synthesised) ---------------- */

  /** Output chain for one animal call: gain envelope → pan → animal bus. */
  private voice(panValue: number): { ctx: Ctx; g: GainNode; t: number } | null {
    const ctx = this.ctx;
    if (!ctx || !this.animalBus || !this.animals) return null;
    const g = ctx.createGain();
    g.gain.value = 0;
    const pan = ctx.createStereoPanner();
    pan.pan.value = panValue;
    g.connect(pan).connect(this.animalBus);
    return { ctx, g, t: ctx.currentTime + 0.05 };
  }

  /** Small songbirds: quick bright chirps that sweep up or down. */
  private songbirds(panValue = rand(-0.9, 0.9)) {
    const v = this.voice(panValue);
    if (!v) return;
    const { ctx, g } = v;
    let t = v.t;
    const base = rand(2600, 3600);
    const notes = 3 + Math.floor(Math.random() * 6);
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.connect(g);
    for (let i = 0; i < notes; i++) {
      const up = Math.random() > 0.4;
      const f0 = base * rand(0.85, 1.15);
      const dur = rand(0.05, 0.11);
      osc.frequency.setValueAtTime(up ? f0 * 0.7 : f0 * 1.3, t);
      osc.frequency.exponentialRampToValueAtTime(up ? f0 * 1.25 : f0 * 0.8, t + dur);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.01);
      g.gain.linearRampToValueAtTime(0, t + dur);
      t += dur + rand(0.03, 0.12);
    }
    osc.start(v.t);
    osc.stop(t + 0.05);
  }

  /** Asian koel ("ku-oo"): a call repeated, climbing in pitch each time. */
  private koel() {
    const v = this.voice(rand(-0.6, 0.6));
    if (!v) return;
    const { ctx, g } = v;
    let t = v.t;
    const reps = 3 + Math.floor(Math.random() * 3);
    let f = rand(620, 700);
    const osc = ctx.createOscillator();
    osc.type = "sine";
    const vib = ctx.createOscillator();
    vib.frequency.value = 6;
    const vibG = ctx.createGain();
    vibG.gain.value = 8;
    vib.connect(vibG).connect(osc.frequency);
    osc.connect(g);
    for (let i = 0; i < reps; i++) {
      // "ku"
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.15, t + 0.12);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.03);
      g.gain.linearRampToValueAtTime(0.02, t + 0.13);
      // "OO" — higher and longer
      const t2 = t + 0.17;
      osc.frequency.setValueAtTime(f * 1.4, t2);
      osc.frequency.linearRampToValueAtTime(f * 1.5, t2 + 0.15);
      osc.frequency.linearRampToValueAtTime(f * 1.42, t2 + 0.38);
      g.gain.linearRampToValueAtTime(0.2, t2 + 0.04);
      g.gain.linearRampToValueAtTime(0.14, t2 + 0.3);
      g.gain.linearRampToValueAtTime(0, t2 + 0.42);
      t = t2 + 0.42 + rand(0.35, 0.5);
      f *= 1.07; // koels get more excited with each call
    }
    osc.start(v.t);
    vib.start(v.t);
    osc.stop(t);
    vib.stop(t);
  }

  /** Owl: soft, breathy "hoo … hoo-hoo". */
  private owl() {
    const v = this.voice(rand(-0.5, 0.5));
    if (!v || !this.noise) return;
    const { ctx, g } = v;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 700;
    osc.connect(lp).connect(g);
    // breath
    const breath = ctx.createBufferSource();
    breath.buffer = this.noise;
    breath.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 420;
    bp.Q.value = 3;
    const bg = ctx.createGain();
    bg.gain.value = 0.25;
    breath.connect(bp).connect(bg).connect(g);

    const base = rand(360, 400);
    const hoots: [number, number][] = [
      [0, 0.45],
      [0.75, 0.22],
      [1.05, 0.55],
    ];
    hoots.forEach(([off, dur]) => {
      const s = v.t + off;
      osc.frequency.setValueAtTime(base * 1.06, s);
      osc.frequency.exponentialRampToValueAtTime(base * 0.94, s + dur);
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.26, s + dur * 0.35);
      g.gain.linearRampToValueAtTime(0, s + dur);
    });
    const end = v.t + 1.7;
    osc.start(v.t);
    breath.start(v.t);
    osc.stop(end);
    breath.stop(end);
  }

  /** Frogs by the pond: a few buzzy "rib-bit" croaks. */
  private frogs() {
    const frogsCount = 1 + Math.floor(Math.random() * 3);
    for (let n = 0; n < frogsCount; n++) {
      const v = this.voice(rand(-0.8, 0.8));
      if (!v) return;
      const { ctx, g } = v;
      const start = v.t + n * rand(0.4, 0.8);
      const pitch = rand(95, 150);
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = pitch;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = rand(650, 950);
      bp.Q.value = 4;
      // fast amplitude flutter makes it croaky
      const am = ctx.createGain();
      am.gain.value = 0.5;
      const flutter = ctx.createOscillator();
      flutter.frequency.value = rand(28, 40);
      const flutterG = ctx.createGain();
      flutterG.gain.value = 0.5;
      flutter.connect(flutterG).connect(am.gain);
      osc.connect(bp).connect(am).connect(g);
      // two syllables: "rib" + "bit"
      [[0, 0.09], [0.14, 0.12]].forEach(([off, dur]) => {
        const s = start + off;
        g.gain.setValueAtTime(0, s);
        g.gain.linearRampToValueAtTime(0.32, s + 0.015);
        g.gain.linearRampToValueAtTime(0, s + dur);
      });
      osc.frequency.setValueAtTime(pitch, start + 0.14);
      osc.frequency.linearRampToValueAtTime(pitch * 1.2, start + 0.26);
      osc.start(start);
      flutter.start(start);
      osc.stop(start + 0.35);
      flutter.stop(start + 0.35);
    }
  }

  /** Peacock (India's national bird): a gentle, far-away "may-AW", rarely. */
  private peacock() {
    const v = this.voice(rand(-0.9, 0.9));
    if (!v) return;
    const { ctx, g } = v;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    const f1 = ctx.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.value = 1100;
    f1.Q.value = 6;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2200; // far away = softer highs
    osc.connect(f1).connect(lp).connect(g);
    const calls = 1 + Math.floor(Math.random() * 2);
    let t = v.t;
    for (let i = 0; i < calls; i++) {
      osc.frequency.setValueAtTime(560, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.18);
      osc.frequency.exponentialRampToValueAtTime(720, t + 0.55);
      f1.frequency.setValueAtTime(900, t);
      f1.frequency.linearRampToValueAtTime(1400, t + 0.2);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.08);
      g.gain.linearRampToValueAtTime(0.16, t + 0.4);
      g.gain.linearRampToValueAtTime(0, t + 0.6);
      t += 0.95;
    }
    osc.start(v.t);
    osc.stop(t);
  }

  private loop(fn: () => void, minMs: number, maxMs: number, firstMs = minMs) {
    const tick = () => {
      if (!this.ctx) return;
      fn();
      const id = window.setTimeout(() => {
        this.timers.delete(id);
        tick();
      }, rand(minMs, maxMs));
      this.timers.add(id);
    };
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      tick();
    }, firstMs);
    this.timers.add(id);
  }

  /** Play one animal on demand (handy for testing or for game moments). */
  call(animal: "koel" | "songbirds" | "owl" | "frogs" | "peacock"): void {
    this[animal]();
  }
}
