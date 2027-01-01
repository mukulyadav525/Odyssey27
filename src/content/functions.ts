import { events, type FestEvent, type Kind } from "./events";

const danceArtwork = "/img/new/dance.webp";
const musicArtwork = "/img/new/trumpet.webp";

export type EventCategory = { slug: string; word: string; name: string; picture: string; line: string; kind: Kind; tone: string; gate: 1 | 2 | 3 };

/** `tone` colours the category's gate, tags and rows. `gate` is one of three arch shapes. */
export const categories: EventCategory[] = [
  { slug: "dance", word: "dance", name: "Dance and drama", picture: danceArtwork, line: "Crews, solos and stage plays.", kind: "Dance and drama", tone: "rani", gate: 1 },
  { slug: "music", word: "music", name: "Music and lifestyle", picture: musicArtwork, line: "Dhol, bands and open mics.", kind: "Music", tone: "violet", gate: 2 },
  { slug: "art", word: "art", name: "Art and photography", picture: "/img/new/painting.webp", line: "Rangoli, walls and painted faces.", kind: "Art", tone: "saffron", gate: 3 },
  { slug: "games", word: "games", name: "Games and esports", picture: "/img/new/carrom.webp", line: "Screens up, headsets on.", kind: "Games", tone: "indigo", gate: 1 },
  { slug: "literature", word: "literature", name: "Literature and quizzing", picture: "/img/new/literature.webp", line: "Argue, recite and answer first.", kind: "Literature", tone: "peacock", gate: 2 },
  { slug: "food", word: "food", name: "Food, fun and more", picture: "/img/new/food.webp", line: "Come hungry. Leave slowly.", kind: "Food", tone: "clay", gate: 3 },
  { slug: "finance", word: "finance", name: "Finance and entrepreneurship", picture: "/img/new/money.webp", line: "Pitch it, price it, sell it.", kind: "Finance", tone: "maroon", gate: 1 },
];

export const categoryOf = (event: FestEvent) => categories.find((item) => item.kind === event.kind) as EventCategory;

/** "8 events", for the label on each window. */
export const countOf = (category: EventCategory, schedule: FestEvent[] = events) => {
  const count = schedule.filter((item) => item.kind === category.kind).length;
  return `${count} ${count === 1 ? "event" : "events"}`;
};

export const clues = [
  { seal: "o", title: "Clue one", text: "Sealed until the team releases it." },
  { seal: "d", title: "Clue two", text: "Sealed until the team releases it." },
  { seal: "y", title: "Clue three", text: "Sealed until the team releases it." },
];

export const guests = ["Guest of honour", "Dance judge", "Drama judge", "Music judge", "Creator", "Alumni guest", "Art judge", "Quiz master"];
