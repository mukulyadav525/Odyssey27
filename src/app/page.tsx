import { PopupCard } from "@/components/PopupCard";
import { EventsWalk } from "@/components/home/EventsWalk";
import { Hero } from "@/components/home/Hero";
import { PastNames } from "@/components/home/PastNames";
import { Heading } from "@/components/Heading";
import { ShoeGame } from "@/components/pages/ShoeGame";
import { Reveal } from "@/components/Reveal";
import { about } from "@/content/fest";

export default function Home() {
  return (
    <main className="home">
      <Hero />

      <section className="h-about">
        <div className="wrap h-about-grid">
          <div className="stack">
            <Heading text="about odyssey" />
            <Reveal><p className="h-body">{about.home}</p><p className="h-body">{about.baraat}</p></Reveal>
          </div>
          <Reveal className="h-dancer">
            <img className="h-dancer-panel" src="/img/mandala-panel.webp" alt="" loading="lazy" />
            <img className="h-dancer-figure" src="/img/dancer.webp" alt="Painting of a classical dancer in blue and yellow" loading="lazy" />
          </Reveal>
        </div>
        <ShoeGame />
      </section>
      <EventsWalk />
      <PastNames />
      <section className="h-inside">
        <Heading text="step inside" />
        <PopupCard />
      </section>
    </main>
  );
}
