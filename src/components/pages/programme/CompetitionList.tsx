"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { rupees, type FestEvent } from "@/content/events";
import { categories, categoryOf } from "@/content/functions";
import { Filters } from "@/components/Filters";
import { Arch } from "@/components/Page";
import { Name } from "@/components/Name";

export function CompetitionList({ events }: { events: FestEvent[] }) {
  const [kind, setKind] = useState("All");
  // A link such as /competitions#food opens with that filter on.
  useEffect(() => {
    const asked = categories.find((item) => `#${item.slug}` === location.hash);
    if (asked) setKind(asked.kind);
  }, []);
  const fits = (item: { kind: string }) => kind === "All" || item.kind === kind;
  const flagship = events.find((event) => event.slug === "crew-dance-battle");
  const rows = events.filter((item) => item !== flagship && fits(item));
  return (
    <div className="wrap">
      <Filters className="filters-gold" label="Show" options={["All", ...categories.map((item) => item.kind)]} value={kind} onChange={setKind} />
      <div className="comps" key={kind}>
        {flagship && fits(flagship) && (
          <article className="card cream comp-flag">
            <Arch src={categoryOf(flagship).picture} tone="rani" />
            <div className="stack">
              <span className="tag">Flagship</span>
              <h2><Name text={flagship.name} /></h2>
              <p>{flagship.text}</p>
              <dl>
                <div><dt>Team</dt><dd>{flagship.group ?? "To be announced"}</dd></div>
                <div><dt>Prize pool</dt><dd>{flagship.prize ? rupees(flagship.prize) : "To be announced"}</dd></div>
                <div><dt>Where</dt><dd>{flagship.sessions.find((session) => !session.isCancelled)?.venue ?? "To be announced"}</dd></div>
                <Link className="btn btn-maroon" href={`/events/${flagship.slug}#register`}>Register your crew</Link>
              </dl>
            </div>
          </article>
        )}
        {rows.map((item) => (
          <Link key={item.slug} href={`/events/${item.slug}`} className={`comp tone-${categoryOf(item).tone}`}>
            <Name text={item.name} />
            <span><strong>{item.kind}{item.prize ? `, ${rupees(item.prize)} prize pool` : ""}</strong>{item.line}</span>
            <span className="btn btn-line btn-small">Details</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
