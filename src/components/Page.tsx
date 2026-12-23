import type { ReactNode } from "react";
import { Entrances } from "./Entrances";
import { Footer, Menu } from "./Frame";
import { place, type At } from "./design";

type Tint = "red" | "plum" | "indigo";

// A page longer than the designed ones repeats the sky, turned over, so that it is never stretched until it blurs.
const TALLEST = 5200;

type PageProps = {
  /** Where the footer begins, which is also the height of the page's own content. */
  end: number;
  tint: Tint;
  /** Height of the sky and top of the line mandala, from the Figma frame. */
  sky: number;
  mandala: number;
  /** Top of each pair of rosettes. `out` is how far they sit off the page (480 or 640). */
  rosettes?: number[];
  out?: 480 | 640;
  rosetteTint?: Tint | "rani";
  skyTint?: Tint | "schedule";
  flank?: "elephants" | "baraat";
  className?: string;
  children: ReactNode;
};

/** The painted sky, mandalas, menu and footer that every page except Home sits on. */
export function Page({ end, tint, sky, mandala, rosettes = [], out = 640, rosetteTint = tint, skyTint = tint, flank, className = "", children }: PageProps) {
  return (
    <div className={`page tint-${tint} ${className}`}>
      <div className="backdrop" aria-hidden>
        {Array.from({ length: Math.ceil(sky / TALLEST) }, (_, n, copies = Math.ceil(sky / TALLEST)) => (
          <img key={n} className={`at sky ${n % 2 ? "sky-over" : ""}`} style={place([0, (n * sky) / copies, undefined, sky / copies])} src={`/img/sky-${skyTint}.webp`} alt="" />
        ))}
        <div className="at line-mandala" style={place([-993, mandala, 3905, 3905])} />
        {rosettes.map((y) => (
          <div key={y}>
            <Wheel at={[960 + out, y, 960, 960]} tint={rosetteTint} />
            <Wheel at={[-out, y - 12, 960, 960]} tint={rosetteTint} back />
          </div>
        ))}
        {flank && <Flank kind={flank} />}
      </div>
      <Menu />
      <main id="content" className="content" style={{ "--end": end } as React.CSSProperties}>{children}</main>
      <Footer />
      <Entrances />
    </div>
  );
}

/** A whole rosette, made of the design's half and its mirror image. It turns slowly, half of it off the page. */
export function Wheel({ at, tint, back = false, className = "" }: { at: At; tint: Tint | "rani"; back?: boolean; className?: string }) {
  const src = `/img/rosette-${tint}.webp`;
  return <div className={`at wheel ${back ? "wheel-back" : ""} ${className}`} style={place(at)} aria-hidden><img src={src} alt="" /><img src={src} alt="" /></div>;
}

/** The pair of elephants or wedding processions on either side of a page title. */
export function Flank({ kind, y }: { kind: "elephants" | "baraat"; y?: number }) {
  const [w, left, right, top]: [number, number, number, number] = kind === "elephants" ? [345, 1, 1574, 194] : [400, -8, 1528, 190];
  const src = `/img/${kind === "elephants" ? "elephant" : "baraat"}.webp`;
  const box = (x: number): At => [x, y ?? top, w, 270];
  return (
    <>
      <img className={`at flank flank-${kind} ${kind === "elephants" ? "flip" : ""}`} style={place(box(left))} src={src} alt="" draggable={false} />
      <img className={`at flank flank-${kind} ${kind === "elephants" ? "" : "flip"}`} style={place(box(right))} src={src} alt="" draggable={false} />
    </>
  );
}
