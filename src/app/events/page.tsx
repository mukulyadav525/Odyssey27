import { HiddenShoe } from "@/components/pages/ShoeGame";
import type { Metadata } from "next";
import Link from "next/link";
import { Arch, Page, PageHead } from "@/components/Page";
import { Reveal } from "@/components/Reveal";
import { Word } from "@/components/Word";
import { categories } from "@/content/functions";

export const metadata: Metadata = { title: "Events" };

export default function Events() {
  return (
    <Page tint="indigo">
      <PageHead title="events" flank="baraat" sub="Over 50 of them, behind seven windows.">
        <div className="btns">
          <Link className="btn btn-cream" href="/competitions">All competitions</Link>
          <Link className="btn btn-line" href="/workshops">Workshops</Link>
          <Link className="btn btn-line" href="/schedule">By day</Link>
        </div>
      </PageHead>
      <HiddenShoe />
      <div className="wrap event-grid">
        {categories.map((category, i) => (
          <Reveal key={category.slug} delay={(i % 4) * 60}>
            <Link href={`/events/${category.slug}`} className="event-door tilt">
              <Arch src={category.picture} />
              <h2><Word text={category.word} still /></h2>
              <p>{category.name}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </Page>
  );
}
