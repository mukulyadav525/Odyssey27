"use client";

import { useState } from "react";
import { team } from "@/content/family";
import { Filters } from "../Filters";

const EVERYONE = "Everyone";
const initials = (name: string) => name.split(" ").filter((part) => part.length > 1).map((part) => part[0]).join("");

/** One team at a time in large gates, as in the design team's screen. It opens on the convenors. */
export function TeamGrid() {
  const [group, setGroup] = useState(team[0].team);
  const shown = team.filter((item) => group === EVERYONE || item.team === group);
  return (
    <div className="wrap">
      <Filters label="Team" options={[...team.map((item) => item.team), EVERYONE]} value={group} onChange={setGroup} className="team-filters" />
      <div className="people" key={group}>
        {shown.flatMap((item) => item.people.map((person) => ({ ...person, team: item.team }))).map((person) => (
          <figure key={person.name}>
            <div className="arch person">
              {person.photo ? <img className="arch-pic" src={person.photo} alt="" /> : <span className="arch-pic" aria-hidden>{initials(person.name)}</span>}
              <img className="arch-frame" src="/img/gate-purple.webp" alt="" />
            </div>
            <figcaption><strong>{person.name}</strong><span>{person.role ? `${person.team}, ${person.role}` : person.team}</span></figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
