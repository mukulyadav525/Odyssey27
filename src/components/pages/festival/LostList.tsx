"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { lostKinds } from "@/content/help";
import { usePublicFeed } from "@/lib/fest/public-client";
import { Filters } from "@/components/Filters";

export function LostList() {
  const target = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState("Everything");
  const { items, error } = usePublicFeed("found-items", target);
  const visible = items?.filter((item) => kind === "Everything" || item.category === kind);
  return (
    <div className="wrap" ref={target}>
      {items && items.length > 0 && <Filters label="Show" options={lostKinds} value={kind} className="filters-gold" onChange={setKind} />}
      {visible?.length ? (
        <div className="luggage" key={kind}>
          {visible.map((item) => (
            <article key={item.id} className={item.id % 2 ? "cream" : "gold"}>
              <p className="label accent">No. {item.id}</p><h3 className="mid">{item.title}</h3><p>{item.description}<small>{item.location}</small></p>
              <Link href="/map" className="btn btn-maroon btn-small">Find the help desk</Link>
            </article>
          ))}
        </div>
      ) : (
        <p role="status">{error ? "Could not load found items." : items ? "No found items to show." : "Loading found items…"}</p>
      )}
    </div>
  );
}
