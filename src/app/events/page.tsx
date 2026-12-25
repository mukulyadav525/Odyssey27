import type { Metadata } from "next";
import Link from "next/link";
import { Arch, Page, PageHead } from "@/components/Page";
import { Reveal } from "@/components/Reveal";
import { Word } from "@/components/Word";
import { events } from "@/content/events";
import { categories, countOf } from "@/content/functions";

export const metadata: Metadata = { title: "Events" };

export default function Events() {
  return (
    <Page tint="indigo">
      <PageHead title="events" flank="baraat" sub={`${events.length} of them, behind seven gates.`}>
        <div className="btns">
          <Link className="btn btn-cream" href="/competitions">All competitions</Link>
          <Link className="btn btn-line" href="/workshops">Workshops</Link>
          <Link className="btn btn-line" href="/schedule">By day</Link>
        </div>
      </PageHead>
      <div className="wrap event-grid">
        {categories.map((category, i) => (
          <Reveal key={category.slug} delay={(i % 4) * 60}>
            <Link href={`/events/${category.slug}`} className="event-door tilt">
              <Arch src={category.picture} tone={category.tone} gate={category.gate} />
              <h2><Word text={category.word} still /></h2>
              <p>{category.name}</p>
              <span className={`tag tone-tag tone-${category.tone}`}>{countOf(category)}</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </Page>
  );
}
