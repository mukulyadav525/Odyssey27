"use client";

import Link from "next/link";
import { useState } from "react";
import { competitions, flagship } from "@/content/functions";
import { Filters } from "../Filters";
import { Arch, Draft } from "../Page";
import { Word } from "../Word";

const kinds = ["All", "Dance and drama", "Music", "Art", "Games", "Literature", "Food"];

export function CompetitionList() {
  const [kind, setKind] = useState("All");
  const fits = (item: { kind: string }) => kind === "All" || item.kind === kind;
  const rows = competitions.filter(fits);
  return (
    <div className="wrap">
      <Filters label="Show" options={kinds} value={kind} onChange={setKind} />
      <div className="comps" key={kind}>
        {fits(flagship) && (
          <article className="card cream comp-flag">
            <Arch src="/img/dance.webp" />
            <div className="stack">
              <span className="tag">Flagship</span>
              <h2><Word text={flagship.name} still /></h2>
              <p>{flagship.line}</p>
              <dl>
                <div><dt>Team</dt><dd>To be announced</dd></div>
                <div><dt>Prize</dt><dd>To be announced</dd></div>
                <div><dt>Where</dt><dd>{flagship.where}</dd></div>
                <Link className="btn btn-maroon" href="/events/street-dance">Register your crew</Link>
              </dl>
            </div>
          </article>
        )}
        {rows.map((item) => (
          <Link key={item.slug} href={`/events/${item.slug}`} className="comp">
            <Word text={item.name} still />
            <span><strong>{item.kind}</strong>{item.line}</span>
            <span className="btn btn-line btn-small">Details</span>
          </Link>
        ))}
        {!fits(flagship) && rows.length === 0 && <p className="card night">Nothing listed under {kind} yet. The events team is still adding competitions.</p>}
      </div>
      <Draft>Draft list. Final events, rules and prizes come from the events team.</Draft>
    </div>
  );
}
