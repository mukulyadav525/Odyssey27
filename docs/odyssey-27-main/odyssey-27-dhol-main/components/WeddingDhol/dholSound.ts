// Synthesized dhol sound (Web Audio API). No audio files needed.
// Only runs in the browser, on a user click, so it is safe to import from a server component tree.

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
    comp.threshold.value = -12;
    comp.knee.value = 8;
    comp.ratio.value = 4;
    comp.attack.value = 0.002;
    comp.release.value = 0.12;

    const out = ctx.createGain();
    out.gain.value = 0.8;

    // a little room so it doesn't sound dry
    const verb = ctx.createConvolver();
    verb.buffer = impulse(ctx, 0.8, 3);
    const wet = ctx.createGain();
    wet.gain.value = 0.16;

    out.connect(comp);
    out.connect(verb);
    verb.connect(wet);
    wet.connect(comp);
    comp.connect(ctx.destination);

    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    engine = { ctx, out, noise };
  }
  if (engine.ctx.state === 'suspended') void engine.ctx.resume();
  return engine;
}

function impulse(ctx: AudioContext, seconds: number, decay: number) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

function envelope(param: AudioParam, t: number, peak: number, attack: number, decay: number) {
  param.setValueAtTime(0.0001, t);
  param.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  param.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

function tone(
  e: Engine, t: number, type: OscillatorType,
  f0: number, f1: number, glide: number, peak: number, decay: number,
) {
  const o = e.ctx.createOscillator();
  const g = e.ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + glide);
  envelope(g.gain, t, peak, 0.003, decay);
  o.connect(g);
  g.connect(e.out);
  o.start(t);
  o.stop(t + decay + 0.05);
}

function hiss(
  e: Engine, t: number, filter: BiquadFilterType,
  freq: number, q: number, peak: number, decay: number,
) {
  const s = e.ctx.createBufferSource();
  const f = e.ctx.createBiquadFilter();
  const g = e.ctx.createGain();
  s.buffer = e.noise;
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = q;
  envelope(g.gain, t, peak, 0.001, decay);
  s.connect(f);
  f.connect(g);
  g.connect(e.out);
  s.start(t, Math.random() * 0.5);
  s.stop(t + decay + 0.05);
}

/** Dagga (bass) side: a deep, slightly bending "dhum". */
export function bass(e: Engine, t: number, v: number) {
  const p = 1 + (Math.random() - 0.5) * 0.06;
  tone(e, t, 'sine', 128 * p, 76 * p, 0.22, 0.95 * v, 0.6);
  tone(e, t, 'sine', 206 * p, 148 * p, 0.14, 0.3 * v, 0.22);
  tone(e, t, 'triangle', 340 * p, 250 * p, 0.05, 0.12 * v, 0.07);
  hiss(e, t, 'lowpass', 750, 0.8, 0.45 * v, 0.06);
}

/** Tilli (treble) side: a bright, cracking "tak". */
export function treble(e: Engine, t: number, v: number) {
  const p = 1 + (Math.random() - 0.5) * 0.05;
  tone(e, t, 'triangle', 650 * p, 570 * p, 0.08, 0.28 * v, 0.13);
  tone(e, t, 'sine', 1160 * p, 1080 * p, 0.06, 0.12 * v, 0.07);
  hiss(e, t, 'bandpass', 2900, 1.2, 0.6 * v, 0.05);
  hiss(e, t, 'highpass', 7000, 0.7, 0.25 * v, 0.015);
}
