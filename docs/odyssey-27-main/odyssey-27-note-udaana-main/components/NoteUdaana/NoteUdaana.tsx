'use client';

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import styles from './NoteUdaana.module.css';
import { isDenomination, NOTE_H, NOTE_W, noteImage, SCHEMES, type Denomination } from './notes';
import { dhum, flick, flutter, getEngine, jingle, snap, thud } from './sounds';

export type NoteUdaanaProps = {
  /** Width as px (number) or any CSS length. Height follows. Default 300. */
  size?: number | string;
  /** Set when it sits on a dark (e.g. maroon) section: adds a soft cream rim so it stands out. */
  onDark?: boolean;
  /** Which note the gaddi is made of: 10, 20, 50, 100, 200 or 500. Default 100. */
  denomination?: Denomination;
  /** Notes in one gaddi. A bank bundle has 100. Default 100. */
  notesInGaddi?: number;
  /** Show the running "₹… udaaye!" total. Default true. */
  showTotal?: boolean;
  /** Called after every note with the running total in rupees and the notes left in this gaddi. */
  onThrow?: (total: number, left: number) => void;
  /** Called when a gaddi has been thrown to the last note (the hand then brings out a fresh one). */
  onEmpty?: () => void;
  /** Accessible name for the button. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

/* Band Baaja Odyssey palette, plus skin and a sherwani sleeve */
const C = {
  ink: '#34162A',
  maroon: '#7D1A2A',
  cream: '#F6E4C8',
  creamLight: '#FBF0DD',
  pink: '#D2467A',
  gold: '#E1A13A',
  skin: '#C68A5E',
  skinShade: '#A96D45',
  nail: '#EBC3A6',
  crease: '#7E4A2C',
  sleeve: '#4A3282',
  sleeveShade: '#35225F',
};

type P = [number, number];
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k];
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const unit = (a: P): P => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
const perp = (a: P): P => [-a[1], a[0]];
const deg = (a: P) => (Math.atan2(a[1], a[0]) * 180) / Math.PI;
const r2 = (v: number) => Math.round(v * 100) / 100;
const f = (p: P) => `${r2(p[0])},${r2(p[1])}`;

const rot = (a: P, degrees: number): P => {
  const r = (degrees * Math.PI) / 180;
  return [a[0] * Math.cos(r) - a[1] * Math.sin(r), a[0] * Math.sin(r) + a[1] * Math.cos(r)];
};

/* ---- the scene, in viewBox units (0 0 330 260) ---- */
const VB = { w: 330, h: 260 };

// The left hand holds the gaddi, seen from the front and a little above. A point on
// it is (s along the note's length 0..1, t from its far edge to its near edge 0..1,
// h height above the bottom note). The bottom stays in the palm; the top comes down.
const ORIGIN: P = [62, 112]; // far-left corner of the bottom note
const U: P = [172, -24]; // along the note's length
const V: P = [-34, 46]; // across the note, toward the viewer
const U_HAT = unit(U);
const V_LEN = Math.hypot(V[0], V[1]);
const pt = (s: number, t: number, h = 0): P => [
  ORIGIN[0] + s * U[0] + t * V[0],
  ORIGIN[1] + s * U[1] + t * V[1] - h,
];
const FULL_DEPTH = 20; // how thick a full gaddi of 100 looks
const LAYER = 1.9; // one edge line every this many units of thickness
const BAND: [number, number] = [0.585, 0.675]; // where the paper band sits, along the length

// The left arm comes up from the bottom left; the sleeve, cuff and wrist are drawn in
// the cuff's own frame (x across the arm, y down it toward the elbow).
const DOWN_ARM = unit([-0.42, 0.91]);
const ACROSS_ARM: P = [-DOWN_ARM[1], DOWN_ARM[0]].map((v) => -v) as P;
const PALM = pt(0.34, 0.62); // under the gaddi
const CUFF = add(PALM, DOWN_ARM, 52);
const ARM_ANGLE = deg(ACROSS_ARM);
const THUMB_BASE = add(add(CUFF, ACROSS_ARM, -12), DOWN_ARM, -16);

// four fingertips curl over the far edge; the thumb lies across the top
const FINGERS = [
  { s: 0.458, w: 5.4, reach: 0.1 }, // little finger first, so the others overlap it
  { s: 0.385, w: 6.4, reach: 0.12 },
  { s: 0.305, w: 6.7, reach: 0.125 },
  { s: 0.225, w: 6.4, reach: 0.115 },
];
const THUMB_W = 8;

// The right arm comes up from the bottom right. Its hand waits just off the gaddi's
// right end, pinches the top note there, pulls it up and tosses it. The hand is drawn
// in its own frame: the pinch at 0,0, the fingers pointing to -x, the wrist toward +x.
const RIGHT_REST = add(pt(0.97, 0.5, FULL_DEPTH), [16, -10]); // where the pinch waits
const HAND_DIR = unit([0.8, 0.6]); // from the pinch toward the wrist
const HAND_ANGLE = deg(HAND_DIR);
const HAND_ACROSS: P = [-HAND_DIR[1], HAND_DIR[0]]; // the hand frame's y axis
const inHand = (x: number, y: number): P => add(add(RIGHT_REST, HAND_DIR, x), HAND_ACROSS, y);
const RIGHT_WRIST = inHand(60, 0);
const FOREARM = unit([0.25, 0.97]); // from the wrist toward the elbow
const FOREARM_ACROSS: P = [FOREARM[1], -FOREARM[0]];
const RIGHT_CUFF = add(RIGHT_WRIST, FOREARM, 16);
const RIGHT_SLEEVE_ANGLE = deg(FOREARM_ACROSS);
const inCuff = (x: number, y: number): P => add(add(RIGHT_CUFF, FOREARM_ACROSS, x), FOREARM, y);
// the wrist bends from the back of the hand down into the cuff
const RIGHT_WRIST_FILL =
  `M${f(inHand(44, -15))}Q${f(inHand(58, -15))} ${f(inCuff(19, -4))}` +
  `L${f(inCuff(-19, -4))}Q${f(inHand(50, 16))} ${f(inHand(44, 16))}Z`;
const RIGHT_WRIST_LINE =
  `M${f(inHand(44, -15))}Q${f(inHand(58, -15))} ${f(inCuff(19, -4))}` +
  `M${f(inCuff(-19, -4))}Q${f(inHand(50, 16))} ${f(inHand(44, 16))}`;
const RIGHT_WRIST_SHADE =
  `M${f(inHand(44, -15))}Q${f(inHand(58, -15))} ${f(inCuff(19, -4))}` +
  `L${f(inCuff(9, -4))}Q${f(inHand(56, -9))} ${f(inHand(46, -13))}Z`;
// The hand, seen from the back: four fingers lie over the end of the note and the
// thumb comes in under its edge, so the note is held between them. The fingers are
// drawn like the left hand's: chunky, with a crease and a nail.
const HAND_BACK =
  'M44,-15C34,-17.5 22,-20.5 13,-20C8.5,-19.5 6.5,-16 7,-10C7.5,-3 6,4 7.5,10C9,15 13,17.5 20,17.5C29,17.5 37,17 44,16';
const HAND_BACK_SHADE = 'M44,-15C34,-17.5 22,-20.5 13,-20C20,-17.5 32,-14.5 44,-10.5Z';
const RIGHT_FINGERS = (
  [
    { a: [12, -14], b: [-7, -19.5], w: 4.7 }, // little finger first, so the others overlap it
    { a: [10, -6], b: [-15, -10], w: 5.5 },
    { a: [9, 2.5], b: [-18, 0.5], w: 5.9 },
    { a: [10, 10.5], b: [-13, 11], w: 5.6 },
  ] as { a: P; b: P; w: number }[]
).map(({ a, b, w }) => {
  const dir = unit(sub(b, a));
  const n = perp(dir);
  const bend = add(a, sub(b, a), 0.5);
  return {
    a,
    b,
    w,
    dir,
    nail: add(b, dir, -3.4),
    crease: `M${f(add(bend, n, w * 0.62))}L${f(add(bend, n, -w * 0.62))}`,
  };
});
const RIGHT_THUMB_BONES: Bones = [[28, 14], [12, 23.5], [0, 18.5]];
const RIGHT_THUMB_W = 6.4;
const RIGHT_THUMB = limb(...RIGHT_THUMB_BONES, RIGHT_THUMB_W);
const RIGHT_THUMB_NAIL = add(RIGHT_THUMB_BONES[2], RIGHT_THUMB.tipDir, -3.8);
const RIGHT_THUMB_CREASE = crossAt(RIGHT_THUMB_BONES, 0.55, RIGHT_THUMB_W * 0.6);const TOSS_UP: P = [14, -52]; // how far the hand lifts the note before letting go
const GRAB_TURN = 8; // the hand dips to pinch...
const TOSS_TURN = -18; // ...then flicks up at the wrist

// a few notes in the bundle sit a little out of line, like a real gaddi
const SLIVERS = [
  { at: 0.18, side: 'right', ext: 3.6, a: 0.06, b: 0.92 },
  { at: 0.47, side: 'right', ext: 2.4, a: 0.16, b: 0.98 },
  { at: 0.74, side: 'right', ext: 2.0, a: 0.02, b: 0.66 },
  { at: 0.33, side: 'front', ext: 2.8, a: 0.08, b: 0.8 },
  { at: 0.62, side: 'front', ext: 2.2, a: 0.34, b: 0.96 },
] as const;

const CUFF_ZIGZAG = (() => {
  let d = 'M-24,0';
  for (let i = 0, x = -24; x < 24; i++) {
    x += 3;
    d += `L${x},${i % 2 ? 2.2 : -2.2}`;
  }
  return d;
})();
const BUTI: P[] = [
  [-16, 34],
  [14, 47],
  [-4, 62],
  [19, 26],
  [-21, 70],
  [9, 80],
];

/* ---- the thrown notes, in viewBox units ---- */
const NOTE_FLY_W = 110;
const NOTE_FLY_H = (NOTE_FLY_W * NOTE_H) / NOTE_W;

/* ---- timing ---- */
const PLUCK_MS = 200; // one pluck and toss of the right hand
const GRAB = 0.3; // ...pinching the note at this point of it
const LET_GO = 0.6; // ...and letting it fly at this point
const HOLD_DELAY = 260; // press and hold: first repeat after this...
const HOLD_EVERY = PLUCK_MS; // ...then a note every pluck (five a second)
const MIN_GAP = 120;
const MAX_FLYING = 45;
const RELOAD_MS = 1200;

const BAND_OFF: Keyframe[] = [
  { transform: 'translate(0px,0px) rotate(0deg) scale(1)', opacity: 1 },
  { transform: 'translate(-30px,-50px) rotate(-30deg) scale(1)', opacity: 1, offset: 0.5 },
  { transform: 'translate(-70px,-14px) rotate(-80deg) scale(.8)', opacity: 0 },
];
// the gaddi gives a little as the note is pulled off it
const TUG: Keyframe[] = [
  { offset: 0, transform: 'translate(0px,0px) rotate(0deg)' },
  { offset: GRAB, transform: 'translate(0px,0px) rotate(0deg)', easing: 'ease-out' },
  { offset: (GRAB + LET_GO) / 2, transform: 'translate(0px,-1px) rotate(0.9deg)', easing: 'ease-in-out' },
  { offset: 1, transform: 'translate(0px,0px) rotate(0deg)' },
];
// the empty hand drops away (fading, so it never falls over the page below) and
// comes back up with a fresh gaddi
const RELOAD: Keyframe[] = [
  { offset: 0, transform: 'translate(0px,0px) rotate(0deg)', opacity: 1, easing: 'cubic-bezier(.5,0,.9,.6)' },
  { offset: 0.3, transform: 'translate(-14px,110px) rotate(10deg)', opacity: 0 },
  { offset: 0.5, transform: 'translate(-14px,110px) rotate(10deg)', opacity: 0, easing: 'cubic-bezier(.2,.8,.4,1)' },
  { offset: 0.84, transform: 'translate(0px,-6px) rotate(-1.5deg)', opacity: 1, easing: 'ease-in-out' },
  { offset: 1, transform: 'translate(0px,0px) rotate(0deg)', opacity: 1 },
];

/** The gaddi's visible sides, edge lines and loose notes, for a given thickness. */
function gaddiShape(d: number) {
  const front = `M${f(pt(0, 1, d))}L${f(pt(1, 1, d))}L${f(pt(1, 1, 0))}L${f(pt(0, 1, 0))}Z`;
  const right = `M${f(pt(1, 0, d))}L${f(pt(1, 1, d))}L${f(pt(1, 1, 0))}L${f(pt(1, 0, 0))}Z`;

  let lines = '';
  for (let i = 1, h = LAYER; h < d - 0.9; i++, h += LAYER) {
    const wob = (((i * 53) % 7) - 3) * 0.16;
    const mid = pt(0.5, 1, h);
    lines += `M${f(pt(0.01, 1, h))}Q${r2(mid[0])},${r2(mid[1] + wob)} ${f(pt(0.99, 1, h))}`;
    lines += `M${f(pt(1, 0.02, h))}L${f(pt(1, 0.99, h))}`;
  }

  let looseFill = '';
  let looseLine = '';
  for (const n of SLIVERS) {
    const h = n.at * FULL_DEPTH;
    if (h > d - 1.2) continue;
    let a: P, b: P, a2: P, b2: P;
    if (n.side === 'right') {
      a = pt(1, n.a, h);
      b = pt(1, n.b, h);
      a2 = add(a, U_HAT, n.ext);
      b2 = add(b, U_HAT, n.ext * 0.8);
    } else {
      a = pt(n.a, 1, h);
      b = pt(n.b, 1, h);
      a2 = pt(n.a, 1 + n.ext / V_LEN, h);
      b2 = pt(n.b, 1 + (n.ext * 0.7) / V_LEN, h);
    }
    looseFill += `M${f(a)}L${f(a2)}L${f(b2)}L${f(b)}Z`;
    looseLine += `M${f(a)}L${f(a2)}L${f(b2)}L${f(b)}`;
  }

  const outline =
    `M${f(pt(0, 0, d))}L${f(pt(1, 0, d))}L${f(pt(1, 0, 0))}L${f(pt(1, 1, 0))}L${f(pt(0, 1, 0))}L${f(pt(0, 1, d))}Z` +
    `M${f(pt(0, 1, d))}L${f(pt(1, 1, d))}L${f(pt(1, 0, d))}M${f(pt(1, 1, d))}L${f(pt(1, 1, 0))}`;

  const [b0, b1] = BAND;
  const band = `M${f(pt(b0, 1, d))}L${f(pt(b1, 1, d))}L${f(pt(b1, 1, 0))}L${f(pt(b0, 1, 0))}Z`;
  const bandLines =
    `M${f(pt(b0 + 0.012, 1, d))}L${f(pt(b0 + 0.012, 1, 0))}` +
    `M${f(pt(b1 - 0.012, 1, d))}L${f(pt(b1 - 0.012, 1, 0))}`;

  // maps the note's own drawing (0 0 NOTE_W NOTE_H) onto the top of the gaddi
  const o = pt(0, 0, d);
  const r4 = (v: number) => Math.round(v * 10000) / 10000;
  const topMatrix = `matrix(${r4(U[0] / NOTE_W)} ${r4(U[1] / NOTE_W)} ${r4(V[0] / NOTE_H)} ${r4(V[1] / NOTE_H)} ${r2(o[0])} ${r2(o[1])})`;

  return { front, right, lines, looseFill, looseLine, outline, band, bandLines, topMatrix };
}

/** A bent finger or thumb from base b, over the knuckle k, to the tip t: filled, and outlined except at the base. */
function limb(b: P, k: P, t: P, w: number) {
  const d1 = unit(sub(k, b));
  const d2 = unit(sub(t, k));
  const n1 = perp(d1);
  const n2 = perp(d2);
  const nk = unit(add(n1, n2));
  const miter = w / Math.max(0.5, n1[0] * nk[0] + n1[1] * nk[1]);
  const sides =
    `M${f(add(b, n1, w))}Q${f(add(k, nk, miter))} ${f(add(t, n2, w))}` +
    `A${w},${w} 0 0 0 ${f(add(t, n2, -w))}` +
    `Q${f(add(k, nk, -miter))} ${f(add(b, n1, -w))}`;
  return { fill: sides + 'Z', line: sides, tipDir: d2, tipNormal: n2 };
}

type Bones = [P, P, P];

// a short line across a limb drawn by limb(), at s (0 at the base, 1 at the tip) along it
function crossAt([b, k, t]: Bones, s: number, half: number) {
  const c: P = [
    (1 - s) ** 2 * b[0] + 2 * s * (1 - s) * k[0] + s * s * t[0],
    (1 - s) ** 2 * b[1] + 2 * s * (1 - s) * k[1] + s * s * t[1],
  ];
  const across = perp(unit(add(sub(k, b), sub(sub(t, k), sub(k, b)), s)));
  return `M${f(add(c, across, half))}L${f(add(c, across, -half))}`;
}

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export default function NoteUdaana({
  size = 300,
  onDark = false,
  denomination = 100,
  notesInGaddi = 100,
  showTotal = true,
  onThrow,
  onEmpty,
  label = 'Note udaana: flick notes off the gaddi. Hold to keep throwing.',
  className,
  style,
}: NoteUdaanaProps) {
  const uid = 'nu' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  const den: Denomination = isDenomination(denomination) ? denomination : 100;
  const gaddiSize = Math.max(1, Math.min(500, Math.round(notesInGaddi)));
  const scheme = SCHEMES[den];
  const faces = useMemo(() => ({ front: noteImage(den, 'front'), back: noteImage(den, 'back') }), [den]);

  const [left, setLeft] = useState(gaddiSize);
  const [banded, setBanded] = useState(true);
  const [gaddiNo, setGaddiNo] = useState(0);
  const [total, setTotal] = useState(0);
  const [announce, setAnnounce] = useState('');

  const leftRef = useRef(gaddiSize);
  const bandedRef = useRef(true);
  const totalRef = useRef(0);
  const refilling = useRef(false);
  const lastThrow = useRef(-Infinity);
  const holding = useRef(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const announceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const armRef = useRef<SVGGElement>(null); // the left arm and gaddi
  const holdRef = useRef<SVGGElement>(null); // its thumb and fingertips, drawn over the flying notes
  const pluckRef = useRef<SVGGElement>(null); // the right arm, which plucks and tosses
  const topRef = useRef<SVGGElement>(null);
  const bandRef = useRef<SVGGElement>(null);
  const fxRef = useRef<HTMLSpanElement>(null);
  const totalElRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      holding.current = false;
      if (holdTimer.current) clearTimeout(holdTimer.current);
      if (announceTimer.current) clearTimeout(announceTimer.current);
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, []);

  function at(ms: number, fn: () => void) {
    const t = setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
  }

  /**
   * The right hand reaches for the top note's end, pinches it, pulls it up and lets
   * go with a flick. Returns where it lets go, in px, for the note to fly from.
   */
  function pluck(top: SVGGraphicsElement, arm: SVGGraphicsElement): P | null {
    const space = arm.parentNode as SVGGraphicsElement | null;
    const mTop = top.getCTM();
    const mArm = space?.getCTM();
    if (!mTop || !mArm) return null;
    const px = (m: DOMMatrix, p: P): P => [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f];
    // the top note's right end, wherever the left hand has it right now, in the arm's own units
    const grab = px(mArm.inverse(), px(mTop, [NOTE_W * 0.97, NOTE_H / 2]));
    const letGo = add(grab, TOSS_UP);
    // the arm turns about the wrist; place it so the pinch lands where it should
    const place = (pinch: P, turnDeg: number) => {
      const shift = sub(sub(pinch, RIGHT_WRIST), rot(sub(RIGHT_REST, RIGHT_WRIST), turnDeg));
      return `translate(${shift[0].toFixed(2)}px,${shift[1].toFixed(2)}px) rotate(${turnDeg}deg)`;
    };
    arm.animate(
      [
        { offset: 0, transform: 'translate(0px,0px) rotate(0deg)', easing: 'cubic-bezier(.4,0,.6,1)' },
        { offset: GRAB, transform: place(grab, GRAB_TURN), easing: 'cubic-bezier(.3,0,.4,1)' },
        { offset: LET_GO, transform: place(letGo, TOSS_TURN), easing: 'ease-in-out' },
        { offset: 1, transform: 'translate(0px,0px) rotate(0deg)' },
      ],
      { duration: PLUCK_MS },
    );
    return px(mArm, letGo);
  }

  /**
   * The top note stays put until the hand pinches it, hangs from the pinch as it is
   * pulled up, then flies on up when let go and flutters down, bending like paper,
   * fading away below the hands.
   */
  function launch(fx: HTMLElement, top: SVGGraphicsElement, letGo: P) {
    // where the top note is right now, in px, sway and hover included
    const m = top.getCTM();
    if (!m) return;
    const W = fx.clientWidth || 300;
    const k = W / VB.w;
    const pw = NOTE_FLY_W * k;
    const ph = NOTE_FLY_H * k;
    const cx = (m.a * NOTE_W) / 2 + (m.c * NOTE_H) / 2 + m.e;
    const cy = (m.b * NOTE_W) / 2 + (m.d * NOTE_H) / 2 + m.f;

    const drop = document.createElement('span');
    drop.className = styles.drop;
    drop.style.cssText =
      `left:${(cx - pw / 2).toFixed(1)}px;top:${(cy - ph / 2).toFixed(1)}px;` +
      `width:${pw.toFixed(1)}px;height:${ph.toFixed(1)}px;perspective:${Math.round(W * 2)}px`;
    const half = (side: string) =>
      `<span class="${styles.half} ${side}"><span class="${styles.face}"></span>` +
      `<span class="${styles.face} ${styles.back}"></span></span>`;
    drop.innerHTML = `<span class="${styles.note}">${half(styles.halfL)}${half(styles.halfR)}</span>`;
    fx.appendChild(drop);
    const note = drop.firstElementChild as HTMLElement;
    const [halfL, halfR] = Array.from(note.children) as HTMLElement[];

    // starts lying exactly on the gaddi
    const ma = (m.a * NOTE_W) / pw;
    const mb = (m.b * NOTE_W) / pw;
    const mc = (m.c * NOTE_H) / ph;
    const md = (m.d * NOTE_H) / ph;
    const onGaddi = `matrix(${ma.toFixed(4)},${mb.toFixed(4)},${mc.toFixed(4)},${md.toFixed(4)},0,0)`;
    const ang = deg([m.a, m.b]);
    const s0 = Math.hypot(ma, mb);

    const dur = rnd(3500, 4300);
    const oGrab = (GRAB * PLUCK_MS) / dur;
    const oLetGo = (LET_GO * PLUCK_MS) / dur;
    const oPeak = (LET_GO * PLUCK_MS + rnd(550, 800)) / dur;

    // hanging from the pinch by its right end, its left end drooping, when the hand lets go
    const hang = ang - rnd(25, 40);
    const hangScale = s0 * 0.8;
    const halfLen = (pw * hangScale) / 2;
    const held: P = [
      letGo[0] - Math.cos((hang * Math.PI) / 180) * halfLen - cx,
      letGo[1] - Math.sin((hang * Math.PI) / 180) * halfLen - cy,
    ];

    // then on up with the toss, and spread out over everyone
    const side0 = Math.random() < 0.5 ? -1 : 1;
    const peakX = held[0] + rnd(-150, 60) * k;
    const peakY = held[1] - rnd(40, 90) * k;
    const endX = Math.max(-170 * k, Math.min(150 * k, peakX * 1.1 + rnd(-50, 40) * k));
    const endY = (VB.h + 8) * k - cy;
    const sway = rnd(12, 26) * k;
    const s = rnd(0.53, 0.69);

    const move = (x: number, y: number) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    const turn = (r: number, x: number, y: number, sc: number) =>
      `rotate(${r.toFixed(1)}deg) rotateX(${x.toFixed(1)}deg) rotateY(${y.toFixed(1)}deg) scale(${sc.toFixed(3)})`;

    let rx = rnd(150, 260);
    const path: Keyframe[] = [
      { offset: 0, transform: move(0, 0), opacity: 1 },
      { offset: oGrab, transform: move(0, 0), opacity: 1, easing: 'cubic-bezier(.3,0,.4,1)' },
      { offset: oLetGo, transform: move(held[0], held[1]), opacity: 1, easing: 'cubic-bezier(.15,.7,.35,1)' },
      { offset: oPeak, transform: move(peakX, peakY), opacity: 1, easing: 'ease-in-out' },
    ];
    const pose: Keyframe[] = [
      { offset: 0, transform: onGaddi },
      { offset: oGrab, transform: onGaddi, easing: 'cubic-bezier(.3,0,.4,1)' },
      { offset: oLetGo, transform: turn(hang, 30, 0, hangScale), easing: 'cubic-bezier(.15,.7,.35,1)' },
      {
        offset: oPeak,
        transform: turn(hang + (peakX < held[0] ? -1 : 1) * rnd(20, 60), rx, rnd(-25, 25), s),
        easing: 'ease-in-out',
      },
    ];
    // then down like a falling leaf: swinging side to side, sometimes flipping over
    const legs = 4;
    for (let i = 1; i <= legs; i++) {
      const p = i / legs;
      const side = (i % 2 ? 1 : -1) * side0;
      const last = i === legs;
      const offset = oPeak + (1 - oPeak) * p;
      rx += Math.random() < 0.5 ? rnd(140, 220) : rnd(10, 50);
      path.push({
        offset,
        transform: move(peakX + (endX - peakX) * p + (last ? 0 : side * sway), peakY + (endY - peakY) * p),
        opacity: last ? 0 : 1,
        easing: 'ease-in-out',
      });
      pose.push({ offset, transform: turn(side * rnd(18, 36), rx, -side * rnd(8, 24), s), easing: 'ease-in-out' });
    }

    // and the paper flexes: it sags while held, then flaps as it flutters
    const flaps = Math.max(4, Math.round((dur * (1 - oLetGo)) / 330));
    const bendL: Keyframe[] = [
      { offset: 0, transform: 'rotateY(0deg)' },
      { offset: oGrab, transform: 'rotateY(0deg)', easing: 'ease-out' },
    ];
    const bendR: Keyframe[] = [
      { offset: 0, transform: 'rotateY(0deg)' },
      { offset: oGrab, transform: 'rotateY(0deg)', easing: 'ease-out' },
    ];
    for (let j = 0; j <= flaps; j++) {
      const a = j === 0 ? 14 : (j % 2 ? -0.5 : 1) * rnd(14, 34);
      const offset = oLetGo + (1 - oLetGo) * (j / flaps);
      bendL.push({ offset, transform: `rotateY(${a.toFixed(1)}deg)`, easing: 'ease-in-out' });
      bendR.push({ offset, transform: `rotateY(${(-a).toFixed(1)}deg)`, easing: 'ease-in-out' });
    }

    const fly = drop.animate(path, { duration: dur, fill: 'forwards' });
    note.animate(pose, { duration: dur, fill: 'forwards' });
    halfL.animate(bendL, { duration: dur, fill: 'forwards' });
    halfR.animate(bendR, { duration: dur, fill: 'forwards' });
    fly.onfinish = () => drop.remove();
  }

  function sayLater() {
    if (announceTimer.current) clearTimeout(announceTimer.current);
    announceTimer.current = setTimeout(() => {
      setAnnounce(`${rupees(totalRef.current)} thrown so far, ${leftRef.current} notes left in the gaddi`);
    }, 700);
  }

  function refill() {
    leftRef.current = gaddiSize;
    bandedRef.current = true;
    setLeft(gaddiSize);
    setBanded(true);
    setGaddiNo((n) => n + 1);
  }

  function landSound() {
    const e = getEngine();
    if (!e) return;
    const t = e.ctx.currentTime + 0.01;
    thud(e, t);
    jingle(e, t + 0.02, 4, 0.12, 0.45);
  }

  function throwOne() {
    const now = performance.now();
    if (refilling.current || leftRef.current <= 0 || now - lastThrow.current < MIN_GAP) return;
    lastThrow.current = now;

    const rm = reducedMotion();
    const e = getEngine();
    const t = e ? e.ctx.currentTime + 0.01 : 0;
    // with motion, sounds wait for the hand: the band snaps as it pinches, the note
    // whips off as it lets go
    const grabAt = rm ? 0 : (GRAB * PLUCK_MS) / 1000;
    const letGoAt = rm ? 0 : (LET_GO * PLUCK_MS) / 1000;

    // the first note tears the band open
    if (bandedRef.current) {
      bandedRef.current = false;
      if (e) snap(e, t + grabAt);
      if (rm) setBanded(false);
      else {
        bandRef.current?.animate(BAND_OFF, {
          duration: 480,
          delay: GRAB * PLUCK_MS,
          easing: 'cubic-bezier(.2,.7,.4,1)',
          fill: 'forwards',
        });
        at(GRAB * PLUCK_MS + 480, () => setBanded(false));
      }
    }

    if (e) {
      flick(e, t + letGoAt);
      flutter(e, t + letGoAt + 0.5 + Math.random() * 0.4, 1, 0.3, 0.6);
    }

    // pluck before the gaddi gets thinner, so the note starts exactly on top of it
    if (!rm) {
      const fx = fxRef.current;
      const top = topRef.current;
      const arm = pluckRef.current;
      const letGo = top && arm ? pluck(top, arm) : null;
      if (fx && top && letGo && fx.childElementCount < MAX_FLYING) launch(fx, top, letGo);
      armRef.current?.animate(TUG, { duration: PLUCK_MS });
      holdRef.current?.animate(TUG, { duration: PLUCK_MS });
      totalElRef.current?.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.12)', offset: 0.4 }, { transform: 'scale(1)' }],
        { duration: 220, easing: 'ease-out' },
      );
    }

    leftRef.current -= 1;
    totalRef.current += den;
    setLeft(leftRef.current);
    setTotal(totalRef.current);
    onThrow?.(totalRef.current, leftRef.current);

    if (leftRef.current === 0) {
      // poori gaddi udaa di!
      refilling.current = true;
      if (announceTimer.current) clearTimeout(announceTimer.current);
      setAnnounce(`The whole gaddi is gone! ${rupees(totalRef.current)} thrown. Here comes another one.`);
      if (e) {
        dhum(e, t + 0.15);
        jingle(e, t + 0.2, 8, 0.3, 0.7);
      }
      onEmpty?.();
      if (rm) {
        at(300, () => {
          refill();
          landSound();
          refilling.current = false;
        });
      } else {
        // let the last note get away, then the left hand goes for another gaddi
        const go = PLUCK_MS;
        at(go, () => {
          armRef.current?.animate(RELOAD, { duration: RELOAD_MS });
          holdRef.current?.animate(RELOAD, { duration: RELOAD_MS });
        });
        at(go + RELOAD_MS * 0.42, refill);
        at(go + RELOAD_MS * 0.8, landSound);
        at(go + RELOAD_MS, () => {
          refilling.current = false;
        });
      }
    } else {
      sayLater();
    }
  }

  function stopHold() {
    holding.current = false;
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = null;
  }

  function handlePointerDown(ev: ReactPointerEvent<HTMLButtonElement>) {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    try {
      // keep getting pointerup even if the finger or mouse drifts off while holding
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      /* capture isn't essential */
    }
    stopHold();
    holding.current = true;
    throwOne();
    const tick = () => {
      if (!holding.current) return;
      throwOne();
      holdTimer.current = setTimeout(tick, HOLD_EVERY);
    };
    holdTimer.current = setTimeout(tick, HOLD_DELAY);
  }

  // Mouse and touch are handled on pointer down; this catches the keyboard (Enter / Space).
  function handleClick(ev: ReactMouseEvent<HTMLButtonElement>) {
    if (ev.detail === 0) throwOne();
  }

  const rootClass = [styles.root, onDark && styles.onDark, className].filter(Boolean).join(' ');
  const depth = left > 0 ? 3 + (FULL_DEPTH - 3) * (left / gaddiSize) : 0;
  const g = gaddiShape(depth);

  // the hand rests on whatever is left of the gaddi
  const grip = Math.max(depth, 3);
  const fingers = FINGERS.map(({ s, w, reach }) => {
    const a = add(pt(s, -0.11, grip), [0, -4]);
    const b = pt(s, reach, grip);
    const dir = unit(sub(b, a));
    const n = perp(dir);
    const bend = add(pt(s, 0.005, grip), [0, -1.2]);
    return { a, b, w, dir, nail: add(b, dir, -3.4), crease: `M${f(add(bend, n, w * 0.62))}L${f(add(bend, n, -w * 0.62))}` };
  });
  const thumbTip = pt(0.32, 0.5, grip);
  const thumbKnuckle = pt(0.21, 1.03, grip);
  const thumb = limb(THUMB_BASE, thumbKnuckle, thumbTip, THUMB_W);
  const thumbNail = add(thumbTip, thumb.tipDir, -4.2);
  const thumbCrease = add(thumbKnuckle, thumb.tipDir, 8);

  const fxVars = { '--nu-front': `url("${faces.front}")`, '--nu-back': `url("${faces.back}")` } as CSSProperties;

  return (
    <button
      type="button"
      onPointerDown={handlePointerDown}
      onPointerUp={stopHold}
      onPointerCancel={stopHold}
      onLostPointerCapture={stopHold}
      onBlur={stopHold}
      onClick={handleClick}
      onContextMenu={(ev) => ev.preventDefault()}
      className={rootClass}
      style={{ width: size, ...style }}
      data-banded={banded}
      data-empty={left === 0}
      aria-label={label}
    >
      <span className={styles.art}>
        <svg
          className={`${styles.svg} ${styles.base}`}
          viewBox={`0 0 ${VB.w} ${VB.h}`}
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <filter id={id('rim')} filterUnits="userSpaceOnUse" x="-20" y="-40" width="360" height="330">
              <feMorphology in="SourceAlpha" operator="dilate" radius="1.4" result="grown" />
              <feFlood floodColor={C.cream} floodOpacity="0.9" />
              <feComposite in2="grown" operator="in" result="rim" />
              <feMerge>
                <feMergeNode in="rim" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id={id('fadeG')} gradientUnits="userSpaceOnUse" x1="0" y1="26" x2="0" y2="86">
              <stop offset="0" stopColor="#fff" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id={id('fade')} maskUnits="userSpaceOnUse" x="-60" y="-20" width="120" height="140">
              <rect x="-60" y="-20" width="120" height="140" fill={url('fadeG')} />
            </mask>
          </defs>

          <g filter={onDark ? url('rim') : undefined}>
            <g className={styles.lift}>
              <g className={styles.sway}>
                <g ref={armRef} className={styles.kick}>
                  {/* sherwani sleeve, wrist and embroidered cuff */}
                  <g transform={`translate(${r2(CUFF[0])} ${r2(CUFF[1])}) rotate(${r2(ARM_ANGLE)})`}>
                    <g mask={url('fade')}>
                      <path
                        d="M-27,6C-28.5,32 -30.5,62 -33,96L33,96C30.5,62 28.5,32 27,6Z"
                        fill={C.sleeve}
                        stroke={C.ink}
                        strokeWidth={1.6}
                        strokeLinejoin="round"
                      />
                      <path d="M12,8C14,36 16,64 18,96L33,96C30.5,62 28.5,32 27,6Z" fill={C.sleeveShade} opacity={0.55} />
                      <path
                        d="M-11,16Q-14,42 -9,74M7,22Q11,48 6,86"
                        fill="none"
                        stroke={C.sleeveShade}
                        strokeWidth={1.6}
                        strokeLinecap="round"
                      />
                      {BUTI.map(([x, y]) => (
                        <circle key={`${x},${y}`} cx={x} cy={y} r={1.7} fill={C.gold} />
                      ))}
                    </g>
                    <path d="M0,-60V0" stroke={C.ink} strokeWidth={49.2} />
                    <path d="M0,-60V0" stroke={C.skinShade} strokeWidth={46} />
                    <path d="M-5,-60V0" stroke={C.skin} strokeWidth={36} />
                    <rect x={-27} y={-8} width={54} height={16} rx={4} fill={C.gold} stroke={C.ink} strokeWidth={1.6} />
                    <path d="M-25,-4.6H25M-25,4.6H25" stroke={C.maroon} strokeWidth={0.8} opacity={0.8} />
                    <path d={CUFF_ZIGZAG} fill="none" stroke={C.maroon} strokeWidth={1.1} strokeLinejoin="round" />
                  </g>

                  {left > 0 && (
                    <>
                      {/* the gaddi: its sides, one edge line every few notes, a few loose notes */}
                      <path d={g.front} fill={scheme.edge} />
                      <path d={g.right} fill={scheme.edge} />
                      <path d={g.right} fill={C.ink} opacity={0.14} />
                      <path d={g.lines} fill="none" stroke={scheme.deep} strokeWidth={0.6} opacity={0.4} />
                      <path d={g.outline} fill="none" stroke={C.ink} strokeWidth={1.6} strokeLinejoin="round" />
                      <path d={g.looseFill} fill={scheme.paper} />
                      <path d={g.looseLine} fill="none" stroke={C.ink} strokeWidth={0.8} strokeLinejoin="round" />

                      {/* the top note */}
                      <g ref={topRef} transform={g.topMatrix}>
                        <image
                          href={faces.front}
                          x={0}
                          y={0}
                          width={NOTE_W}
                          height={NOTE_H}
                          preserveAspectRatio="none"
                        />
                        <rect
                          x={0}
                          y={0}
                          width={NOTE_W}
                          height={NOTE_H}
                          fill="none"
                          stroke={C.ink}
                          strokeWidth={1.6}
                          vectorEffect="non-scaling-stroke"
                        />
                      </g>

                      {banded && (
                        <g key={gaddiNo} ref={bandRef} className={styles.center}>
                          <path d={g.band} fill="#EFE0C4" stroke={C.ink} strokeWidth={1.3} strokeLinejoin="round" />
                          <path d={g.bandLines} stroke={C.pink} strokeWidth={0.9} />
                          <g transform={g.topMatrix}>
                            <rect
                              x={BAND[0] * NOTE_W}
                              y={-0.8}
                              width={(BAND[1] - BAND[0]) * NOTE_W}
                              height={NOTE_H + 1.6}
                              fill={C.creamLight}
                              stroke={C.ink}
                              strokeWidth={1.3}
                              vectorEffect="non-scaling-stroke"
                            />
                            <path
                              d={`M${r2(BAND[0] * NOTE_W + 1.6)},0V${NOTE_H}M${r2(BAND[1] * NOTE_W - 1.6)},0V${NOTE_H}`}
                              stroke={C.pink}
                              strokeWidth={0.9}
                              vectorEffect="non-scaling-stroke"
                            />
                            <text
                              x={r2(((BAND[0] + BAND[1]) / 2) * NOTE_W)}
                              y={NOTE_H / 2}
                              dy={2.2}
                              transform={`rotate(-90 ${r2(((BAND[0] + BAND[1]) / 2) * NOTE_W)} ${NOTE_H / 2})`}
                              textAnchor="middle"
                              fontSize="6.2"
                              fontWeight="700"
                              fill={C.maroon}
                            >
                              {`₹${den} × ${gaddiSize}`}
                            </text>
                          </g>
                        </g>
                      )}
                    </>
                  )}
                </g>
              </g>
            </g>
          </g>
        </svg>

        <span ref={fxRef} className={styles.fx} style={fxVars} />

        {/* the left thumb and fingertips hold the notes down, and the right hand pinches them off,
            so these go over the flying notes */}
        <svg
          className={`${styles.svg} ${styles.overlay}`}
          viewBox={`0 0 ${VB.w} ${VB.h}`}
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <filter id={id('rimR')} filterUnits="userSpaceOnUse" x="-20" y="-40" width="380" height="330">
              <feMorphology in="SourceAlpha" operator="dilate" radius="1.4" result="grown" />
              <feFlood floodColor={C.cream} floodOpacity="0.9" />
              <feComposite in2="grown" operator="in" result="rim" />
              <feMerge>
                <feMergeNode in="rim" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id={id('fadeRG')} gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="72">
              <stop offset="0" stopColor="#fff" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id={id('fadeR')} maskUnits="userSpaceOnUse" x="-60" y="-20" width="120" height="140">
              <rect x="-60" y="-20" width="120" height="140" fill={url('fadeRG')} />
            </mask>
          </defs>
          <g className={styles.lift}>
            <g className={styles.sway}>
              <g ref={holdRef} className={styles.kick}>
                {fingers.map(({ a, b, w, dir, nail, crease }, i) => (
                  <g key={i}>
                    <path d={`M${f(a)}L${f(b)}`} stroke={C.ink} strokeWidth={w * 2 + 3.2} strokeLinecap="round" />
                    <path d={`M${f(a)}L${f(b)}`} stroke={C.skin} strokeWidth={w * 2} strokeLinecap="round" />
                    <path d={crease} stroke={C.crease} strokeWidth={1} strokeLinecap="round" opacity={0.7} />
                    <ellipse
                      cx={r2(nail[0])}
                      cy={r2(nail[1])}
                      rx={3.3}
                      ry={r2(w * 0.62)}
                      transform={`rotate(${r2(deg(dir))} ${r2(nail[0])} ${r2(nail[1])})`}
                      fill={C.nail}
                      stroke={C.ink}
                      strokeWidth={0.9}
                    />
                  </g>
                ))}
                <g>
                  <path d={thumb.fill} fill={C.skin} />
                  <path d={thumb.line} fill="none" stroke={C.ink} strokeWidth={1.6} strokeLinejoin="round" />
                  <path
                    d={`M${f(add(thumbCrease, thumb.tipNormal, THUMB_W * 0.55))}L${f(add(thumbCrease, thumb.tipNormal, -THUMB_W * 0.55))}`}
                    stroke={C.crease}
                    strokeWidth={1}
                    strokeLinecap="round"
                    opacity={0.7}
                  />
                  <ellipse
                    cx={r2(thumbNail[0])}
                    cy={r2(thumbNail[1])}
                    rx={4.4}
                    ry={5}
                    transform={`rotate(${r2(deg(thumb.tipDir))} ${r2(thumbNail[0])} ${r2(thumbNail[1])})`}
                    fill={C.nail}
                    stroke={C.ink}
                    strokeWidth={0.9}
                  />
                </g>
              </g>
            </g>
          </g>

          {/* the right arm: plucks the top note and tosses it */}
          <g className={styles.ready}>
            <g
              ref={pluckRef}
              className={styles.pluck}
              style={{ transformOrigin: `${r2(RIGHT_WRIST[0])}px ${r2(RIGHT_WRIST[1])}px` }}
            >
              <g filter={onDark ? url('rimR') : undefined}>
                <g transform={`translate(${r2(RIGHT_CUFF[0])} ${r2(RIGHT_CUFF[1])}) rotate(${r2(RIGHT_SLEEVE_ANGLE)})`}>
                  {/* the same sleeve as the left arm, lit from the same side */}
                  <g mask={url('fadeR')}>
                    <path
                      d="M-27,6C-28.5,32 -30.5,62 -33,96L33,96C30.5,62 28.5,32 27,6Z"
                      fill={C.sleeve}
                      stroke={C.ink}
                      strokeWidth={1.6}
                      strokeLinejoin="round"
                    />
                    <path d="M12,8C14,36 16,64 18,96L33,96C30.5,62 28.5,32 27,6Z" fill={C.sleeveShade} opacity={0.55} />
                    <path
                      d="M-11,16Q-14,42 -9,74M7,22Q11,48 6,86"
                      fill="none"
                      stroke={C.sleeveShade}
                      strokeWidth={1.6}
                      strokeLinecap="round"
                    />
                    {BUTI.map(([x, y]) => (
                      <circle key={`${x},${y}`} cx={x} cy={y} r={1.7} fill={C.gold} />
                    ))}
                  </g>
                </g>
                {/* the wrist, bending from the back of the hand down into the sleeve */}
                <path d={RIGHT_WRIST_FILL} fill={C.skin} />
                <path d={RIGHT_WRIST_SHADE} fill={C.skinShade} />
                <path d={RIGHT_WRIST_LINE} fill="none" stroke={C.ink} strokeWidth={1.6} strokeLinecap="round" />
                <g transform={`translate(${r2(RIGHT_CUFF[0])} ${r2(RIGHT_CUFF[1])}) rotate(${r2(RIGHT_SLEEVE_ANGLE)})`}>
                  <rect x={-27} y={-8} width={54} height={16} rx={4} fill={C.gold} stroke={C.ink} strokeWidth={1.6} />
                  <path d="M-25,-4.6H25M-25,4.6H25" stroke={C.maroon} strokeWidth={0.8} opacity={0.8} />
                  <path d={CUFF_ZIGZAG} fill="none" stroke={C.maroon} strokeWidth={1.1} strokeLinejoin="round" />
                </g>
                {/* the hand, from the back: four fingers over the end of the note, the thumb under its edge */}
                <g transform={`translate(${r2(RIGHT_REST[0])} ${r2(RIGHT_REST[1])}) rotate(${r2(HAND_ANGLE)})`}>
                  {RIGHT_FINGERS.map(({ a, b, w, dir, nail, crease }, i) => (
                    <g key={i}>
                      <path d={`M${f(a)}L${f(b)}`} stroke={C.ink} strokeWidth={w * 2 + 3.2} strokeLinecap="round" />
                      <path d={`M${f(a)}L${f(b)}`} stroke={C.skin} strokeWidth={w * 2} strokeLinecap="round" />
                      <path d={crease} stroke={C.crease} strokeWidth={1} strokeLinecap="round" opacity={0.7} />
                      <ellipse
                        cx={r2(nail[0])}
                        cy={r2(nail[1])}
                        rx={3.3}
                        ry={r2(w * 0.62)}
                        transform={`rotate(${r2(deg(dir))} ${r2(nail[0])} ${r2(nail[1])})`}
                        fill={C.nail}
                        stroke={C.ink}
                        strokeWidth={0.9}
                      />
                    </g>
                  ))}
                  <path d={RIGHT_THUMB.fill} fill={C.skin} />
                  <path d={RIGHT_THUMB.line} fill="none" stroke={C.ink} strokeWidth={1.6} strokeLinejoin="round" />
                  <path d={RIGHT_THUMB_CREASE} stroke={C.crease} strokeWidth={1} strokeLinecap="round" opacity={0.7} />
                  <ellipse
                    cx={r2(RIGHT_THUMB_NAIL[0])}
                    cy={r2(RIGHT_THUMB_NAIL[1])}
                    rx={3.6}
                    ry={4.2}
                    transform={`rotate(${r2(deg(RIGHT_THUMB.tipDir))} ${r2(RIGHT_THUMB_NAIL[0])} ${r2(RIGHT_THUMB_NAIL[1])})`}
                    fill={C.nail}
                    stroke={C.ink}
                    strokeWidth={0.9}
                  />
                  {/* the back of the hand goes over the finger and thumb roots */}
                  <path d={HAND_BACK} fill={C.skin} />
                  <path d={HAND_BACK_SHADE} fill={C.skinShade} />
                  <path d={HAND_BACK} fill="none" stroke={C.ink} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
                </g>
              </g>
            </g>
          </g>
        </svg>

        {showTotal && (
          <span ref={totalElRef} className={styles.total} data-show={total > 0} aria-hidden="true">
            {rupees(total)} <span className={styles.totalWord}>udaaye!</span>
          </span>
        )}
      </span>
      <span className={styles.srOnly} aria-live="polite">
        {announce}
      </span>
    </button>
  );
}
