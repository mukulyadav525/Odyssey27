"use client";

import Link from "next/link";
import { useState } from "react";
import { pastPhotos } from "@/content/fest";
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
    <section className="wrap card maroon press-para">
      <div><h2>Odyssey in one paragraph</h2><p>{pressParagraph}</p></div>
      <button type="button" className="btn btn-line" onClick={() => copy(pressParagraph)}>{copied === "failed" ? "Select and copy it by hand" : copied ? "Copied" : "Copy"}</button>
    </section>
  );
}

const logo = (colour: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1136 383" fill="${colour}"><path d="${wordmark.top}"/><path d="${wordmark.bottom}"/></svg>`)}`;

export function Logos() {
  return (
    <div className="logos">
      <div className="cream">
        <img className="logos-mark" src={logo("#5d1004")} alt="Odyssey logo in maroon" />
        <div className="logos-foot"><div><h3 className="mid">The logo</h3><p>SVG, light and dark</p></div>
          <div className="btns"><a className="btn btn-maroon" href={logo("#5d1004")} download="odyssey-logo-dark.svg">Dark</a><a className="btn btn-line" href={logo("#fff3dc")} download="odyssey-logo-light.svg">Light</a></div></div>
      </div>
      <div className="night">
        <div className="logos-photos">{pastPhotos.filter((_, i) => i !== 2).map((photo) => <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" />)}</div>
        <div className="logos-foot"><div><h3 className="mid">Photos</h3><p>Credit Odyssey, IIIT-Delhi</p></div><Link className="btn btn-cream" href="/gallery">Open gallery</Link></div>
      </div>
    </div>
  );
}

export function Swatches() {
  const [copied, copy] = useCopy();
  return <div className="swatches">{pressColours.map(([name, hex], i) => <button key={hex} type="button" style={{ background: hex, color: i === 2 || i === 3 ? "#5d1004" : "#fbe8cf" }} onClick={() => copy(hex)}><span className="sr">{name}</span>{copied === hex ? "Copied" : hex}</button>)}</div>;
}
