/** The scalloped raspberry photo frame from the design. The notches keep their shape at any size. */
export function PhotoFrame({ w, h }: { w: number; h: number }) {
  // One side, from the corner to the corner, with notches of 16.27 cut every 37.35 or so.
  const side = (length: number) => {
    const count = Math.round((length - 87.95) / 37.55);
    const step = (length - 87.95) / count;
    return Array.from({ length: count + 1 }, (_, i) => 35.84 + i * step);
  };
  const across = side(w);
  const down = side(h);
  const top = across.map((x) => `L${x - 1.8} 0C${x - 0.6} 0 ${x} .8 ${x} 2.41C${x} 12.35 ${x + 16.27} 12.35 ${x + 16.27} 2.41C${x + 16.27} .8 ${x + 16.87} 0 ${x + 18.07} 0`).join("");
  const right = down.map((y) => `L${w} ${y - 1.8}C${w} ${y - 0.6} ${w - 0.8} ${y} ${w - 2.41} ${y}C${w - 12.35} ${y} ${w - 12.35} ${y + 16.27} ${w - 2.41} ${y + 16.27}C${w - 0.8} ${y + 16.27} ${w} ${y + 16.87} ${w} ${y + 18.07}`).join("");
  const bottom = [...across].reverse().map((x) => `L${x + 18.07} ${h}C${x + 16.87} ${h} ${x + 16.27} ${h - 0.8} ${x + 16.27} ${h - 2.41}C${x + 16.27} ${h - 12.35} ${x} ${h - 12.35} ${x} ${h - 2.41}C${x} ${h - 0.8} ${x - 0.6} ${h} ${x - 1.8} ${h}`).join("");
  const left = [...down].reverse().map((y) => `L0 ${y + 18.07}C0 ${y + 16.87} .8 ${y + 16.27} 2.41 ${y + 16.27}C12.35 ${y + 16.27} 12.35 ${y} 2.41 ${y}C.8 ${y} 0 ${y - 0.6} 0 ${y - 1.8}`).join("");
  const ring = (gap: number, thick: number, color: string) => (
    <rect x={gap + thick / 2} y={gap + thick / 2} width={w - 2 * gap - thick} height={h - 2 * gap - thick} fill="none" stroke={color} strokeWidth={thick} />
  );
  return (
    <svg className="photo-frame" viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <path fillRule="evenodd" fill="#a6133a" d={`M7.23 0${top}L${w - 7.23} 0Q${w} 0 ${w} 7.23${right}L${w} ${h - 7.23}Q${w} ${h} ${w - 7.23} ${h}${bottom}L7.23 ${h}Q0 ${h} 0 ${h - 7.23}${left}L0 7.23Q0 0 7.23 0ZM18.07 18.07V${h - 18.07}H${w - 18.07}V18.07Z`} />
      {ring(16.9, 31.3, "#d12855")}
      {ring(30.1, 7.2, "#364d1c")}
    </svg>
  );
}
