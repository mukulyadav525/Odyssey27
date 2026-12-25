import type { Metadata } from "next";
import Link from "next/link";
import { Heading } from "@/components/Heading";
import { Arch, Page } from "@/components/Page";
import { Reveal } from "@/components/Reveal";
import { Name } from "@/components/Name";
import { Word } from "@/components/Word";
import { about, venue } from "@/content/fest";

export const metadata: Metadata = { title: "About Odyssey" };

export default function About() {
  return (
    <Page tint="red">
      <div className="wrap about-top">
        <div className="stack">
          <h1 className="page-title"><Word text="about odyssey" /></h1>
          <p className="big">{about.lead}</p>
          <p>{about.body}</p>
          <div className="btns">
            <Link className="btn btn-cream" href="/events">See the events</Link>
            <Link className="btn btn-line" href="/passes">Get a pass</Link>
          </div>
        </div>
        <img src="/img/dancer.webp" alt="Painting of a classical dancer in blue and yellow" />
      </div>
      <dl className="maroon about-numbers">
        {about.numbers.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
      </dl>
      <section className="venue-band"><div className="wrap section venue">
        <Heading text="the venue" />
        <p className="page-sub">Six stops across campus, from the front gate to the last song.</p>
        <ol>
          {venue.map((stop, i) => (
            <li key={stop.name}>
              <Reveal className="venue-stop">
                <Arch src={stop.picture} className={stop.fit === "contain" ? "arch-contain" : ""} />
                <div><h3><Name text={stop.name} /></h3><p>{stop.text}</p></div>
              </Reveal>
              {i < venue.length - 1 && (
                <svg className="venue-path" viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden><path d={i % 2 ? "M100 0C40 90 40 210 100 300" : "M100 0C160 90 160 210 100 300"} /></svg>
              )}
            </li>
          ))}
        </ol>
        <Link className="btn btn-cream" href="/map">Open the campus map</Link>
      </div></section>
    </Page>
  );
}
