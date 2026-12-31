"use client";

import Link from "next/link";
import { useState } from "react";
import { faqGroups, faqs } from "@/content/help";
import { Draft } from "@/components/Page";
import { Accordion } from "./Accordion";

export function FaqList() {
  const [group, setGroup] = useState("The basics");
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase();
  // The chosen topic comes first and the rest of the questions follow it.
  const items = words ? faqs.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(words)) : [...faqs.filter((item) => item.group === group), ...faqs.filter((item) => item.group !== group)];
  return (
    <div className="wrap">
      <label className="faq-search">
        <input type="search" className="text-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Try “parking” or “plus one”" aria-label="Search the questions" />
        <svg viewBox="0 0 24 24" aria-hidden><circle cx="10.500" cy="10.500" r="6.500" /><path d="M15.500 15.500L21 21" /></svg>
      </label>
      <div className="faq">
        <div className="faq-side">
          <div className="faq-topics maroon" role="group" aria-label="Topic">
            {faqGroups.map((name) => <button key={name} type="button" aria-pressed={!words && name === group} onClick={() => { setGroup(name); setSearch(""); }}>{name}</button>)}
          </div>
          <section className="card gold stack"><h2 className="big">Still have a question?</h2><p>Write to the team. A real person reads it.</p><Link className="btn btn-maroon" href="/contact">Ask us</Link></section>
        </div>
        <div aria-live="polite">
          {items.length ? <Accordion key={words ? "search" : group} items={items} look="bars" /> : <p className="card night">Nothing matches “{search}”. Ask the team instead.</p>}
          <Draft>Remaining answers depend on pass and entry rules from the team.</Draft>
        </div>
      </div>
    </div>
  );
}
