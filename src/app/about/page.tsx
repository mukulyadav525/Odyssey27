import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/Page";
import { VenueWalk } from "@/components/pages/VenueWalk";
import { Word } from "@/components/Word";
import { about } from "@/content/fest";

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
      <VenueWalk />
    </Page>
  );
}
