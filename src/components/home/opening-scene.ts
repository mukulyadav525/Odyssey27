// The opening of Home, painted on one canvas: the mandap at the back, the marigold curtain in front of it, petals over both.
// Every picture is a function of time, so the same moment always looks the same.

/** Seconds from the moment the curtain starts to move until it is out of the way. */
export const LENGTH = 4;
/** When Home’s own title starts to arrive. */
export const MARK_AT = 3.15;

const PART = 1.5; // how long one string takes to reach its side
const WALK_FROM = 1.75; // when we start to walk through the mandap
const WALK_TO = 3.6; // when we are through. The mandap has faded by then, so it never covers the title
const SHAFT = 720; // the arch picture is only straight pillar from this row down

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const range = (value: number, from: number, to: number) => clamp((value - from) / (to - from));
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);

function dice(seed: number) {
  let state = seed;
  return () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
}

const SPRITE = 144;
type Sprite = HTMLCanvasElement;

function paint(draw: (g: CanvasRenderingContext2D) => void): Sprite {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = SPRITE;
  const g = sprite.getContext("2d")!;
  g.translate(SPRITE / 2, SPRITE / 2);
  draw(g);
  return sprite;
}

/** A marigold threaded through its middle and seen from the side: rows of frilled petals, each with a dark root and a lit edge. */
function marigold(seed: number, tones: string[]) {
  return paint((g) => {
    const random = dice(seed);
    g.fillStyle = tones[0];
    g.beginPath(); g.ellipse(0, 0, 58, 36, 0, 0, Math.PI * 2); g.fill();
    const rows = 5;
    for (let row = 0; row < rows; row++) {
      const part = row / (rows - 1), count = 19 - row * 3;
      const wide = 55 - part * 44, high = 33 - part * 27, lift = -part * 7;
      // Petals at the back of a row first, so the front ones overlap them.
      const petals = Array.from({ length: count }, (_, i) => (i / count) * Math.PI * 2 + random() * 0.3).sort((a, b) => Math.sin(a) - Math.sin(b));
      for (const angle of petals) {
        const x = Math.cos(angle) * wide, y = Math.sin(angle) * high + lift, size = 13 + random() * 4;
        const tone = Math.min(tones.length - 1, Math.max(1, Math.round(1 + part * 1.6 - Math.sin(angle) * 0.9 + random() * 0.9)));
        g.fillStyle = tones[tone - 1];
        g.beginPath(); g.ellipse(x, y + 2.5, size, size * 0.72, angle * 0.3, 0, Math.PI * 2); g.fill();
        g.fillStyle = tones[tone];
        g.beginPath(); g.ellipse(x, y - 1, size * 0.9, size * 0.55, angle * 0.3, 0, Math.PI * 2); g.fill();
      }
    }
  });
}

/** A rose hanging head down between two leaves. */
function rose() {
  return paint((g) => {
    for (const side of [-1, 1]) {
      g.fillStyle = side < 0 ? "#3d4a2a" : "#52602f";
      g.beginPath();
      g.moveTo(0, -30);
      g.quadraticCurveTo(side * 34, -52, side * 66, -24);
      g.quadraticCurveTo(side * 34, -14, 0, -30);
      g.fill();
    }
    const petal = (tone: string, x: number, y: number, w: number, h: number, turn: number) => {
      g.fillStyle = tone;
      g.beginPath();
      g.ellipse(x, y, w, h, turn, 0, Math.PI * 2);
      g.fill();
    };
    petal("#6d0b2a", 0, 4, 38, 42, 0);
    petal("#8c0f33", -17, 10, 25, 39, 0.3);
    petal("#a6133a", 17, 10, 25, 39, -0.3);
    petal("#c4214c", 0, 20, 25, 33, 0);
    petal("#8c0f33", 0, 34, 18, 13, 0);
    petal("#d9476b", -3, 31, 10, 6, 0.2);
  });
}

/** A jasmine bud, for the thin strings. */
function bud() {
  return paint((g) => {
    g.fillStyle = "#d9b99b";
    g.beginPath(); g.ellipse(0, 4, 25, 46, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff3dc";
    g.beginPath(); g.ellipse(-4, 0, 19, 42, 0, 0, Math.PI * 2); g.fill();
  });
}

function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
}

type Thread = { home: number; rest: number; late: number; kind: number; shift: number; size: number; back: boolean };

export async function createCurtain(canvas: HTMLCanvasElement) {
  const arch = await loadImage("/img/arch.webp");
  const g = canvas.getContext("2d")!;
  const orange = [1, 2, 3].map((n) => marigold(n * 97, ["#8f2d12", "#c2470f", "#e0620f", "#f07c1a", "#fb9a35"]));
  const yellow = [4, 5, 6].map((n) => marigold(n * 97, ["#a4560f", "#d5820f", "#eb9f1f", "#f6b833", "#fdd05c"]));
  const red = rose(), white = bud();

  let w = 1, h = 1, density = 1, blossom = 1, threads: Thread[] = [];

  const resize = () => {
    w = canvas.clientWidth || 1;
    h = canvas.clientHeight || 1;
    density = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);

    blossom = Math.max(46, Math.min(h * 0.088, w * 0.15));
    const random = dice(41);
    threads = [];
    // On a tall, narrow screen the pillars stand at the very edge, so the curtain is pulled right out of the picture.
    const aside = w < h * 0.84 ? 0.56 : 0.36;
    // Two layers. The back one hangs in the gaps of the front one.
    for (const back of [true, false]) {
      const half = Math.ceil(w / 2 / (blossom * 1.34));
      for (let i = 0; i < half; i++) {
        for (const side of [-1, 1]) {
          const out = (i + (back ? 1 : 0.5)) / half;
          threads.push({
            home: side * (out * 0.5 * w + (random() - 0.5) * blossom * 0.16),
            // Gathered like cloth: the order is kept, the spacing is not.
            rest: side * w * (aside + out * 0.17),
            late: out * 0.32 + random() * 0.08,
            kind: (i * 2 + (side > 0 ? 1 : 0) + (back ? 1 : 0)) % 5,
            shift: random() * 14,
            size: blossom * (back ? 0.74 : 0.95 + random() * 0.12),
            back,
          });
        }
      }
    }
  };

  const level = () => g.setTransform(density, 0, 0, density, 0, 0);

  const stamp = (sprite: Sprite, x: number, y: number, size: number, turn: number) => {
    const reach = size * 0.6;
    if (x < -reach || x > w + reach || y < -reach || y > h + reach) return;
    // Setting the whole transform each time is much cheaper than save and restore. The caller puts it back with `level`.
    const c = Math.cos(turn) * density, s = Math.sin(turn) * density;
    g.setTransform(c, s, -s, c, x * density, y * density);
    g.drawImage(sprite, -size / 2, -size / 2, size, size);
  };

  /** Which flower sits at this place on a string. */
  const flower = (kind: number, n: number): Sprite => {
    if (kind === 4) return n % 11 === 0 ? red : n % 11 > 7 ? orange[n % 3] : white;
    if (n % 13 === 0) return red;
    const warm = kind === 0 || kind === 2 ? true : kind === 1 ? false : Math.floor(n / 13) % 2 === 0;
    return (warm ? orange : yellow)[(n * 7 + kind) % 3];
  };

  /** Swags and hanging strings of the canopy, in parts of one arch picture. */
  const swag = (x: number, y: number, wide: number, high: number) => {
    const size = wide * 0.044;
    const line = (x1: number, y1: number, x2: number, y2: number, drop: number, set: Sprite[]) => {
      const count = Math.round((Math.hypot((x2 - x1) * wide, (Math.abs(y2 - y1) + drop) * high) * 1.04) / (size * 0.5));
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t + drop * 4 * t * (1 - t);
        const slope = Math.atan2((y2 - y1 + drop * 4 * (1 - 2 * t)) * high, (x2 - x1) * wide);
        stamp(set[i % 3], x + px * wide, y + py * high, size, slope + Math.PI / 2);
      }
    };
    line(0.175, 0.165, 0.5, 0.045, 0.045, yellow);
    line(0.5, 0.045, 0.825, 0.165, 0.045, yellow);
    line(0.1, 0.41, 0.5, 0.045, 0.085, orange);
    line(0.5, 0.045, 0.9, 0.41, 0.085, orange);
    for (const [px, py, count] of [[0.1, 0.41, 8], [0.9, 0.41, 8], [0.5, 0.045, 7], [0.3, 0.32, 4], [0.7, 0.32, 4]]) {
      for (let i = 0; i < count; i++) stamp(i === count - 1 ? red : i % 2 ? orange[i % 3] : yellow[i % 3], x + px * wide, y + py * high + i * size * 0.62, size, 0);
    }
  };

  const mandap = (time: number) => {
    const walk = range(time, WALK_FROM, WALK_TO) ** 2.1;
    // A slow lean in from the first moment, then the walk itself.
    const scale = (1 + 0.05 * range(time, 0, WALK_FROM)) * (1 + walk * 3.2);
    const reach = h * 1.12 * scale; // from the top of the arch to the ground
    const wide = Math.min(h * 1.12 * (arch.width / arch.height), w) * scale;
    const high = wide * (arch.height / arch.width);
    const left = w / 2 - wide / 2, top = h * 0.62 - reach * 0.555;
    g.globalAlpha = 1 - range(walk, 0.45, 0.8);
    // The picture has half a pillar on each edge, so copies side by side make a row of arches.
    const around = Math.ceil((w / 2 - wide / 2) / wide);
    for (let i = -around; i <= around; i++) g.drawImage(arch, left + i * wide, top, wide + 1, high);
    // On a tall screen the picture ends above the ground. More pillar goes underneath, so the arch keeps its shape.
    const shaft = high * (1 - SHAFT / arch.height);
    for (let y = top + high; y < top + reach - 1; y += shaft) g.drawImage(arch, 0, SHAFT, arch.width, arch.height - SHAFT, left, y - 1, wide + 1, shaft + 1);
    for (let i = -around; i <= around; i++) swag(left + i * wide, top, wide, high);
    level();
    g.globalAlpha = 1;
  };

  const curtain = (time: number, sway: number, back: boolean) => {
    // The curtain hangs nearer than the mandap, so it leaves the picture first.
    const scale = 1 + range(time, WALK_FROM - 0.35, WALK_TO) ** 2 * 2.6;
    for (const thread of threads) {
      if (thread.back !== back) continue;
      const size = thread.size * scale, gap = size * (thread.kind === 4 ? 0.4 : 0.47);
      const count = Math.ceil(h / gap) + 3;
      const place = (y: number) => {
        const down = y / h;
        // The top is pulled first and the rest of the string follows, swings past and settles.
        const own = time - thread.late - down * 0.34;
        const pulled = inOut(clamp(own / PART));
        const swing = own > PART * 0.55 ? Math.sin((own - PART * 0.55) * 4.4) * Math.exp(-(own - PART * 0.55) * 1.9) : 0;
        const air = Math.sin(sway * 1.25 + thread.home * 0.006 + down * 1.6) * blossom * 0.07 * down;
        const x = thread.home + (thread.rest - thread.home) * pulled + Math.sign(thread.home) * swing * blossom * 0.7 * down * down;
        return w / 2 + (x + air) * scale;
      };
      if (Math.min(Math.abs(place(0) - w / 2), Math.abs(place(h) - w / 2)) > w / 2 + size) continue;
      for (let i = -1, y = -gap, before = place(-2 * gap); i < count; i++) {
        const sprite = flower(thread.kind, i + 14 + Math.floor(thread.shift));
        // A rose hangs a little lower and leaves room for its petals.
        if (sprite === red) y += gap * 0.35;
        const x = place(y);
        const turn = Math.atan2(before - x, gap);
        before = x;
        stamp(sprite, x, y, sprite === white ? size * 0.5 : sprite === red ? size * 0.95 : size * (0.95 + ((i * 37) % 10) / 100), turn + (((i * 53) % 9) - 4) * 0.022);
        y += sprite === red ? gap * 1.5 : gap;
      }
    }
    level();
  };

  const random = dice(73);
  const petals = Array.from({ length: 70 }, () => ({
    x: random() - 0.5, y: random(), from: random() * 1.5, fall: 0.2 + random() * 0.26, turn: random() * 6, spin: 1.5 + random() * 3, size: 0.55 + random() * 0.75,
    tone: ["#f0a93b", "#e8743b", "#d12855", "#a6133a"][Math.floor(random() * 4)],
  }));

  const drawPetals = (time: number) => {
    const spread = 1 + range(time, WALK_FROM, LENGTH) ** 2 * 1.4;
    g.globalAlpha = 1 - range(time, LENGTH - 0.6, LENGTH);
    for (const petal of petals) {
      const age = time - 0.25 - petal.from;
      if (age < 0) continue;
      const x = w / 2 + (petal.x * w * (0.25 + 0.75 * clamp(age)) + Math.sin(age * 2 + petal.turn) * blossom * 0.4) * spread;
      const y = (petal.y * 0.7 - 0.45 + age * petal.fall + age * age * 0.05) * h;
      const size = blossom * 0.3 * petal.size * spread;
      g.save();
      g.translate(x, y);
      g.rotate(petal.turn + age * petal.spin * 0.6);
      g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(age * petal.spin + petal.turn)));
      g.fillStyle = petal.tone;
      g.beginPath();
      g.moveTo(-size / 2, 0);
      g.bezierCurveTo(-size * 0.2, -size * 0.5, size * 0.4, -size * 0.4, size / 2, 0);
      g.bezierCurveTo(size * 0.4, size * 0.4, -size * 0.2, size * 0.5, -size / 2, 0);
      g.fill();
      g.restore();
    }
    g.globalAlpha = 1;
  };

  return {
    resize,
    /** `time` runs from 0 when the curtain starts to move. `sway` never stops, so the shut curtain is alive. */
    draw(time: number, sway: number) {
      level();
      g.clearRect(0, 0, w, h);
      // Dusk under the canopy lifts as the curtain opens.
      const dusk = 0.62 * (1 - range(time, 0.5, 2.6));
      if (dusk > 0) { g.fillStyle = `rgb(42 22 80 / ${dusk})`; g.fillRect(0, 0, w, h); }
      mandap(time);
      curtain(time, sway, true);
      if (time < 1.6) { g.fillStyle = `rgb(42 12 48 / ${0.42 * (1 - range(time, 0.3, 1.6))})`; g.fillRect(0, 0, w, h); }
      curtain(time, sway, false);
      drawPetals(time);
    },
  };
}
