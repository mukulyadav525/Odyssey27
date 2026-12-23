import type { Metadata } from "next";
import Link from "next/link";
import { Heading } from "@/components/Heading";
import { Page, PageHead } from "@/components/Page";
import { Reveal } from "@/components/Reveal";
import { growth, pastArtists, pastPhotos } from "@/content/fest";

export const metadata: Metadata = { title: "Past Editions" };

export default function PastEditions() {
  const [headline, ...rest] = pastArtists;
  return (
    <Page tint="plum">
      <PageHead title="past editions" sub="The guest list so far." />
      <div className="past-row wrap">
        {pastPhotos.map((photo, i) => (
          <Reveal key={photo.src} delay={i * 70}>
            <div className="stamp"><img src={photo.src} alt={photo.alt} /></div>
          </Reveal>
        ))}
        <p><strong>40,000+</strong>people at Odyssey 2024</p>
        <p><strong>3,000+</strong>dance and drama participants on record</p>
      </div>
      <section className="cream band they">
        <Heading text="they were here" />
        <ul>
          <li className="they-first">{headline}</li>
          {rest.map((name) => <li key={name}>{name}</li>)}
        </ul>
      </section>
      <section className="wrap section">
        <Heading text="how it grew" />
        <ol className="grew">
          {growth.map((step) => <li key={step.year}><h3>{step.year}</h3><p>{step.text}</p></li>)}
        </ol>
        <div className="btns">
          <Link className="btn btn-cream" href="/aftermovies">Watch the aftermovies</Link>
          <Link className="btn btn-line" href="/gallery">Open the gallery</Link>
        </div>
      </section>
    </Page>
  );
}
