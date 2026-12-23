import { Text, place } from "./design";

// k scales the scalloped border; across and down are the number of notches on each side.
const SIZES = {
  title: { w: 992, h: 368.4, k: 1, first: [35.9, 34.8], step: [37.658, 35.31], across: 25, down: 9, text: 36, textY: 154.4 },
  platinum: { w: 394, h: 362.3, k: 0.8224, first: [30.1, 30.1], step: [32.04, 32.08], across: 11, down: 10, text: 22, textY: 169.3 },
  gold: { w: 268, h: 246.5, k: 0.5594, first: [20.4, 20.5], step: [21.8, 21.81], across: 11, down: 10, text: 22, textY: 115.2 },
  associate: { w: 200, h: 183.9, k: 0.4175, first: [15.2, 15.3], step: [16.27, 16.28], across: 11, down: 10, text: 22, textY: 86 },
};
export type StampSize = keyof typeof SIZES;

/** An empty stamp waiting for a sponsor's logo, or the logo itself. */
export function LogoStamp({ size, x, y, sponsor }: { size: StampSize; x: number; y: number; sponsor?: { name: string; logo: string } }) {
  const { w, h, k, first, step, across, down, text, textY } = SIZES[size];
  const notch = 16.25 * k, deep = 9.9 * k, lip = 2.4 * k, corner = 7.2 * k;
  // One notch, drawn along a side: (a, b) points along the side, (c, d) points into the stamp.
  const cut = (from: number, a: number, b: number, c: number, d: number, x0: number, y0: number) => {
    const at = (along: number, into: number) => `${(x0 + a * along + c * into).toFixed(2)} ${(y0 + b * along + d * into).toFixed(2)}`;
    return `L${at(from - 1.8 * k, 0)}Q${at(from, 0)} ${at(from, lip)}C${at(from, lip + deep)} ${at(from + notch, lip + deep)} ${at(from + notch, lip)}Q${at(from + notch, 0)} ${at(from + notch + 1.8 * k, 0)}`;
  };
  const top = Array.from({ length: across }, (_, i) => first[0] + i * step[0]);
  const side = Array.from({ length: down }, (_, i) => first[1] + i * step[1]);
  const edge = `M${corner} 0${top.map((n) => cut(n, 1, 0, 0, 1, 0, 0)).join("")}L${w - corner} 0Q${w} 0 ${w} ${corner}${side.map((n) => cut(n, 0, 1, -1, 0, w, 0)).join("")}L${w} ${h - corner}Q${w} ${h} ${w - corner} ${h}${top.map((n) => cut(n, -1, 0, 0, -1, w, h)).join("")}L${corner} ${h}Q0 ${h} 0 ${h - corner}${side.map((n) => cut(n, 0, -1, 1, 0, 0, h)).join("")}L0 ${corner}Q0 0 ${corner} 0Z`;
  const frame = (inset: number, width: number) => ({ x: (inset + width / 2) * k, y: (inset + width / 2) * k, width: w - (2 * inset + width) * k, height: h - (2 * inset + width) * k, strokeWidth: width * k, fill: "none" });
  return (
    <li className="at keep stamp" data-rise style={place([x, y, w, h])}>
      <svg className="photo-frame" viewBox={`0 0 ${w} ${h}`} aria-hidden>
        <path d={edge} fill="#a6133a" />
        <rect {...frame(16.9, 31.3)} fill="#fff3dc" stroke="#d12855" />
        <rect {...frame(30.1, 7.2)} stroke="#364d1c" />
      </svg>
      {sponsor
        ? <img className="at picture" style={place([56 * k, 56 * k, w - 112 * k, h - 112 * k])} src={sponsor.logo} alt={sponsor.name} loading="lazy" decoding="async" />
        : <Text at={[0, textY, w]} size={text} line={130} weight={700} align="center" color="#b7859b" className="nowrap">Your logo here</Text>}
    </li>
  );
}
