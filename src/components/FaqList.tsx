"use client";

import { useState } from "react";
import { faqGroups, faqs } from "@/content/help";
import { Box, Text, place } from "./design";
import { Questions } from "./Questions";

export function FaqList() {
  const [group, setGroup] = useState(faqGroups[0]);
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase();
  const items = words ? faqs.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(words)) : group === faqGroups[0] ? faqs : faqs.filter((item) => item.groups.includes(group));
  return (
    <>
      <Box at={[460, 630, 1000, 96]} className="faq-search">
        <input type="search" aria-label="Search the questions" placeholder="Try “parking” or “plus one”" value={search} onChange={(event) => setSearch(event.target.value)} />
        <svg className="at" style={place([924, 28, 40, 40])} viewBox="0 0 40 40" fill="none" stroke="#5d1004" strokeWidth="4" strokeLinecap="round" aria-hidden><circle cx="17" cy="17" r="12" /><path d="m26 26 10 10" /></svg>
      </Box>
      <Box as="nav" className="faq-topics" label="Topics" at={[163, 800, 330, 560]} bg="#5d1004" round={28}>
        <Box at={[18, 24, 294, 76]} bg="#f0a93b" round={20} className="faq-marker" style={{ translate: `0 ${(faqGroups.indexOf(group) * 86) / 16}rem` }} />
        {faqGroups.map((name, i) => (
          <button key={name} type="button" className="at faq-topic" aria-pressed={group === name} style={place([18, 24 + i * 86, 294, 76])} onClick={() => { setGroup(name); setSearch(""); }}>{name}</button>
        ))}
      </Box>
      <Questions key={words + group} look="large" x={520} y={800} items={items} />
      {items.length === 0 && <Text at={[520, 830, 1237]} size={32}>Nothing here matches that yet.</Text>}
    </>
  );
}
