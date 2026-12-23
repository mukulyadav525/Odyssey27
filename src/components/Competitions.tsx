"use client";

import { useEffect, useState } from "react";
import { categories, events, flagship, rupees } from "@/content/events";
import { Page } from "./Page";
import { Box, Button, fit, OUTLINE, Tag, Text, Title, Window } from "./design";

// Pill positions from the design. Finance is our seventh category, so it takes the next place in the row.
const PILLS: [word: string, x: number, w: number][] = [
  ["", 268, 100], ["dance", 384, 281], ["music", 681, 144], ["art", 841, 111], ["games", 968, 157], ["literature", 1141, 191], ["food", 1348, 132], ["finance", 1496, 170],
];

export function Competitions() {
  const [word, setWord] = useState("");

  // The arches on Home and Events open their own category here.
  useEffect(() => {
    const read = () => setWord(categories.find((item) => `#${item.word}` === location.hash)?.word ?? "");
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const kind = categories.find((item) => item.word === word)?.kind;
  const showFlag = !kind || kind === flagship.kind;
  const rows = events.filter((event) => event !== flagship && (!kind || event.kind === kind));
  const top = showFlag ? 1370 : 710;
  const end = Math.max(top + rows.length * 170 + 190, 1700);
  return (
    <Page tint="red" end={end} sky={end + 530} mandala={-670} rosettes={Array.from({ length: Math.max(1, Math.floor((end - 800) / 2100)) }, (_, i) => 760 + i * 2100)} flank="elephants">
      <Title as="h1" write text="competitions" at={[429, 230.2]} size={190} />
      <Text at={[460, 480, 1000]} size={32} weight={500} align="center">Bring your crew. Bring your college. Leave with the trophy.</Text>
      {PILLS.map(([value, x, w]) => {
        const on = value === word;
        return (
          <Button
            key={value} at={[x, 580, w, on ? 69 : 73]} size={24} pressed={on} {...(on ? { bg: "#f0a93b" } : OUTLINE)}
            onClick={() => { setWord(value); history.replaceState(null, "", value ? `#${value}` : location.pathname); }}
          >
            {value ? categories.find((item) => item.word === value)?.kind : "All"}
          </Button>
        );
      })}
      <div key={word}>
        {showFlag && (
          <Box as="article" at={[163, 710, 1594, 620]} bg="#fbe8cf" round={32} rise>
            <Window at={[44, 50, 390, 520]} src="/img/dance.webp" />
            <Tag at={[480, 60, 114, 42]} size={20}>Flagship</Tag>
            <Title text={flagship.name.toLowerCase()} at={[474, 114.4]} size={fit(flagship.name.toLowerCase(), 180, 1070)} color="#5d1004" />
            <Text at={[480, 345, 980]} size={32} color="#5d1004">College crews battle on the main stage in front of the biggest crowd of the day. Dance and drama has drawn over 3,000 participants in past editions.</Text>
            {[["Team", flagship.group], ["Prize", flagship.prize && rupees(flagship.prize)], ["Where", flagship.sessions[0].venue]].map(([label, value], i) => (
              <Box key={label} at={[480 + i * 255, 505, 240, 68]}>
                <Text as="div" at={[0, 0]} size={22} weight={700} color="#a6133a">{label}</Text>
                <Text as="div" at={[0, 32]} size={26} weight={700} color="#5d1004" className="nowrap">{value}</Text>
              </Box>
            ))}
            <Button at={[1214, 510, 330, 81]} size={28} bg="#5d1004" color="#fbe8cf" href={`/events/${flagship.slug}#register`}>Register your crew</Button>
          </Box>
        )}
        <ul>
          {rows.map((event, i) => {
            const name = event.name.toLowerCase();
            return (
              <Box as="li" key={event.slug} at={[163, top + i * 170, 1594, 150]} bg={i % 2 ? "#5d1004" : "#302849"} round={24} rise>
                <Box at={[48, 0, 620, 150]} className="to-middle"><Title text={name} size={fit(name, 92.3, 610)} /></Box>
                <Text as="div" at={[700, 34, 660]} size={24} weight={700} color="#f0a93b">{event.kind}{event.prize ? `, ${rupees(event.prize)} prize pool` : ""}</Text>
                <Text at={[700, 68, 660]} size={26}>{event.line}</Text>
                <Button at={[1390, 42, 156, 73]} size={24} {...OUTLINE} href={`/events/${event.slug}`} label={`Details of ${event.name}`}>Details</Button>
              </Box>
            );
          })}
        </ul>
      </div>
    </Page>
  );
}
