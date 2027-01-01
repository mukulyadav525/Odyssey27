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
const PROFILE_LINKS = [
  { key: "instagram", label: "Instagram", icon: "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5ZM12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8ZM17 7h.01" },
  { key: "linkedin", label: "LinkedIn", icon: "M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM8 11v6M8 7.5h.01M12 17v-6M12 13a2.5 2.5 0 0 1 5 0v4" },
] as const;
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
                    <figcaption>
                      <strong>{person.name}</strong>
                      {person.role && <span>{person.role}</span>}
                      {(person.instagram || person.linkedin) && (
                        <div className="profile-links">
                          {PROFILE_LINKS.map(({ key, label, icon }) => person[key] && (
                            <a key={key} className="profile-link" href={person[key]} target="_blank" rel="noreferrer" aria-label={`${person.name} on ${label}`} title={label}><svg viewBox="0 0 24 24" aria-hidden><path d={icon} /></svg></a>
                          ))}
                        </div>
                      )}
                    </figcaption>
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
