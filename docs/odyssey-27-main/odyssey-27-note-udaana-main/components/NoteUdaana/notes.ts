// Rupee notes drawn as SVG, in the colours, proportions and layout of the
// Mahatma Gandhi New Series: denomination numerals in Latin and Devanagari,
// the windowed thread, the watermark window, angular bleed lines and fine
// guilloche print. Deliberately left out: the portrait, the Reserve Bank
// name, the emblem, signatures and serial numbers, so it can never pass for
// (or be printed as) a real note.

export type Denomination = 10 | 20 | 50 | 100 | 200 | 500;

type Scheme = {
  paper: string; // main tint
  deep: string; // print colour
  light: string; // pale areas (centre, watermark window)
  edge: string; // colour of the stack's edges
  thread: string; // windowed security thread
};

export const SCHEMES: Record<Denomination, Scheme> = {
  10: { paper: '#C9A07C', deep: '#5E3A22', light: '#EADACB', edge: '#B08463', thread: '#3F7A68' },
  20: { paper: '#CFCF7A', deep: '#4F5316', light: '#EEEDC6', edge: '#B4B45E', thread: '#3F7A68' },
  50: { paper: '#90CBD8', deep: '#18566A', light: '#D8EFF4', edge: '#72B2C1', thread: '#3F6E8A' },
  100: { paper: '#BCAADF', deep: '#47357F', light: '#E8E1F6', edge: '#9F8EC8', thread: '#3F7A68' },
  200: { paper: '#F2BC50', deep: '#7A4704', light: '#FBE6B6', edge: '#D9A035', thread: '#3F7A68' },
  500: { paper: '#BFBCA5', deep: '#434236', light: '#E7E5D9', edge: '#A3A08A', thread: '#3F7A68' },
};

export const isDenomination = (d: number): d is Denomination => d in SCHEMES;

/** Note size in drawing units (real notes are about 2.2 : 1). */
export const NOTE_W = 132;
export const NOTE_H = 60;

const SANS = 'Arial, Helvetica, sans-serif';
const DEVA = "'Nirmala UI', Mangal, 'Noto Sans Devanagari', sans-serif";
const DEVA_DIGITS = '०१२३४५६७८९';
const deva = (n: number) => String(n).replace(/\d/g, (d) => DEVA_DIGITS[Number(d)]);

// fine wavy lines crossing each other, like the guilloche print on a note
const wave = (y: number, amp: number) => `M3,${y}q3,${amp} 6,0${'t6,0'.repeat(20)}`;
const mesh = (ys: number[]) => ys.map((y) => wave(y, -1.5) + wave(y, 1.5)).join('');

const paper = (c: Scheme) => `<rect x=".5" y=".5" width="131" height="59" rx="1.8" fill="${c.paper}"/>`;
const borders = (c: Scheme) =>
  `<rect x="3" y="3" width="126" height="54" rx="1" fill="none" stroke="${c.deep}" stroke-width=".5" opacity=".3"/>` +
  `<rect x=".5" y=".5" width="131" height="59" rx="1.8" fill="none" stroke="${c.deep}" stroke-width=".8" opacity=".6"/>`;

function front(d: Denomination, c: Scheme) {
  const rosette = Array.from(
    { length: 12 },
    (_, i) => `<ellipse cx="60" cy="30" rx="14" ry="5" transform="rotate(${i * 15} 60 30)"/>`,
  ).join('');
  return (
    paper(c) +
    `<path d="${mesh([9, 17, 25, 33, 41, 49])}" fill="none" stroke="${c.deep}" stroke-width=".45" opacity=".16"/>` +
    // the centre medallion (where a real note has its portrait)
    `<ellipse cx="60" cy="30" rx="30" ry="24" fill="${c.light}" opacity=".5"/>` +
    `<g fill="none" stroke="${c.deep}" stroke-width=".45" opacity=".4">${rosette}</g>` +
    `<circle cx="60" cy="30" r="16" fill="none" stroke="${c.deep}" stroke-width=".6" opacity=".45"/>` +
    `<circle cx="60" cy="30" r="18.5" fill="none" stroke="${c.deep}" stroke-width=".5" stroke-dasharray="1 1.1" opacity=".35"/>` +
    // watermark window and windowed thread
    `<ellipse cx="112" cy="27" rx="10.5" ry="13.5" fill="${c.light}" opacity=".95"/>` +
    `<line x1="88" y1="1" x2="88" y2="59" stroke="${c.thread}" stroke-width="1.8" stroke-dasharray="3.2 2.4" opacity=".85"/>` +
    // micro-lettering and the angular bleed lines at both edges
    `<path d="M34,6.5H84M38,9.5H80M34,53.5H80" stroke="${c.deep}" stroke-width=".7" stroke-dasharray=".9 .6" opacity=".5"/>` +
    `<path d="M2,27l3.4,-2M2,31l3.4,-2M2,35l3.4,-2M2,39l3.4,-2M126.6,27l3.4,-2M126.6,31l3.4,-2M126.6,35l3.4,-2M126.6,39l3.4,-2" stroke="${c.deep}" stroke-width=".9" opacity=".65"/>` +
    `<text x="6.5" y="14" font-family="${SANS}" font-size="9" font-weight="700" fill="${c.deep}">${d}</text>` +
    `<text x="6.5" y="22.5" font-family="${DEVA}" font-size="6.5" font-weight="700" fill="${c.deep}" opacity=".8">${deva(d)}</text>` +
    `<text x="127" y="10" text-anchor="end" font-family="${DEVA}" font-size="5.5" font-weight="700" fill="${c.deep}" opacity=".7">₹${deva(d)}</text>` +
    `<text x="127.5" y="54.5" text-anchor="end" font-family="${SANS}" font-size="12.5" font-weight="700" fill="${c.deep}">₹${d}</text>` +
    borders(c)
  );
}

function back(d: Denomination, c: Scheme) {
  // an abstract monument vignette: two rows of arches
  let arches = '';
  for (let i = 0; i < 8; i++) arches += `M${36 + i * 8.5},43v-6a3.5,3.5 0 0 1 7,0v6`;
  for (let i = 0; i < 10; i++) arches += `M${37.5 + i * 6.6},31v-3.5a2.5,2.5 0 0 1 5,0v3.5`;
  return (
    paper(c) +
    `<path d="${mesh([8, 16, 50])}" fill="none" stroke="${c.deep}" stroke-width=".45" opacity=".16"/>` +
    `<rect x="32" y="15" width="74" height="31" rx="3" fill="${c.light}" opacity=".7"/>` +
    `<path d="${arches}M34,43.5H104M34,31.5H104M38,21.5H100" fill="none" stroke="${c.deep}" stroke-width=".6" opacity=".55"/>` +
    `<text x="17" y="37" text-anchor="middle" font-family="${SANS}" font-size="${d >= 100 ? 14 : 17}" font-weight="700" fill="none" stroke="${c.deep}" stroke-width=".7">${d}</text>` +
    `<text x="127.5" y="11" text-anchor="end" font-family="${SANS}" font-size="8" font-weight="700" fill="${c.deep}">₹${d}</text>` +
    `<path d="M34,53H96" stroke="${c.deep}" stroke-width=".7" stroke-dasharray=".9 .6" opacity=".5"/>` +
    borders(c)
  );
}

/** A note face as an SVG data URL, for <img> and SVG <image>. */
export function noteImage(d: Denomination, face: 'front' | 'back') {
  const c = SCHEMES[d];
  const body = face === 'front' ? front(d, c) : back(d, c);
  return (
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${NOTE_W} ${NOTE_H}">${body}</svg>`)
  );
}
