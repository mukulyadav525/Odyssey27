import { ArtistLineup, HomeAnnouncements } from "@/components/pages/FestivalUpdates";
import Link from "next/link";
import { EventsWalk } from "@/components/home/EventsWalk";
import { Hero } from "@/components/home/Hero";
import { PastNames } from "@/components/home/PastNames";
import { Heading } from "@/components/Heading";
import { Rooftops } from "@/components/Page";
import { PopupCard } from "@/components/PopupCard";
import { Reveal } from "@/components/Reveal";
import { Typed } from "@/components/Typed";
import { about } from "@/content/fest";

export default function Home() {
  return (
    <main className="home">
      <Hero />
      <HomeAnnouncements />

      <section className="h-about">
        <div className="wrap h-about-grid">
          <div className="stack">
            <Heading text="about odyssey" />
            <Reveal><p className="h-lead"><Typed text={about.lead} /></p></Reveal>
            <Reveal delay={80}><p className="h-body">{about.home}</p></Reveal>
            <Reveal delay={140} className="btns">
              <Link className="btn btn-rani btn-big" href="/passes">Get your pass</Link>
              <Link className="text-link" href="/about">More about Odyssey</Link>
            </Reveal>
          </div>
          <Reveal className="h-dancer">
            <img className="h-dancer-panel" src="/img/mandala-panel.webp" alt="" loading="lazy" />
            <img className="h-dancer-figure" src="/img/dancer.webp" alt="Painting of a classical dancer in blue and yellow" loading="lazy" />
          </Reveal>
        </div>
        <dl className="wrap h-numbers">
          {about.numbers.map((item, i) => (
            <Reveal key={item.label} delay={i * 80}><dt>{item.label}</dt><dd>{item.value}</dd></Reveal>
          ))}
        </dl>
        <img className="h-band" src="/img/band.webp" alt="Painted wedding band of musicians and dancers" loading="lazy" />
      </section>

      <PastNames />
      <ArtistLineup compact />
      <EventsWalk />

      <section className="h-inside">
        <div className="wrap h-inside-head">
          <Heading text="step inside" />
          <p>Every page of the wedding, inside one pop-up card. Turn it to find your room.</p>
        </div>
        <PopupCard />
        <Rooftops />
      </section>
    </main>
  );
}
