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

/** Ghungroo: a handful of tiny bells shaken together. */
export function jingle(e: Engine, t: number, bells = 8, spread = 0.28, level = 1) {
  for (let i = 0; i < bells; i++) {
    const at = t + Math.random() * spread;
    const f = 3200 + Math.random() * 2200;
    sine(e, at, f, f, 0.07 * level, 0.12 + Math.random() * 0.12);
    sine(e, at, f * 2.7, f * 2.7, 0.025 * level, 0.06);
  }
  hiss(e, t, 'highpass', 7000, 7000, 0.7, 0.06 * level, 0.01, spread);
}

/** Quick swoosh as the shoes are snatched away. */
export function whoosh(e: Engine, t: number) {
  hiss(e, t, 'bandpass', 450, 2800, 1.4, 0.55, 0.12, 0.22);
}

/** Soft landing of a shoe. */
export function thud(e: Engine, t: number, level = 1) {
  sine(e, t, 170, 85, 0.45 * level, 0.14);
  hiss(e, t, 'lowpass', 500, 500, 0.7, 0.18 * level, 0.002, 0.04);
}

/** Paper "fwip" of the shagun envelope. */
export function rustle(e: Engine, t: number) {
  hiss(e, t, 'bandpass', 4200, 1800, 0.9, 0.3, 0.01, 0.12);
}

/** Two bright "ting"s, like coins on a brass thali. */
export function chime(e: Engine, t: number) {
  for (const [dt, f] of [[0, 1760], [0.13, 2349]] as const) {
    sine(e, t + dt, f, f, 0.22, 0.9);
    sine(e, t + dt, f * 2.76, f * 2.76, 0.06, 0.32);
    sine(e, t + dt, f * 5.4, f * 5.4, 0.025, 0.14);
  }
}
