"use client";

import { useState } from "react";
import { team } from "@/content/family";
import { Button } from "./design";

const WIDTHS = [203, 186, 149, 209, 196, 177, 172, 150, 271, 306, 186, 225];

/** Jumps to a team further down the page. */
export function TeamFilters() {
  const [chosen, setChosen] = useState(team[0].id);
  return (
    <nav aria-label="Teams">
      {team.map((group, i) => {
        const first = i < 7;
        const before = WIDTHS.slice(first ? 0 : 7, i);
        const x = (first ? 266 : 359) + before.reduce((sum, width) => sum + width + 16, 0);
        const on = chosen === group.id;
        return (
          <Button key={group.id} at={[x, first ? 500 : 584, WIDTHS[i], 66]} size={28} bg={on ? "#fbe8cf" : "#302849"} color={on ? "#302849" : "#fbe8cf"} line={on ? "#fbe8cf" : "#bbadd9"} href={`#${group.id}`} onClick={() => setChosen(group.id)}>
            {group.team}
          </Button>
        );
      })}
    </nav>
  );
}
