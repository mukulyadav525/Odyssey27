"use client";

import { useState } from "react";
import { lostItems, lostKinds } from "@/content/help";
import { Filters } from "../Filters";
import { NotSent } from "../Form";

export function LostList() {
  const [kind, setKind] = useState("Everything");
  const [claimed, setClaimed] = useState("");
  return (
    <div className="wrap">
      <Filters label="Show" options={lostKinds} value={kind} className="filters-gold" onChange={(value) => { setKind(value); setClaimed(""); }} />
      <div className="luggage" key={kind}>
        {lostItems.filter((item) => kind === "Everything" || item.kind === kind).map((item) => (
          <article key={item.no} className={["cream", "gold", "cream", "blush", "cream", "gold"][Number(item.no) % 14 % 6]}>
            <p className="label accent">No. {item.no}</p><h2 className="mid">{item.name}</h2><p>{item.text}<small>{item.where}</small></p>
            {claimed === item.no ? <NotSent what="Claims are not connected yet. At the fest, go to the help desk with your pass." /> : <button type="button" className="btn btn-maroon btn-small" onClick={() => setClaimed(item.no)}>It’s mine</button>}
          </article>
        ))}
      </div>
    </div>
  );
}
