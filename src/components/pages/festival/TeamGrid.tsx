"use client";

import { useEffect, useState } from "react";
import { team } from "@/content/family";
import { Word } from "@/components/Word";

/** Which teams share a row, as on the design team's page. */
const ROWS = [
  ["Convenors", "Treasurer"],
  ["Logistics", "Web Development"],
  ["Operations", "Security"],
  ["Events"],
  ["Public Relations", "Design"],
  ["Ambience"],
  ["Coverage", "Sponsorship"],
];
const teamRows = ROWS.map((names) => team.filter((item) => names.includes(item.team)));
const orderedTeams = teamRows.flat();
const idOf = (name: string) => `team-${name.toLowerCase().replaceAll(" ", "-")}`;

/** The family portraits. The buttons walk down to a team and light up as it comes into view. */
export function TeamGrid() {
  const [current, setCurrent] = useState("Convenors");

  useEffect(() => {
    const read = () => {
      const line = innerHeight * 0.45;
      const above = orderedTeams.map(({ team: name }) => ({
        name,
        top: document.getElementById(idOf(name))?.getBoundingClientRect().top ?? Infinity,
      })).filter(({ top }) => top < line);
      const visibleRow = above.at(-1);
      const row = visibleRow ? above.filter(({ top }) => top === visibleRow.top).map(({ name }) => name) : ROWS[0];
      // Teams side by side are passed together, so a team that was picked stays lit while its row is in view.
      setCurrent((before) => (row.includes(before) ? before : row[0]));
    };
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);

  return (
    <div className="family">
      <nav className="pills filters" aria-label="Teams">
        {orderedTeams.map((item) => <a key={item.team} className="pill" href={`#${idOf(item.team)}`} aria-current={item.team === current ? "true" : undefined} onClick={() => setTimeout(() => setCurrent(item.team), 1200)}>{item.team}</a>)}
      </nav>
      {teamRows.map((row, i) => (
        <div key={ROWS[i][0]} className={`family-row ${i === 0 ? "family-heads" : ""}`}>
          {row.map((item) => (
            <section key={item.team} id={idOf(item.team)} aria-label={item.team}>
              {i > 0 && <h2>{item.team}</h2>}
              <div className="people">
                {item.people.map((person) => (
                  <figure key={person.name}>
                    <div className="arch person">
                      <img className="arch-pic" src={person.photo ?? "/img/sky.webp"} alt={person.photo ? person.name : ""} loading="lazy" />
                      {!person.photo && <span aria-hidden><Word text={person.name[0]} still /></span>}
                      <img className="arch-frame" src="/img/arch-line.webp" alt="" loading="lazy" />
                    </div>
                    <figcaption><strong>{person.name}</strong>{person.role && <span>{person.role}</span>}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          ))}
        </div>
      ))}
    </div>
  );
}
