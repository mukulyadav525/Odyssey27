"use client";

import { useEffect, useState } from "react";
import { team } from "@/content/family";
import { Word } from "../Word";

/** Which teams share a row, as on the design team's page. */
const ROWS = [["Convenors", "Treasurer"], ["Events", "Operations"], ["Logistics", "Ambience"], ["Security", "Public Relations", "Design"], ["Web Development", "Coverage", "Sponsorship"]];
const idOf = (name: string) => `team-${name.toLowerCase().replaceAll(" ", "-")}`;

/** The family portraits. The buttons walk down to a team and light up as it comes into view. */
export function TeamGrid() {
  const [current, setCurrent] = useState("Convenors");

  useEffect(() => {
    const read = () => {
      const line = innerHeight * 0.45;
      const above = team.filter((item) => (document.getElementById(idOf(item.team))?.getBoundingClientRect().top ?? Infinity) < line);
      const row = ROWS.find((names) => names.includes(above.at(-1)?.team ?? "Convenors")) ?? ROWS[0];
      // Teams side by side are passed together, so a team that was picked stays lit while its row is in view.
      setCurrent((before) => (row.includes(before) ? before : row[0]));
    };
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);

  return (
    <div className="family">
      <nav className="pills filters" aria-label="Teams">
        {team.map((item) => <a key={item.team} className="pill" href={`#${idOf(item.team)}`} aria-current={item.team === current ? "true" : undefined} onClick={() => setTimeout(() => setCurrent(item.team), 1200)}>{item.team}</a>)}
      </nav>
      {ROWS.map((names, i) => (
        <div key={names[0]} className={`family-row ${i === 0 ? "family-heads" : ""}`}>
          {team.filter((item) => names.includes(item.team)).map((item) => (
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
