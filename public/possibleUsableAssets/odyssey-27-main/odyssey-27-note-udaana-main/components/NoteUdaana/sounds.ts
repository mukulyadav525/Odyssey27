// Synthesized sound effects (Web Audio API). No audio files needed.
// Only runs in the browser, on a user click.

type Engine = { ctx: AudioContext; out: GainNode; noise: AudioBuffer };

let engine: Engine | null = null;

export function getEngine(): Engine | null {
  if (typeof window === 'undefined') return null;
  if (!engine) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    comp.attack.value = 0.002;
    comp.release.value = 0.12;

    const out = ctx.createGain();
    out.gain.value = 0.7;
    out.connect(comp);
    comp.connect(ctx.destination);

    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    engine = { ctx, out, noise };
  }
  if (engine.ctx.state === 'suspended') void engine.ctx.resume();
  return engine;
}

function envelope(param: AudioParam, t: number, peak: number, attack: number, decay: number) {
  param.setValueAtTime(0.0001, t);
  param.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  param.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

function sine(e: Engine, t: number, f0: number, f1: number, peak: number, decay: number, attack = 0.002) {
  const o = e.ctx.createOscillator();
  const g = e.ctx.createGain();
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + decay * 0.5);
  envelope(g.gain, t, peak, attack, decay);
  o.connect(g);
  g.connect(e.out);
  o.start(t);
  o.stop(t + attack + decay + 0.05);
}

function hiss(
  e: Engine, t: number, type: BiquadFilterType,
  f0: number, f1: number, q: number, peak: number, attack: number, decay: number,
) {
  const s = e.ctx.createBufferSource();
  const f = e.ctx.createBiquadFilter();
  const g = e.ctx.createGain();
  s.buffer = e.noise;
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + attack + decay);
  envelope(g.gain, t, peak, attack, decay);
  s.connect(f);
  f.connect(g);
  g.connect(e.out);
  s.start(t, Math.random() * 0.4);
  s.stop(t + attack + decay + 0.05);
}

/** A thumb flicking one crisp note off the gaddi. */
export function flick(e: Engine, t: number, level = 1) {
  hiss(e, t, 'bandpass', 1800, 5200, 2.2, 0.32 * level, 0.004, 0.055);
  hiss(e, t, 'highpass', 6500, 6500, 0.7, 0.1 * level, 0.001, 0.015);
}

/** The paper band around the gaddi tearing open. */
export function snap(e: Engine, t: number) {
  hiss(e, t, 'highpass', 1500, 1500, 0.7, 0.45, 0.001, 0.05);
  for (let i = 0; i < 6; i++) {
    const at = t + 0.012 + i * 0.018 + Math.random() * 0.008;
    hiss(e, at, 'bandpass', 2600 + Math.random() * 1600, 2200, 1.5, 0.22, 0.002, 0.02);
  }
  sine(e, t, 160, 95, 0.18, 0.08);
}

/** A fresh gaddi landing. */
export function thud(e: Engine, t: number, level = 1) {
  sine(e, t, 160, 80, 0.5 * level, 0.16);
  hiss(e, t, 'lowpass', 500, 500, 0.7, 0.2 * level, 0.002, 0.05);
}

/** A low "dhum", like the baraat's dhol answering the throw. */
export function dhum(e: Engine, t: number) {
  sine(e, t, 120, 68, 0.55, 0.38);
  sine(e, t, 240, 150, 0.12, 0.12);
  hiss(e, t, 'lowpass', 700, 300, 0.7, 0.2, 0.002, 0.06);
}

/** Ghungroo: a handful of tiny bells shaken together. */
export function jingle(e: Engine, t: number, bells = 6, spread = 0.22, level = 1) {
  for (let i = 0; i < bells; i++) {
    const at = t + Math.random() * spread;
    const f = 3200 + Math.random() * 2200;
    sine(e, at, f, f, 0.07 * level, 0.12 + Math.random() * 0.12);
    sine(e, at, f * 2.7, f * 2.7, 0.025 * level, 0.06);
  }
  hiss(e, t, 'highpass', 7000, 7000, 0.7, 0.06 * level, 0.01, spread);
}

/** Paper notes fluttering down: each one a few soft flaps. */
export function flutter(e: Engine, t: number, notes = 1, spread = 0.4, volume = 1) {
  for (let i = 0; i < notes; i++) {
    const at = t + Math.random() * spread;
    const level = (1 - ((at - t) / spread) * 0.55) * volume;
    const flaps = 2 + ((Math.random() * 2) | 0);
    const f = 2400 + Math.random() * 2600;
    for (let j = 0; j < flaps; j++) {
      hiss(e, at + j * (0.03 + Math.random() * 0.02), 'bandpass', f, f * 0.75, 1.8, 0.09 * level, 0.003, 0.03);
    }
  }
}
