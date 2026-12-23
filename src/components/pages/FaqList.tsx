"use client";

import { useState } from "react";
import { faqGroups, faqs } from "@/content/help";
import { Filters } from "../Filters";
import { Accordion } from "./Accordion";

export function FaqList() {
  const [group, setGroup] = useState("The basics");
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase();
  const items = words ? faqs.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(words)) : faqs.filter((item) => item.group === group);
  return (
    <div className="wrap faq">
      <input type="search" className="text-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Try “parking” or “plus one”" aria-label="Search the questions" />
      <Filters label="Topic" options={faqGroups} value={words ? "" : group} onChange={(value) => { setGroup(value); setSearch(""); }} />
      <div aria-live="polite">{items.length ? <Accordion key={words ? "search" : group} items={items} /> : <p className="card night">Nothing matches “{search}”. Ask the team instead.</p>}</div>
    </div>
  );
}
