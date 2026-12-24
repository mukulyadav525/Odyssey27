"use client";

import { useId, useState } from "react";
import { wedding } from "@/content/fest";

const C = {
  ink: '#34162A',
  maroon: '#7D1A2A',
  cream: '#F6E4C8',
  creamLight: '#FBF0DD',
  pink: '#D2467A',
  mustard: '#E1A13A',
  indigo: '#5A3E91',
  stud: '#8C5512',
};


const BODY = 'M100,115 Q200,99 300,115 A30,75 0 0 1 300,265 Q200,281 100,265 Z';
const STRAP = 'M122,124 Q200,-6 280,124';
const FAR_HOOP = 'M300,113 A32,77 0 0 1 300,267';
const DAGGA = 'M0,0 L64,0 Q90,0 92,24';
const ROPE =
  'M306,118 Q214,110 123,130 Q222,129 322,150 Q228,154 134,170 Q230,178 327,190 ' +
  'Q230,202 134,210 Q228,226 322,230 Q222,251 123,250 Q214,270 306,262';


const arc = (cx: number) => {
  const x = (cx + 34 * Math.cos(Math.PI * 7 / 18)).toFixed(1);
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

export function Dhol() {
  const [hits, setHits] = useState(0);
  const uid = 'wd' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  return (
    <button type="button" className="dhol" onClick={() => setHits(count => count + 1)}>
      <span key={hits} className={hits ? "strike" : undefined}>
        <svg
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
              <stop offset="0" stopColor={C.ink} stopOpacity={'.22'} />
              <stop offset="1" stopColor={C.ink} stopOpacity="0" />
            </radialGradient>
          </defs>

          <ellipse cx="205" cy="330" rx="135" ry="11" fill={url('shadow')} />

          <g>
          <g>
            <g fill="none" strokeLinecap="round">
              <path d={STRAP} stroke={C.ink} strokeWidth={17} />
              <path d={STRAP} stroke={C.pink} strokeWidth={14} />
              <path d={STRAP} stroke={C.cream} strokeWidth={2.4} strokeDasharray="0.1 7" />
            </g>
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
            <ellipse cx="100" cy="190" rx="24" ry="67" fill="none" stroke={C.ink} strokeWidth={2} />
            <ellipse cx="90" cy="150" rx="3" ry="11" fill="#fff" opacity={0.45} transform="rotate(12 90 150)" />
            <g transform="translate(116,265)">
              <g>
                <path d="M0,0 Q-6,13 -3,27" fill="none" stroke={C.ink} strokeWidth={1.8} strokeLinecap="round" />
                <circle cx="-3" cy="40" r="9" fill={url('pomA')} stroke={C.ink} strokeWidth={1.4} />
                <circle cx="-3" cy="28" r="3.4" fill={url('gold')} stroke={C.ink} strokeWidth={1.2} />
              </g>
            </g>
            <g transform="translate(298,266)">
              <g>
                <path d="M0,0 Q6,13 3,27" fill="none" stroke={C.ink} strokeWidth={1.8} strokeLinecap="round" />
                <circle cx="3" cy="40" r="9" fill={url('pomB')} stroke={C.ink} strokeWidth={1.4} />
                <circle cx="3" cy="28" r="3.4" fill={url('gold')} stroke={C.ink} strokeWidth={1.2} />
              </g>
            </g>
          </g>
          <g transform="translate(30,74)">
            <g className="stick-left">
              <g transform="rotate(-6)">
                <g>
                  <path d={DAGGA} fill="none" stroke={C.ink} strokeWidth={11.5} strokeLinecap="round" strokeLinejoin="round" />
                  <path d={DAGGA} fill="none" stroke="#6E3F20" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M30,-2 L62,-2 Q80,-2 86,10" fill="none" stroke="#9C6A42" strokeWidth={1.6} strokeLinecap="round" />
                  <path d="M3,0 L25,0" stroke={C.pink} strokeWidth={9} />
                  <path d="M5,0 L25,0" stroke={C.cream} strokeWidth={9} strokeDasharray="1.4 3.2" />
                </g>
              </g>
            </g>
          </g>
          <g transform="translate(382,52)">
            <g className="stick-right">
              <g transform="rotate(152)">
                <g>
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
      </span>
      {wedding.dhol}
    </button>
  );
}
