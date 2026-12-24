'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import styles from './JooteChurana.module.css';
import { chime, getEngine, jingle, rustle, thud, whoosh } from './sounds';

export type JooteChuranaProps = {
  /** Width as px (number) or any CSS length. Height follows. Default 300. */
  size?: number | string;
  /** Set when it sits on a dark (e.g. maroon) section: adds a soft cream rim so it stands out. */
  onDark?: boolean;
  /** The two lines of the ransom note. Default: ["Shagun do,", "joote lo!"] */
  tagText?: [string, string];
  /** Called once the shoes have been stolen. */
  onSteal?: () => void;
  /** Called once the shagun is paid and the shoes are back. */
  onReturn?: () => void;
  className?: string;
  style?: CSSProperties;
};

/* Band Baaja Odyssey palette */
const C = {
  ink: '#34162A',
  maroon: '#7D1A2A',
  cream: '#F6E4C8',
  creamLight: '#FBF0DD',
  pink: '#D2467A',
  mustard: '#E1A13A',
  gold: '#E7B34A',
  indigo: '#4B3B8F',
  saffron: '#F08A24',
};

/* ---- shapes (a jutti in side view, facing left, sole on y = 0) ---- */
const SHOE =
  'M78,-1 L14,0 C5,0 -3,-4 -6,-13 C-8,-20 -6,-26 0,-26 C4,-26 5,-22 2,-20 ' +
  'C10,-21 24,-24 36,-27 C44,-21 52,-18 60,-18 C68,-18 74,-20 80,-22 C82,-14 82,-6 78,-1 Z';
const OPENING = 'M36,-27 C48,-30 68,-27 80,-22 C72,-19 66,-18 60,-18 C52,-18 44,-21 36,-27 Z';
const LINING = 'M39,-27.2 C50,-29.4 67,-26.8 78.5,-22.6';
const SOLE = 'M80,-1 L14,0 C5,0 -3,-4 -6,-13';
const SHEEN = 'M6,-17 C16,-20 26,-23 33,-25';
const ZARI_TOP = 'M5,-15.5 C14,-17.5 25,-20.5 33,-22.5';
const ZARI_VINE = 'M16,-4.5 C26,-8 36,-3 46,-6 C54,-8.5 62,-4 72,-6.5';
const PIPING = 'M37,-25 C45,-19.5 52,-16 60,-16 C68,-16 74,-18 79,-20';

const CUSHION_FRONT = 'M52,226 L52,242 Q52,258 72,260 L228,260 Q248,258 248,242 L248,226 A98,18 0 0 1 52,226 Z';
const CUSHION_EDGE = 'M52,226 A98,18 0 0 0 248,226';
const CUSHION_BOTTOM = 'M56,252 Q60,260 76,260 L224,260 Q240,260 244,252';
const BUTIS = [[70, 248], [110, 250.5], [150, 251.5], [190, 250.5], [230, 248]];

const POTLI = 'M296,198 C278,208 272,234 280,251 C288,265 348,265 356,251 C364,234 358,208 340,198 Z';
const RUFFLE = 'M298,199 C295,186 304,180 309,187 C311,177 325,177 327,187 C332,180 341,186 338,199 Z';
const PEEK = 'M323,192 C321,183 322,175 327,170 C331,166 337,168 335,172 C333,171 330,173 331,178 C332,183 332,188 333,192 Z';

/* ---- particles ---- */
const petal = (c: string) =>
  `<svg viewBox="0 0 20 20" width="100%" height="100%"><path d="M10 1C15 5 15 13 10 19C5 13 5 5 10 1Z" fill="${c}"/><path d="M10 4V16" stroke="rgba(52,22,42,.25)" stroke-width="1"/></svg>`;
const sparkle = (c: string) =>
  `<svg viewBox="0 0 20 20" width="100%" height="100%"><path d="M10 0C11 7 13 9 20 10C13 11 11 13 10 20C9 13 7 11 0 10C7 9 9 7 10 0Z" fill="${c}"/></svg>`;
const PETAL_COLORS = [C.saffron, C.pink, C.mustard, '#F7C46C'];

/* ---- motion ---- */
type Frame = Keyframe & { transform: string };

// Shoe paths are drawn at scale 1.3 (near) and 1.22 (far), so these offsets are in that scaled space.
// near shoe: shiver, crouch, then an arc into the potli's mouth
const STEAL_NEAR: Frame[] = [
  { transform: 'translate(0px,0px) rotate(0deg) scale(1,1)', opacity: 1 },
  { transform: 'translate(0px,0px) rotate(-6deg) scale(1,1)', offset: 0.08 },
  { transform: 'translate(0px,0px) rotate(6deg) scale(1,1)', offset: 0.16 },
  { transform: 'translate(0px,2px) rotate(0deg) scale(1.06,0.9)', offset: 0.24, easing: 'cubic-bezier(.2,.7,.4,1)' },
  { transform: 'translate(54px,-73px) rotate(30deg) scale(0.95,0.95)', offset: 0.55 },
  { transform: 'translate(123px,-48px) rotate(70deg) scale(0.7,0.7)', offset: 0.82, opacity: 1 },
  { transform: 'translate(135px,-14px) rotate(90deg) scale(0.3,0.3)', opacity: 0 },
];
const STEAL_FAR: Frame[] = [
  { transform: 'translate(0px,0px) rotate(0deg) scale(1,1)', opacity: 1 },
  { transform: 'translate(0px,0px) rotate(6deg) scale(1,1)', offset: 0.08 },
  { transform: 'translate(0px,0px) rotate(-6deg) scale(1,1)', offset: 0.16 },
  { transform: 'translate(0px,2px) rotate(0deg) scale(1.06,0.9)', offset: 0.24, easing: 'cubic-bezier(.2,.7,.4,1)' },
  { transform: 'translate(53px,-78px) rotate(25deg) scale(0.95,0.95)', offset: 0.55 },
  { transform: 'translate(119px,-41px) rotate(70deg) scale(0.7,0.7)', offset: 0.82, opacity: 1 },
  { transform: 'translate(129px,-5px) rotate(90deg) scale(0.3,0.3)', opacity: 0 },
];
// the way back: out of the potli, over, and a squashy landing
const backFrom = (steal: Frame[]): Frame[] => [
  { transform: steal[6].transform, opacity: 0 },
  { transform: steal[5].transform, offset: 0.12, opacity: 1 },
  { transform: steal[4].transform, offset: 0.5 },
  { transform: 'translate(0px,0px) rotate(0deg) scale(1.06,0.9)', offset: 0.85, easing: 'ease-out' },
  { transform: 'translate(0px,0px) rotate(0deg) scale(1,1)', opacity: 1 },
];
const RETURN_NEAR = backFrom(STEAL_NEAR);
const RETURN_FAR = backFrom(STEAL_FAR);

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function JooteChurana({
  size = 300,
  onDark = false,
  tagText = ['Shagun do,', 'joote lo!'],
  onSteal,
  onReturn,
  className,
  style,
}: JooteChuranaProps) {
  const uid = 'jc' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  const [stolen, setStolen] = useState(false);
  const [announce, setAnnounce] = useState('');
  const busy = useRef(false);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const nearRef = useRef<SVGGElement>(null);
  const farRef = useRef<SVGGElement>(null);
  const potliRef = useRef<SVGGElement>(null);
  const peekRef = useRef<SVGGElement>(null);
  const tagRef = useRef<SVGGElement>(null);
  const envRef = useRef<SVGGElement>(null);
  const fxRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pending = timers.current;
    return () => {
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

  function anim(el: Element | null, frames: Keyframe[], duration: number, delay = 0, fill: FillMode = 'forwards') {
    el?.animate(frames, { duration, delay, fill, easing: 'linear' });
  }

  function burst(kind: 'petals' | 'sparkles') {
    const fx = fxRef.current;
    if (!fx || reducedMotion()) return;
    const k = (fx.clientWidth || 300) / 300;
    const n = kind === 'petals' ? 9 : 4;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.className = styles.particle;
      const color =
        kind === 'petals'
          ? PETAL_COLORS[(Math.random() * PETAL_COLORS.length) | 0]
          : onDark ? C.cream : C.mustard;
      el.innerHTML = kind === 'petals' ? petal(color) : sparkle(color);
      const px = (kind === 'petals' ? 9 + Math.random() * 6 : 8 + Math.random() * 6) * k;
      el.style.width = el.style.height = `${px}px`;
      // viewBox is 0 128 400 152: cushion top ~ (150, 215), potli mouth ~ (318, 190)
      const [x, y] = kind === 'petals' ? [37.5 + (Math.random() - 0.5) * 20, 57] : [79.5 + (Math.random() - 0.5) * 10, 41];
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      fx.appendChild(el);

      const spread = kind === 'petals' ? 70 : 34;
      const dx = (Math.random() - 0.5) * 2 * spread * k;
      const up = (kind === 'petals' ? 60 + Math.random() * 50 : 30 + Math.random() * 25) * k;
      const r = (Math.random() - 0.5) * 300;
      const a = el.animate(
        kind === 'petals'
          ? [
              { transform: 'translate(-50%,-50%) scale(.5) rotate(0deg)', opacity: 0 },
              { transform: `translate(calc(-50% + ${dx * 0.6}px), calc(-50% - ${up}px)) scale(1) rotate(${r * 0.5}deg)`, opacity: 1, offset: 0.35 },
              { transform: `translate(calc(-50% + ${dx}px), calc(-50% - ${up * 0.55}px)) scale(.9) rotate(${r}deg)`, opacity: 0 },
            ]
          : [
              { transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 },
              { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% - ${up * 0.5}px)) scale(1)`, opacity: 1, offset: 0.4 },
              { transform: `translate(calc(-50% + ${dx}px), calc(-50% - ${up}px)) scale(.3)`, opacity: 0 },
            ],
        { duration: kind === 'petals' ? 1300 + Math.random() * 500 : 700, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' },
      );
      a.onfinish = () => el.remove();
    }
  }

  function steal() {
    const e = getEngine();
    const now = e?.ctx.currentTime ?? 0;
    const rm = reducedMotion();
    const T = (ms: number) => (rm ? 1 : ms);

    anim(nearRef.current, STEAL_NEAR, T(760));
    anim(farRef.current, STEAL_FAR, T(760), T(110));
    if (e) {
      whoosh(e, now + 0.16);
      thud(e, now + 0.66, 0.5);
      thud(e, now + 0.77, 0.5);
      jingle(e, now + 0.68, 9, 0.35);
    }

    at(T(640), () => {
      anim(
        potliRef.current,
        [
          { transform: 'scale(1,1) rotate(0deg)' },
          { transform: 'scale(1.16,0.9) rotate(-4deg)', offset: 0.3 },
          { transform: 'scale(0.98,1.1) rotate(3deg)', offset: 0.6 },
          { transform: 'scale(1.06,1.04) rotate(0deg)' },
        ],
        T(520),
      );
    });
    at(T(900), () => {
      anim(peekRef.current, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0px)' }], T(260));
      burst('sparkles');
    });
    at(T(1000), () => {
      anim(
        tagRef.current,
        [
          { opacity: 0, transform: 'scale(.5)' },
          { opacity: 1, transform: 'scale(1.08)', offset: 0.6 },
          { opacity: 1, transform: 'scale(1)' },
        ],
        T(380),
      );
    });
    at(T(1350), () => {
      busy.current = false;
      setStolen(true);
      setAnnounce(`The groom's shoes are stolen! ${tagText.join(' ')}`);
      onSteal?.();
    });
  }

  function giveBack() {
    const e = getEngine();
    const now = e?.ctx.currentTime ?? 0;
    const rm = reducedMotion();
    const T = (ms: number) => (rm ? 1 : ms);

    anim(tagRef.current, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.6)' }], T(200));
    // the shagun envelope flies into the potli
    anim(
      envRef.current,
      [
        { opacity: 0, transform: 'translate(-20px,-10px) rotate(-20deg) scale(.8)' },
        { opacity: 1, transform: 'translate(0px,0px) rotate(-10deg) scale(1)', offset: 0.15 },
        { transform: 'translate(160px,-40px) rotate(10deg) scale(.95)', offset: 0.6 },
        { opacity: 1, transform: 'translate(268px,28px) rotate(25deg) scale(.55)', offset: 0.9 },
        { opacity: 0, transform: 'translate(278px,50px) rotate(30deg) scale(.3)' },
      ],
      T(900),
      0,
      'none',
    );
    if (e) {
      rustle(e, now + 0.05);
      chime(e, now + 0.85);
    }

    at(T(800), () => {
      anim(
        potliRef.current,
        [
          { transform: 'scale(1.06,1.04) rotate(0deg)' },
          { transform: 'scale(1.14,0.92) rotate(3deg)', offset: 0.35 },
          { transform: 'scale(1,1) rotate(0deg)' },
        ],
        T(420),
      );
      anim(peekRef.current, [{ opacity: 1 }, { opacity: 0 }], T(150));
    });
    anim(farRef.current, RETURN_FAR, T(620), T(950));
    anim(nearRef.current, RETURN_NEAR, T(620), T(1060));
    if (e) {
      jingle(e, now + 0.95, 6, 0.2, 0.8);
      thud(e, now + 1.48, 0.7);
      thud(e, now + 1.59, 0.8);
      jingle(e, now + 1.62, 8, 0.3);
    }
    at(T(1600), () => burst('petals'));
    at(T(1720), () => {
      busy.current = false;
      setStolen(false);
      setAnnounce('Shagun paid. The shoes are back!');
      onReturn?.();
    });
  }

  function handleClick() {
    if (busy.current) return;
    busy.current = true;
    if (stolen) giveBack();
    else steal();
  }

  const rootClass = [styles.root, onDark && styles.onDark, className].filter(Boolean).join(' ');

  const shoe = (far: boolean) => (
    <>
      <path d={SHOE} fill={url('shoe')} />
      <path d={OPENING} fill="#2A0B14" />
      <path d={LINING} fill="none" stroke={C.cream} strokeWidth={1.6} strokeLinecap="round" />
      <path d={SHEEN} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={2.2} strokeLinecap="round" />
      <g fill="none" stroke={C.gold} strokeLinecap="round">
        <path d={ZARI_TOP} strokeWidth={1.8} strokeDasharray="0.1 3.2" />
        <path d={ZARI_VINE} strokeWidth={1.2} />
      </g>
      <g fill={C.gold}>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          return <circle key={i} cx={17 + Math.cos(a) * 2.7} cy={-10.5 + Math.sin(a) * 2.7} r={1.7} />;
        })}
        <circle cx={70} cy={-12} r={1} />
        <circle cx={74} cy={-8} r={1} />
      </g>
      <circle cx={17} cy={-10.5} r={1.3} fill={C.pink} />
      <path d={PIPING} fill="none" stroke={C.pink} strokeWidth={1.6} strokeLinecap="round" />
      <path d={SOLE} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <path d={SOLE} fill="none" stroke="#B9824A" strokeWidth={2.6} strokeLinecap="round" />
      <path d={SHOE} fill="none" stroke={C.ink} strokeWidth={1.8} strokeLinejoin="round" />
      <path d={OPENING} fill="none" stroke={C.ink} strokeWidth={1.3} />
      {far && <path d={SHOE} fill={C.ink} opacity={0.18} />}
    </>
  );

  return (
    <button
      type="button"
      onClick={handleClick}
      className={rootClass}
      style={{ width: size, ...style }}
      data-stolen={stolen}
      aria-label={stolen ? 'Pay the shagun to get the shoes back' : "Steal the groom's shoes"}
    >
      <span className={styles.art}>
        <svg
          className={styles.svg}
          viewBox="0 128 400 152"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id={id('shoe')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#A3303F" />
              <stop offset=".55" stopColor="#7A1B2D" />
              <stop offset="1" stopColor="#561021" />
            </linearGradient>
            <linearGradient id={id('gold')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#F7D27A" />
              <stop offset=".5" stopColor={C.mustard} />
              <stop offset="1" stopColor="#A8681C" />
            </linearGradient>
            <radialGradient id={id('cushionTop')} cx=".45" cy=".4" r=".7">
              <stop offset="0" stopColor="#EE86AA" />
              <stop offset="1" stopColor={C.pink} />
            </radialGradient>
            <linearGradient id={id('cushionFront')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#C23A70" />
              <stop offset="1" stopColor="#93224D" />
            </linearGradient>
            <radialGradient id={id('potli')} cx=".35" cy=".35" r=".8">
              <stop offset="0" stopColor="#7F6FCC" />
              <stop offset=".55" stopColor={C.indigo} />
              <stop offset="1" stopColor="#2E2363" />
            </radialGradient>
            <radialGradient id={id('shadow')}>
              <stop offset="0" stopColor={onDark ? '#000' : C.ink} stopOpacity={onDark ? '.35' : '.22'} />
              <stop offset="1" stopColor={onDark ? '#000' : C.ink} stopOpacity="0" />
            </radialGradient>
            <filter id={id('rim')} filterUnits="userSpaceOnUse" x="0" y="40" width="400" height="250">
              <feMorphology in="SourceAlpha" operator="dilate" radius="1.4" result="grown" />
              <feFlood floodColor={C.cream} floodOpacity="0.9" />
              <feComposite in2="grown" operator="in" result="rim" />
              <feMerge>
                <feMergeNode in="rim" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <ellipse cx="200" cy="266" rx="178" ry="10" fill={url('shadow')} />

          <g filter={onDark ? url('rim') : undefined}>
            {/* gaddi (cushion) the groom's shoes rest on */}
            <g>
              <path d={CUSHION_FRONT} fill={url('cushionFront')} />
              <ellipse cx="150" cy="226" rx="98" ry="18" fill={url('cushionTop')} />
              <ellipse cx="138" cy="221" rx="56" ry="7" fill="#fff" opacity={0.14} />
              <g fill={C.cream} opacity={0.9}>
                {BUTIS.map(([x, y]) => (
                  <g key={x}>
                    <circle cx={x} cy={y - 2.3} r={1.5} />
                    <circle cx={x + 2.3} cy={y} r={1.5} />
                    <circle cx={x} cy={y + 2.3} r={1.5} />
                    <circle cx={x - 2.3} cy={y} r={1.5} />
                  </g>
                ))}
              </g>
              <g fill={C.gold}>
                {BUTIS.map(([x, y]) => (
                  <circle key={x} cx={x} cy={y} r={1.2} />
                ))}
              </g>
              <g fill="none" strokeLinecap="round">
                <path d={CUSHION_EDGE} stroke={C.ink} strokeWidth={5.5} />
                <path d={CUSHION_EDGE} stroke={url('gold')} strokeWidth={3.5} />
                <path d={CUSHION_BOTTOM} stroke={C.ink} strokeWidth={5} />
                <path d={CUSHION_BOTTOM} stroke={url('gold')} strokeWidth={3} />
              </g>
              <path d={CUSHION_FRONT} fill="none" stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
              <ellipse cx="150" cy="226" rx="98" ry="18" fill="none" stroke={C.ink} strokeWidth={1.6} />
              {/* corner tassels */}
              {[[53, 244, -1], [247, 244, 1]].map(([x, y, s]) => (
                <g key={x}>
                  <path d={`M${x},${y} Q${x + s * 3},${y + 10} ${x + s * 1},${y + 18}`} fill="none" stroke={C.ink} strokeWidth={1.5} />
                  <path
                    d={`M${x + s},${y + 16} C${x + s - 5},${y + 22} ${x + s - 4},${y + 28} ${x + s},${y + 29} C${x + s + 4},${y + 28} ${x + s + 5},${y + 22} ${x + s},${y + 16} Z`}
                    fill={url('gold')}
                    stroke={C.ink}
                    strokeWidth={1.2}
                  />
                </g>
              ))}
            </g>

            {/* the pair of juttis */}
            <g className={styles.bob}>
              <g transform="translate(116,228) scale(1.22)">
                <g className={styles.nervousLate}>
                  <g ref={farRef} className={styles.box}>{shoe(true)}</g>
                </g>
              </g>
              <g transform="translate(94,240) scale(1.3)">
                <g className={styles.nervous}>
                  <g ref={nearRef} className={styles.box}>{shoe(false)}</g>
                </g>
              </g>
            </g>

            {/* shagun envelope (only seen on its way to the potli) */}
            <g transform="translate(40,170)">
              <g ref={envRef} className={styles.center} style={{ opacity: 0 }}>
                <rect x="-22" y="-14" width="44" height="28" rx="2.5" fill={C.creamLight} stroke={C.ink} strokeWidth={1.5} />
                <rect x="-19" y="-11" width="38" height="22" rx="1.5" fill="none" stroke={C.gold} strokeWidth={1} strokeDasharray="0.1 2.6" strokeLinecap="round" />
                <path d="M-22,-14 L0,3 L22,-14 Z" fill={C.pink} stroke={C.ink} strokeWidth={1.3} strokeLinejoin="round" />
                <circle cx="0" cy="3" r="5" fill={url('gold')} stroke={C.ink} strokeWidth={1} />
                <text x="0" y="5.6" textAnchor="middle" fontSize="7" fontWeight="700" fill={C.maroon}>
                  ₹
                </text>
              </g>
            </g>

            {/* the sisters' potli, where the shoes get hidden */}
            <g className={styles.giggle}>
              <g ref={potliRef} className={styles.box}>
                <g ref={peekRef} style={{ opacity: 0 }}>
                  <g className={styles.peekWiggle}>
                    <path d={PEEK} fill={url('shoe')} stroke={C.ink} strokeWidth={1.4} strokeLinejoin="round" />
                    <circle cx="328.5" cy="181" r="1.2" fill={C.gold} />
                  </g>
                </g>
                <path d={POTLI} fill={url('potli')} />
                <path d="M286,214 C281,224 280,236 284,246" fill="none" stroke="#fff" strokeOpacity={0.2} strokeWidth={3} strokeLinecap="round" />
                <g fill="none" strokeLinecap="round">
                  <path d="M277,232 Q318,244 359,232" stroke={C.ink} strokeWidth={9} />
                  <path d="M277,232 Q318,244 359,232" stroke={url('gold')} strokeWidth={7} />
                  <path d="M280,233 Q318,244.6 356,233" stroke={C.maroon} strokeWidth={2.4} strokeDasharray="0.1 5" />
                </g>
                <g fill={C.cream} opacity={0.85}>
                  <circle cx="300" cy="215" r="1.6" />
                  <circle cx="318" cy="219" r="1.6" />
                  <circle cx="336" cy="215" r="1.6" />
                  <circle cx="306" cy="252" r="1.6" />
                  <circle cx="330" cy="252" r="1.6" />
                </g>
                <path d={POTLI} fill="none" stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
                <path d={RUFFLE} fill="#6B5BB5" stroke={C.ink} strokeWidth={1.6} strokeLinejoin="round" />
                <g fill="none" strokeLinecap="round">
                  <path d="M296,199 Q318,206 340,199" stroke={C.ink} strokeWidth={5.5} />
                  <path d="M296,199 Q318,206 340,199" stroke={url('gold')} strokeWidth={3.5} />
                  <path d="M313,203 Q309,212 306,221 M313,203 Q316,214 317,225" stroke={C.ink} strokeWidth={1.4} />
                </g>
                {[[306, 221], [317, 225]].map(([x, y]) => (
                  <path
                    key={x}
                    d={`M${x},${y} C${x - 4},${y + 5} ${x - 3.5},${y + 10} ${x},${y + 11} C${x + 3.5},${y + 10} ${x + 4},${y + 5} ${x},${y} Z`}
                    fill={C.pink}
                    stroke={C.ink}
                    strokeWidth={1.1}
                  />
                ))}
              </g>
            </g>

            {/* the ransom note, left on the cushion where the shoes were */}
            <g transform="rotate(-4 152 222)">
              <g ref={tagRef} className={styles.box} style={{ opacity: 0 }}>
                <rect x="90" y="176" width="124" height="46" rx="5" fill={C.creamLight} stroke={C.ink} strokeWidth={1.6} />
                <rect x="94.5" y="180.5" width="115" height="37" rx="3" fill="none" stroke={C.pink} strokeWidth={1.2} strokeDasharray="0.1 4" strokeLinecap="round" />
                <circle cx="152" cy="176" r="3.2" fill={url('gold')} stroke={C.ink} strokeWidth={1} />
                <text x="152" y="197" textAnchor="middle" fontSize="14" fontWeight="700" fill={C.maroon}>
                  {tagText[0]}
                </text>
                <text x="152" y="214" textAnchor="middle" fontSize="14" fontWeight="700" fill={C.pink}>
                  {tagText[1]}
                </text>
              </g>
            </g>
          </g>
        </svg>
        <span ref={fxRef} className={styles.fx} />
      </span>
      <span className={styles.srOnly} aria-live="polite">
        {announce}
      </span>
    </button>
  );
}
