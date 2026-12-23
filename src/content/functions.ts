// Event categories, Workshops, Artist Lineup and Special Guests. The events themselves are in events.ts.

import type { FestEvent, Kind } from "./events";

export type EventCategory = { slug: string; word: string; name: string; picture: string; line: string; kind: Kind };

export const categories: EventCategory[] = [
  { slug: "dance", word: "dance", name: "Dance and drama", picture: "/img/dance.webp", line: "Crews, solos and stage plays.", kind: "Dance and drama" },
  { slug: "music", word: "music", name: "Music and lifestyle", picture: "/img/music.webp", line: "Dhol, bands and open mics.", kind: "Music" },
  { slug: "art", word: "art", name: "Art and photography", picture: "/img/art.webp", line: "Rangoli, walls and painted faces.", kind: "Art" },
  { slug: "games", word: "games", name: "Games and esports", picture: "/img/games.webp", line: "Screens up, headsets on.", kind: "Games" },
  { slug: "literature", word: "literature", name: "Literature and quizzing", picture: "/img/literature.webp", line: "Argue, recite and answer first.", kind: "Literature" },
  { slug: "food", word: "food", name: "Food, fun and more", picture: "/img/food.webp", line: "Come hungry. Leave slowly.", kind: "Food" },
  { slug: "finance", word: "finance", name: "Finance and entrepreneurship", picture: "/img/finance.webp", line: "Pitch it, price it, sell it.", kind: "Finance" },
];

export const categoryOf = (event: FestEvent) => categories.find((item) => item.kind === event.kind) as EventCategory;

export const workshops = [
  { name: "mehendi", tone: "gold", text: "Cones, patterns and a steady hand. Leave with one palm done and enough practice to do your friend’s.", when: "Saturday 30, time soon", bring: "Nothing. Cones are on us." },
  { name: "dhol", tone: "rani", text: "Two sticks, one rhythm, and a neighbour who will forgive you. Learn the beat every baraat walks to.", when: "To be announced", bring: "To be announced" },
  { name: "bhangra", tone: "cream", text: "Shoulders first, feet second. Learn a short routine you can use at the next wedding.", when: "To be announced", bring: "To be announced" },
  { name: "rangoli", tone: "indigo", text: "Colour, chalk and patience. Fill one pattern as a group and leave it at the gate.", when: "To be announced", bring: "To be announced" },
  { name: "safa tying", tone: "maroon", text: "Metres of cloth and one good fold. Tie your own turban, then somebody else’s.", when: "To be announced", bring: "To be announced" },
];

export const workshopSteps = [
  { title: "Pick one", text: "Each workshop runs in a small group." },
  { title: "Show your pass", text: "Workshops are for pass holders. Pricing, if any, is to be announced." },
  { title: "Turn up early", text: "Unclaimed seats go to whoever is at the door." },
];

export const clues = [
  { seal: "o", title: "Clue one", text: "Sealed until the team releases it." },
  { seal: "d", title: "Clue two", text: "Sealed until the team releases it." },
  { seal: "y", title: "Clue three", text: "Sealed until the team releases it." },
];

export const guests = ["Guest of honour", "Dance judge", "Drama judge", "Music judge", "Creator", "Alumni guest", "Art judge", "Quiz master"];
