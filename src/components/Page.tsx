import type { ReactNode } from "react";
import { Word } from "./Word";

type Tint = "red" | "plum" | "indigo";

/** The painted sky, mandalas and rooftops that every page except Home sits on. `long` adds a second pair of rosettes further down. */
export function Page({ tint, rosettes = tint, long = false, children, className = "" }: { tint: Tint; rosettes?: Tint; long?: boolean; children: ReactNode; className?: string }) {
  return (
    <main className={`page tint-${tint} ${className}`}>
      <div className="page-bg" aria-hidden>
        <img className="page-sky" src={`/img/sky-${tint}.webp`} alt="" />
        <div className="page-lines" />
        {(long ? ["", "rosette-low"] : [""]).map((low) => ["rosette-l", "rosette-r"].map((side) => (
          <img key={side + low} className={`rosette ${side} ${low}`} src={`/img/rosette-${rosettes}.webp`} alt="" />
        )))}
      </div>
      {children}
      <Rooftops />
    </main>
  );
}

export function Rooftops() {
  return (
    <div className="rooftops" aria-hidden>
      <img src="/img/roofs.webp" alt="" loading="lazy" />
      <div className="swirl" />
    </div>
  );
}

type HeadProps = {
  title: string;
  sub?: ReactNode;
  align?: "centre" | "left";
  flank?: "elephants" | "baraat";
  children?: ReactNode;
  tag?: string;
};

export function PageHead({ title, sub, align = "centre", flank, children, tag }: HeadProps) {
  return (
    <header className={`page-head head-${align}`}>
      {flank && (
        <>
          <img className={`flank flank-l flank-${flank}`} src={`/img/${flank === "elephants" ? "elephant" : "baraat"}.webp`} alt="" />
          <img className={`flank flank-r flank-${flank}`} src={`/img/${flank === "elephants" ? "elephant" : "baraat"}.webp`} alt="" />
        </>
      )}
      <h1 className={`page-title ${/^\S{12,}$/.test(title) ? "long-title" : ""}`}><Word text={title} /></h1>
      {tag && <Draft>{tag}</Draft>}
      {sub && <p className="page-sub">{sub}</p>}
      {children}
    </header>
  );
}

/** A small label for anything that is still a draft, a sample or waiting on the team. */
export function Draft({ children }: { children: ReactNode }) {
  return <p className="draft">{children}</p>;
}

/** The orange line of a gate. Its cut-outs are the `gate-1` to `gate-3` classes. */
export const gateLine = (gate: 1 | 2 | 3) => `/img/arch-line${gate === 1 ? "" : `-${gate}`}.webp`;

/** An event picture inside the jharokha gate. `tone` colours the gate; without it the gate is the design's violet. */
export function Arch({ src, alt = "", className = "", tone = "", gate = 1 }: { src: string; alt?: string; className?: string; tone?: string; gate?: 1 | 2 | 3 }) {
  return (
    <div className={`arch gate-${gate} ${tone && `tone-${tone}`} ${className}`}>
      <img className="arch-pic" src={src} alt={alt} loading="lazy" />
      <img className="arch-frame" src={gateLine(gate)} alt="" loading="lazy" />
    </div>
  );
}
