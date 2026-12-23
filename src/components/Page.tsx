import type { ReactNode } from "react";
import { Word } from "./Word";

type Tint = "red" | "plum" | "indigo";

/** The painted sky, mandalas and rooftops that every page except Home sits on. */
export function Page({ tint, children, className = "" }: { tint: Tint; children: ReactNode; className?: string }) {
  const sky = { red: "sky", plum: "sky-plum", indigo: "sky-indigo" }[tint];
  return (
    <main className={`page tint-${tint} ${className}`}>
      <div className="page-bg" aria-hidden>
        <img className="page-sky" src={`/img/${sky}.webp`} alt="" />
        <div className="page-lines" />
        <img className="rosette rosette-l" src={`/img/rosette-${tint}.webp`} alt="" />
        <img className="rosette rosette-r" src={`/img/rosette-${tint}.webp`} alt="" />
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
      <h1 className="page-title"><Word text={title} /></h1>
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

/** An event picture inside the jharokha window frame. */
export function Arch({ src, alt = "", className = "" }: { src: string; alt?: string; className?: string }) {
  return (
    <div className={`arch ${className}`}>
      <img className="arch-pic" src={src} alt={alt} loading="lazy" />
      <img className="arch-frame" src="/img/arch.webp" alt="" loading="lazy" />
    </div>
  );
}
