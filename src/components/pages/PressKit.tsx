"use client";

import { useState } from "react";
import { pressColours, pressParagraph } from "@/content/family";
import { wordmark } from "@/lib/wordmark";

function useCopy() {
  const [copied, setCopied] = useState("");
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
    } catch {
      setCopied("failed");
    }
  };
  return [copied, copy] as const;
}

export function CopyParagraph() {
  const [copied, copy] = useCopy();
  return (
    <section className="wrap card cream press-para">
      <h2 className="big">Odyssey in one paragraph</h2>
      <p>{pressParagraph}</p>
      <button type="button" className="btn btn-maroon" onClick={() => copy(pressParagraph)}>{copied === "failed" ? "Select and copy it by hand" : copied ? "Copied" : "Copy"}</button>
    </section>
  );
}

const logo = (colour: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1136 383" fill="${colour}"><path d="${wordmark.top}"/><path d="${wordmark.bottom}"/></svg>`)}`;

export function Logos() {
  return (
    <div className="logos">
      <div className="cream"><img src={logo("#5d1004")} alt="Odyssey logo in maroon" /><a className="btn btn-maroon btn-small" href={logo("#5d1004")} download="odyssey-logo-dark.svg">Download dark SVG</a></div>
      <div className="night"><img src={logo("#fff3dc")} alt="Odyssey logo in cream" /><a className="btn btn-cream btn-small" href={logo("#fff3dc")} download="odyssey-logo-light.svg">Download light SVG</a></div>
    </div>
  );
}

export function Swatches() {
  const [copied, copy] = useCopy();
  return <div className="swatches">{pressColours.map(([name, hex], i) => <button key={hex} type="button" style={{ background: hex, color: i === 2 || i === 3 ? "#5d1004" : "#fbe8cf" }} onClick={() => copy(hex)}><strong>{name}</strong>{copied === hex ? "Copied" : hex}</button>)}</div>;
}
