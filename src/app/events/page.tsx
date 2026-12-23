import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/Page";
import { Box, Button, Text, Title, Window, type At } from "@/components/design";
import { categories, days } from "@/content/events";

export const metadata: Metadata = { title: "Events" };

// Arch, lettering size and the gap from the arch to the word and its label, from the design.
const DOORS: { at: At; size: number; word: number; label: number }[] = [
  { at: [254, 640, 444, 592], size: 130, word: 586, label: 745.4 },
  { at: [738, 640, 444, 592], size: 130, word: 586, label: 745.4 },
  { at: [1222, 640, 444, 592], size: 130, word: 586, label: 745.4 },
  { at: [163, 1500, 376, 501.3], size: 100, word: 495.3, label: 619.3 },
  { at: [569, 1500, 376, 501.3], size: 80.8, word: 505.3, label: 619.3 },
  { at: [975, 1500, 376, 501.3], size: 100, word: 495.3, label: 619.3 },
  { at: [1381, 1500, 376, 501.3], size: 100, word: 495.3, label: 619.3 },
];

export default function Events() {
  return (
    <Page tint="indigo" end={2400} sky={2900} mandala={-1090} rosettes={[760]} out={480} flank="baraat">
      <Title as="h1" write text="events" at={[653.5, 196]} size={200} />
      <Button at={[613.4, 500, 211.4, 77.2]} size={28} color="#302849" href="/events">All events</Button>
      <Button at={[840.8, 500, 236, 77.2]} size={28} bg="#302849" color="#fbe8cf" line="#bbadd9" href="/schedule">{days[0].name}</Button>
      <Button at={[1092.8, 500, 213.8, 77.2]} size={28} bg="#302849" color="#fbe8cf" line="#bbadd9" href="/schedule#day-2">{days[1].name}</Button>
      <ul className="doors">
        {categories.map((item, i) => {
          const door = DOORS[i];
          const [, , w = 0, h = 0] = door.at;
          return (
            <Box as="li" key={item.word} at={[door.at[0], door.at[1], w, door.label + 40]} className="keep" rise>
              <Link href={`/competitions#${item.word}`} className="door-link">
                <Window at={[0, 0, w, h]} src={`/img/${item.word}.webp`} />
                <Box at={[0, door.word, w, door.size * 1.3]} className="to-centre"><Title text={item.word} size={door.size} /></Box>
                <Text at={[0, door.label, w]} size={28} line={130} weight={500} align="center" color="#f0c987">{item.label}</Text>
              </Link>
            </Box>
          );
        })}
      </ul>
    </Page>
  );
}
