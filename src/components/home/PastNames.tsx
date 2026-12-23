"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { pastArtists, pastPhotos } from "@/content/fest";
import { prefersStill } from "@/lib/hooks";
import { Heading } from "../Heading";
import { Reveal } from "../Reveal";

const rows = [pastArtists.slice(0, 4), pastArtists.slice(4, 8), pastArtists.slice(8)];

/** Past editions: the names slide sideways as the page scrolls. */
export function PastNames() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = section.current;
    if (!element || prefersStill()) return;
    const lines = [...element.querySelectorAll<HTMLElement>(".names-row")];
    let frame = 0;
    const move = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      if (box.bottom < -200 || box.top > innerHeight + 200) return;
      const passed = (innerHeight - box.top) / (innerHeight + box.height);
      lines.forEach((line, i) => {
        const spare = Math.max(line.scrollWidth - innerWidth, innerWidth * 0.12);
        const share = i % 2 ? 1 - passed : passed;
        line.style.transform = `translate3d(${-share * spare}px, 0, 0)`;
      });
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(move); };
    move();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);

  return (
    <section ref={section} className="h-past">
      <img className="umbrella umbrella-left" src="/img/umbrella.webp" alt="" />
      <img className="umbrella" src="/img/umbrella.webp" alt="" />
      <div className="wrap h-past-head">
        <Heading text="past editions" />
        <p>They have all been on our stage.</p>
      </div>
      <div className="names">
        {rows.map((row, i) => (
          <p key={i} className="names-row">{row.map((name) => <span key={name}>{name}</span>)}</p>
        ))}
      </div>
      <div className="wrap h-past-foot">
        <div className="h-photos">
          {pastPhotos.map((photo, i) => (
            <Reveal key={photo.src} delay={i * 70} style={{ "--n": i } as CSSProperties}><div className="stamp"><img src={photo.src} alt={photo.alt} loading="lazy" /></div></Reveal>
          ))}
        </div>
        <Reveal className="stack">
          <p className="big">More than 40,000 people walked in for Odyssey 2024.</p>
          <Link className="btn btn-cream" href="/past-editions">See who came</Link>
        </Reveal>
      </div>
    </section>
  );
}
