'use client';

import { useEffect, useId, useRef, type CSSProperties } from 'react';
import styles from './WeddingDhol.module.css';
import { bass, getEngine, treble } from './dholSound';

export type WeddingDholProps = {
  /** Width as px (number) or any CSS length. Height follows. Default 260. */
  size?: number | string;
  /** Set when the dhol sits on a dark (e.g. maroon) section: adds a soft cream rim so it stands out. */
  onDark?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Called on every hit. */
  onPlay?: () => void;
  /** Accessible label for the button. */
  label?: string;
};

const LEAD = 0.06; // seconds between click and sound, so the sticks can swing in
const SWING_MS = 60; // the sticks start moving this long before the sound

/* Band Baaja Odyssey palette */
const C = {
  ink: '#34162A', // outlines: deep aubergine
  maroon: '#7D1A2A',
  cream: '#F6E4C8',
  creamLight: '#FBF0DD',
  pink: '#D2467A', // rani pink
  mustard: '#E1A13A',
  indigo: '#5A3E91',
  stud: '#8C5512',
};
const NOTE_COLORS = [C.maroon, C.pink, C.mustard, C.indigo];

const BODY = 'M100,115 Q200,99 300,115 A30,75 0 0 1 300,265 Q200,281 100,265 Z';
const STRAP = 'M122,124 Q200,-6 280,124';
const FAR_HOOP = 'M300,113 A32,77 0 0 1 300,267';
const DAGGA = 'M0,0 L64,0 Q90,0 92,24';
const ROPE =
  'M306,118 Q214,110 123,130 Q222,129 322,150 Q228,154 134,170 Q230,178 327,190 ' +
  'Q230,202 134,210 Q228,226 322,230 Q222,251 123,250 Q214,270 306,262';

// painted trim bands near each end of the barrel (arcs parallel to the hoops)
const arc = (cx: number) => {
  const x = (cx + 34 * Math.cos(Math.PI * 7 / 18)).toFixed(1); // 70°
  return `M${x},118.6 A34,76 0 0 1 ${x},261.4`;
};
const TRIM_LINES = [arc(110), arc(126), arc(256), arc(272)];
const TRIM_DOTS = [arc(118), arc(264)];

const RINGS = [[286, 147.5], [290, 190], [286, 233]];
const FAR_STUDS = [[316, 123.3], [330.1, 163.7], [330.1, 216.3], [316, 256.7]];
const NEAR_STUDS = [
  [129.1, 190], [120.6, 241.7], [100, 263.1], [79.4, 241.7],
  [70.9, 190], [79.4, 138.3], [100, 116.9], [120.6, 138.3],
];

const note1 = (c: string) =>
  `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="${c}"><ellipse cx="8.6" cy="17" rx="4.4" ry="3.3" transform="rotate(-22 8.6 17)"/><rect x="11.4" y="3.6" width="2" height="13.6" rx="1"/><path d="M12.4 3.6c.6 3 5.4 3.8 4.6 8.8-.5-2.6-2.6-3.7-4.6-4z"/></svg>`;

const note2 = (c: string) =>
  `<svg viewBox="0 0 26 24" width="100%" height="100%" fill="${c}"><ellipse cx="6" cy="18.6" rx="4.1" ry="3.1" transform="rotate(-22 6 18.6)"/><ellipse cx="18.2" cy="16.2" rx="4.1" ry="3.1" transform="rotate(-22 18.2 16.2)"/><rect x="8.8" y="5.8" width="1.9" height="13" rx=".9"/><rect x="21" y="3.2" width="1.9" height="13" rx=".9"/><path d="M8.8 5.2L22.9 2.4v3.2L8.8 8.4z"/></svg>`;

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function strike(el: Element | null, deg: number) {
  el?.animate(
    [
      { transform: 'rotate(0deg)', easing: 'cubic-bezier(.5,0,.9,.5)' },
      { transform: `rotate(${deg}deg)`, offset: 0.3, easing: 'cubic-bezier(.2,.8,.3,1)' },
      { transform: 'rotate(0deg)' },
    ],
    { duration: 200 },
  );
}

export default function WeddingDhol({
  size = 260,
  onDark = false,
  className,
  style,
  onPlay,
  label = 'Play the dhol',
}: WeddingDholProps) {
  // unique gradient ids, so several dhols can live on one page
  const uid = 'wd' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  const fxRef = useRef<HTMLSpanElement>(null);
  const drumRef = useRef<SVGGElement>(null);
  const stickLRef = useRef<SVGGElement>(null);
  const stickRRef = useRef<SVGGElement>(null);
  const flashRef = useRef<SVGEllipseElement>(null);
  const rippleRef = useRef<SVGEllipseElement>(null);
  const sparkRef = useRef<SVGGElement>(null);
  const tasselLRef = useRef<SVGGElement>(null);
  const tasselRRef = useRef<SVGGElement>(null);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, []);

  function later(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, Math.max(0, ms));
    timers.current.add(t);
  }

  function swing() {
    strike(stickLRef.current, 38);
    strike(stickRRef.current, -28);
  }

  function impact() {
    flashRef.current?.animate([{ opacity: 0.45 }, { opacity: 0 }], { duration: 240, easing: 'ease-out' });
    rippleRef.current?.animate(
      [
        { opacity: 0.6, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(1.4)' },
      ],
      { duration: 480, easing: 'cubic-bezier(.2,.7,.3,1)' },
    );
    sparkRef.current?.animate(
      [
        { opacity: 0.9, transform: 'scale(.6)' },
        { opacity: 0, transform: 'scale(1.15)' },
      ],
      { duration: 240, easing: 'ease-out' },
    );
    drumRef.current?.animate(
      [
        { transform: 'scale(1, 1)' },
        { transform: 'scale(1.022, 0.978)', offset: 0.3 },
        { transform: 'scale(1, 1)' },
      ],
      { duration: 200, easing: 'ease-out' },
    );

    if (reducedMotion()) return;

    [tasselLRef.current, tasselRRef.current].forEach((el, i) => {
      const d = (i ? 1 : -1) * (5 + Math.random() * 4);
      el?.animate(
        [
          { transform: 'rotate(0deg)' },
          { transform: `rotate(${d}deg)` },
          { transform: `rotate(${-d * 0.5}deg)` },
          { transform: `rotate(${d * 0.2}deg)` },
          { transform: 'rotate(0deg)' },
        ],
        { duration: 800, easing: 'ease-out' },
      );
    });

    burst();
  }

  function burst() {
    const fx = fxRef.current;
    if (!fx || fx.childElementCount > 12) return;
    const k = (fx.clientWidth || 260) / 260;
    // on maroon, dark notes would vanish: use the light end of the palette
    const colors = onDark ? [C.cream, C.pink, C.mustard] : NOTE_COLORS;

    for (const side of ['l', 'r'] as const) {
      const el = document.createElement('span');
      el.className = styles.particle;
      const color = colors[(Math.random() * colors.length) | 0];
      el.innerHTML = Math.random() < 0.5 ? note1(color) : note2(color);
      const px = (14 + Math.random() * 6) * k;
      el.style.width = el.style.height = `${px}px`;
      el.style.left = `${side === 'l' ? 18 + Math.random() * 10 : 74 + Math.random() * 10}%`;
      el.style.top = `${side === 'l' ? 34 + Math.random() * 14 : 24 + Math.random() * 12}%`;
      fx.appendChild(el);

      const dx = (side === 'l' ? -1 : 1) * (6 + Math.random() * 24) * k;
      const dy = -(45 + Math.random() * 40) * k;
      const r = Math.random() * 30 - 15;
      const anim = el.animate(
        [
          { transform: 'translate(-50%, -50%) scale(.6)', opacity: 0 },
          {
            transform: `translate(calc(-50% + ${dx * 0.3}px), calc(-50% + ${dy * 0.3}px)) scale(1) rotate(${r * 0.3}deg)`,
            opacity: 0.9,
            offset: 0.25,
          },
          {
            transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.9) rotate(${r}deg)`,
            opacity: 0,
          },
        ],
        { duration: 1100 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' },
      );
      anim.onfinish = () => el.remove();
    }
  }

  function play() {
    const eng = getEngine();
    const vel = 0.92 + Math.random() * 0.12; // tiny variation so repeated hits sound alive
    let ms = LEAD * 1000;
    if (eng) {
      const when = eng.ctx.currentTime + LEAD;
      bass(eng, when, vel);
      treble(eng, when, vel * 0.85);
      ms += (eng.ctx.outputLatency || eng.ctx.baseLatency || 0) * 1000;
    }
    later(swing, ms - SWING_MS);
    later(impact, ms);
    onPlay?.();
  }

  const rootClass = [styles.root, onDark && styles.onDark, className].filter(Boolean).join(' ');

  return (
    <button type="button" aria-label={label} onClick={play} className={rootClass} style={{ width: size, ...style }}>
      <span className={styles.art}>
        <svg
          className={styles.svg}
          viewBox="0 30 400 310"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id={id('body')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5C1322" />
              <stop offset=".15" stopColor="#A3303F" />
              <stop offset=".33" stopColor="#8B2233" />
              <stop offset=".72" stopColor="#6C1828" />
              <stop offset="1" stopColor="#470E1B" />
            </linearGradient>
            <linearGradient id={id('gold')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#F7D27A" />
              <stop offset=".5" stopColor={C.mustard} />
              <stop offset="1" stopColor="#A8681C" />
            </linearGradient>
            <radialGradient id={id('skin')} cx=".4" cy=".36" r=".75">
              <stop offset="0" stopColor={C.creamLight} />
              <stop offset=".65" stopColor="#F2E0C3" />
              <stop offset="1" stopColor="#DCC199" />
            </radialGradient>
            <radialGradient id={id('pomA')} cx=".35" cy=".32" r=".8">
              <stop offset="0" stopColor="#FFB760" />
              <stop offset="1" stopColor="#DE6E1A" />
            </radialGradient>
            <radialGradient id={id('pomB')} cx=".35" cy=".32" r=".8">
              <stop offset="0" stopColor="#F38CB0" />
              <stop offset="1" stopColor="#BE356A" />
            </radialGradient>
            <radialGradient id={id('shadow')}>
              <stop offset="0" stopColor={onDark ? '#000' : C.ink} stopOpacity={onDark ? '.35' : '.22'} />
              <stop offset="1" stopColor={onDark ? '#000' : C.ink} stopOpacity="0" />
            </radialGradient>
            {/* on maroon: a thin cream rim so the maroon barrel doesn't sink into the background */}
            <filter id={id('rim')} filterUnits="userSpaceOnUse" x="-20" y="10" width="440" height="340">
              <feMorphology in="SourceAlpha" operator="dilate" radius="1.4" result="grown" />
              <feFlood floodColor={C.cream} floodOpacity="0.9" />
              <feComposite in2="grown" operator="in" result="rim" />
              <feMerge>
                <feMergeNode in="rim" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <ellipse cx="205" cy="330" rx="135" ry="11" fill={url('shadow')} />

          <g filter={onDark ? url('rim') : undefined}>
          <g ref={drumRef} className={styles.drum}>
            {/* neck strap: rani pink with cream embroidery */}
            <g fill="none" strokeLinecap="round">
              <path d={STRAP} stroke={C.ink} strokeWidth={17} />
              <path d={STRAP} stroke={C.pink} strokeWidth={14} />
              <path d={STRAP} stroke={C.cream} strokeWidth={2.4} strokeDasharray="0.1 7" />
            </g>

            {/* barrel */}
            <path d={BODY} fill={url('body')} />
            <g fill="none" stroke={C.cream} strokeLinecap="round">
              {TRIM_LINES.map((d) => (
                <path key={d} d={d} strokeWidth={1.3} strokeOpacity={0.75} />
              ))}
              {TRIM_DOTS.map((d) => (
                <path key={d} d={d} strokeWidth={3.4} strokeDasharray="0.1 7.5" strokeOpacity={0.9} />
              ))}
            </g>
            <path
              d="M150,122 Q205,111 258,118"
              fill="none"
              stroke="#fff"
              strokeOpacity={0.18}
              strokeWidth={5}
              strokeLinecap="round"
            />
            <path d={BODY} fill="none" stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />

            {/* cream rope lacing + gold tuning rings */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={ROPE} stroke="#2A0E16" strokeOpacity={0.6} strokeWidth={4.4} />
              <path d={ROPE} stroke="#F1DCB9" strokeWidth={2.4} />
            </g>
            <g fill="none">
              {RINGS.map(([x, y]) => (
                <g key={`${x}-${y}`}>
                  <ellipse cx={x} cy={y} rx={3.6} ry={7} stroke={C.ink} strokeWidth={4.2} />
                  <ellipse cx={x} cy={y} rx={3.6} ry={7} stroke="#EDC46A" strokeWidth={2.2} />
                </g>
              ))}
            </g>

            {/* far (treble) hoop */}
            <g fill="none" strokeLinecap="round">
              <path d={FAR_HOOP} stroke={C.ink} strokeWidth={11} />
              <path d={FAR_HOOP} stroke={url('gold')} strokeWidth={8} />
              <path d="M311,118 A32,77 0 0 1 331,170" stroke="#FFF1C9" strokeOpacity={0.8} strokeWidth={1.6} />
            </g>
            <g fill={C.stud}>
              {FAR_STUDS.map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} />
              ))}
            </g>

            {/* near (bass) head */}
            <ellipse cx="100" cy="190" rx="34.5" ry="79.5" fill={C.ink} />
            <ellipse cx="100" cy="190" rx="33" ry="78" fill={url('gold')} />
            <path
              d="M82,132.4 A29.1,73.1 0 0 1 95.9,117.6"
              fill="none"
              stroke="#FFF1C9"
              strokeOpacity={0.85}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <g fill={C.stud}>
              {NEAR_STUDS.map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r={1.8} />
              ))}
            </g>
            <ellipse cx="100" cy="190" rx="24" ry="67" fill={url('skin')} />
            <ellipse ref={flashRef} cx="100" cy="190" rx="24" ry="67" fill="#fff" opacity={0} />
            <ellipse cx="100" cy="190" rx="24" ry="67" fill="none" stroke={C.ink} strokeWidth={2} />
            <ellipse cx="90" cy="150" rx="3" ry="11" fill="#fff" opacity={0.45} transform="rotate(12 90 150)" />
            <ellipse
              ref={rippleRef}
              className={styles.centered}
              cx="100"
              cy="190"
              rx="24"
              ry="67"
              fill="none"
              stroke="#fff"
              strokeWidth={2.5}
              opacity={0}
            />

            {/* tassels (phumman): saffron and rani pink */}
            <g transform="translate(116,265)">
              <g ref={tasselLRef} className={styles.pivot}>
                <path d="M0,0 Q-6,13 -3,27" fill="none" stroke={C.ink} strokeWidth={1.8} strokeLinecap="round" />
                <circle cx="-3" cy="40" r="9" fill={url('pomA')} stroke={C.ink} strokeWidth={1.4} />
                <circle cx="-3" cy="28" r="3.4" fill={url('gold')} stroke={C.ink} strokeWidth={1.2} />
              </g>
            </g>
            <g transform="translate(298,266)">
              <g ref={tasselRRef} className={styles.pivot}>
                <path d="M0,0 Q6,13 3,27" fill="none" stroke={C.ink} strokeWidth={1.8} strokeLinecap="round" />
                <circle cx="3" cy="40" r="9" fill={url('pomB')} stroke={C.ink} strokeWidth={1.4} />
                <circle cx="3" cy="28" r="3.4" fill={url('gold')} stroke={C.ink} strokeWidth={1.2} />
              </g>
            </g>

            {/* small flick of light on treble hits */}
            <g transform="translate(334,124)">
              <g ref={sparkRef} className={styles.centered} opacity={0} fill="none" strokeLinecap="round">
                <path d="M5,-5 L12,-12 M9,3 L18,4 M-1,-9 L0,-18" stroke="#FBE3B0" strokeWidth={2.2} />
              </g>
            </g>
          </g>

          {/* dagga: the thick, hooked bass stick */}
          <g transform="translate(30,74)">
            <g className={`${styles.pivot} ${styles.floatL}`}>
              <g transform="rotate(-6)">
                <g ref={stickLRef} className={styles.pivot}>
                  <path d={DAGGA} fill="none" stroke={C.ink} strokeWidth={11.5} strokeLinecap="round" strokeLinejoin="round" />
                  <path d={DAGGA} fill="none" stroke="#6E3F20" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M30,-2 L62,-2 Q80,-2 86,10" fill="none" stroke="#9C6A42" strokeWidth={1.6} strokeLinecap="round" />
                  <path d="M3,0 L25,0" stroke={C.pink} strokeWidth={9} />
                  <path d="M5,0 L25,0" stroke={C.cream} strokeWidth={9} strokeDasharray="1.4 3.2" />
                </g>
              </g>
            </g>
          </g>

          {/* tilli: the thin cane treble stick */}
          <g transform="translate(382,52)">
            <g className={`${styles.pivot} ${styles.floatR}`}>
              <g transform="rotate(152)">
                <g ref={stickRRef} className={styles.pivot}>
                  <path d="M0,0 L108,0" stroke={C.ink} strokeWidth={6.5} strokeLinecap="round" />
                  <path d="M0,0 L108,0" stroke="#E2C185" strokeWidth={4.5} strokeLinecap="round" />
                  <path d="M40,-2.2 L40,2.2 M76,-2.2 L76,2.2" stroke="#A88242" strokeWidth={1.3} />
                  <path d="M2,0 L22,0" stroke={C.pink} strokeWidth={4.5} />
                  <path d="M4,0 L22,0" stroke={C.cream} strokeWidth={4.5} strokeDasharray="1.2 2.8" />
                </g>
              </g>
            </g>
          </g>
          </g>
        </svg>
        <span ref={fxRef} className={styles.fx} />
      </span>
    </button>
  );
}
