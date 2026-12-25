import Link from "next/link";
import type { CSSProperties } from "react";
import { pastArtists, pastPhotos } from "@/content/fest";
import { Heading } from "../Heading";
import { Reveal } from "../Reveal";

const rows = [pastArtists.slice(0, 4), pastArtists.slice(4, 8), pastArtists.slice(8)];

/** Past editions: three rows of names run past each other, and the photos grow under the pointer. */
export function PastNames() {
  return (
    <section className="h-past">
      <img className="umbrella umbrella-left" src="/img/umbrella.webp" alt="" />
      <img className="umbrella" src="/img/umbrella.webp" alt="" />
      <div className="wrap h-past-head">
        <Heading text="past editions" />
      </div>
      <div className="names">
        {rows.map((row, i) => (
          <div key={i} className="names-row">
            {/* The row is laid twice, so it can run on without a gap. */}
            {[0, 1].map((copy) => <p key={copy} aria-hidden={copy === 1}>{[...row, ...row].map((name, n) => <span key={n} aria-hidden={n >= row.length}>{name}</span>)}</p>)}
          </div>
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
