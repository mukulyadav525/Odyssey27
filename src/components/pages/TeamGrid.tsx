"use client";

import { useState } from "react";
import { team } from "@/content/family";
import { Filters } from "../Filters";

const TONES = ["#a6133a", "#302849", "#c4682c", "#7a3b7c", "#1f6a75"];
const initials = (name: string) => name.split(" ").filter((part) => part.length > 1).map((part) => part[0]).join("");

export function TeamGrid() {
  const [group, setGroup] = useState("Everyone");
  const shown = team.filter((item) => group === "Everyone" || item.team === group);
  return (
    <div className="wrap">
      <Filters label="Team" options={["Everyone", ...team.map((item) => item.team)]} value={group} onChange={setGroup} />
      <div className="people" key={group}>
        {shown.flatMap((item) => item.people.map((person) => ({ ...person, team: item.team }))).map((person, i) => (
          <figure key={person.name}>
            <div className="arch person" style={{ background: TONES[i % TONES.length] }}>
              {person.photo ? <img className="arch-pic" src={person.photo} alt="" /> : <span aria-hidden>{initials(person.name)}</span>}
              <img className="arch-frame" src="/img/arch.webp" alt="" />
            </div>
            <figcaption><strong>{person.name}</strong><span>{person.role ?? person.team}</span></figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
