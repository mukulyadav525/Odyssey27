"use client";

import { useState } from "react";
import { boards } from "@/content/play";
import { Filters } from "../Filters";
import { DemoButton } from "../Form";
import { Arch, Draft } from "../Page";

const PICTURES = ["/img/music.webp", "/img/dance.webp", "/img/art.webp"];

export function Board() {
  const [tab, setTab] = useState("Ambassadors");
  const { ranks, note, you } = boards[tab];
  return (
    <div className="wrap">
      <Filters className="filters-gold" label="Ranking" options={Object.keys(boards)} value={tab} onChange={setTab} />
      <div key={tab} className="board">
        <ol className="podium">
          {ranks.slice(0, 3).map((rank, i) => (
            <li key={rank.name} className={`place-${i + 1}`}>
              <Arch src={PICTURES[i]} />
              <strong>{rank.name}</strong><span>{rank.points.toLocaleString("en-IN")} points</span>
              <b>{i + 1}</b>
            </li>
          ))}
        </ol>
        <div className="card cream">
          <ol className="ranks" start={4}>
            {ranks.slice(3).map((rank, i) => <li key={rank.name}><b>{i + 4}</b><strong>{rank.name}</strong><span>{rank.from}</span><em>{rank.points.toLocaleString("en-IN")}</em></li>)}
          </ol>
          <div className="rank-you maroon"><b>31</b><div><strong>{you}</strong><p>{note}</p></div><DemoButton className="btn btn-gold btn-small" what="Sharing links start once ambassador accounts exist.">Share my link</DemoButton></div>
        </div>
      </div>
      <Draft>Sample names, scores and point values.</Draft>
    </div>
  );
}
