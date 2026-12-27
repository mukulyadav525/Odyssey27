"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import { pastArtists, pastPhotos } from "@/content/fest";
import { Heading } from "../Heading";
import { Reveal } from "../Reveal";

/**
 * One line that keeps moving sideways. It holds the same list several times over, so the loop never shows,
 * and only the first copy is read out. The movement itself is in home.css.
 */
function Marquee({ children, copies, seconds, back = false }: { children: ReactNode; copies: number; seconds: number; back?: boolean }) {
  return (
    <div className={`marquee ${back ? "marquee-back" : ""}`} style={{ "--copies": copies, "--for": `${seconds}s` } as CSSProperties}>
      {Array.from({ length: copies }, (_, i) => <ul key={i} aria-hidden={i > 0 || undefined}>{children}</ul>)}
    </div>
  );
}

/** Past editions: two lines of names passing each other, and a strip of photos that grow under the pointer. */
export function PastNames() {
  const [paused, setPaused] = useState(false);
  const half = Math.ceil(pastArtists.length / 2);
  const names = (list: string[]) => list.map((name) => <li key={name}>{name}</li>);

  return (
    <section className="h-past">
      <img className="umbrella umbrella-left" src="/img/umbrella.webp" alt="" />
      <img className="umbrella" src="/img/umbrella.webp" alt="" />
      <div className="wrap h-past-head">
        <Heading text="past editions" />
        <button type="button" className="round marquee-stop" onClick={() => setPaused(!paused)} aria-label={paused ? "Play the moving names and photos" : "Pause the moving names and photos"}>
          <svg viewBox="0 0 24 24" aria-hidden>{paused ? <path d="M8 5.500v13l10.500-6.500z" /> : <path d="M8.500 5.500v13M15.500 5.500v13" />}</svg>
        </button>
      </div>
      <div className={`h-past-show ${paused ? "paused" : ""}`}>
        <div className="names">
          <div className="pushed"><Marquee copies={2} seconds={70}>{names(pastArtists.slice(0, half))}</Marquee></div>
          <div className="pushed pushed-back"><Marquee copies={2} seconds={80} back>{names(pastArtists.slice(half))}</Marquee></div>
        </div>
        <div className="photos">
          <Marquee copies={6} seconds={120}>
            {pastPhotos.map((photo) => <li key={photo.src}><div className="stamp"><div><img src={photo.src} alt={photo.alt} loading="lazy" /></div></div></li>)}
          </Marquee>
        </div>
      </div>
      <Reveal className="wrap h-past-foot">
        <p className="big">More than 40,000 people walked in for Odyssey 2024.</p>
        <Link className="btn btn-cream" href="/past-editions">See who came</Link>
      </Reveal>
    </section>
  );
}
