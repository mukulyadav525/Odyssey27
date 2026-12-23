// Schedule, Events, Competitions, Workshops, Artist Lineup and Special Guests.
// "To be announced" is shown wherever a detail is left empty.

export type EventCategory = { slug: string; word: string; name: string; picture: string; line: string; kind: string };

export const categories: EventCategory[] = [
  { slug: "dance", word: "dance", name: "Dance and drama", picture: "/img/dance.webp", line: "Crews, solos and stage plays.", kind: "Dance and drama" },
  { slug: "music", word: "music", name: "Music and lifestyle", picture: "/img/music.webp", line: "Dhol, bands and open mics.", kind: "Music" },
  { slug: "art", word: "art", name: "Art and photography", picture: "/img/art.webp", line: "Rangoli, walls and painted faces.", kind: "Art" },
  { slug: "games", word: "games", name: "Games and esports", picture: "/img/games.webp", line: "Screens up, headsets on.", kind: "Games" },
  { slug: "literature", word: "literature", name: "Literature and quizzing", picture: "/img/literature.webp", line: "Argue, recite and answer first.", kind: "Literature" },
  { slug: "food", word: "food", name: "Food, fun and more", picture: "/img/food.webp", line: "Come hungry. Leave slowly.", kind: "Food" },
  { slug: "finance", word: "finance", name: "Finance and entrepreneurship", picture: "/img/finance.webp", line: "Pitch it, price it, sell it.", kind: "Finance" },
];

export type Competition = { slug: string; name: string; kind: string; line: string; where?: string; team?: string; prize?: string; day?: string };

export const flagship: Competition = {
  slug: "street-dance", name: "street dance", kind: "Dance and drama", where: "The Mandap",
  line: "Crews battle on the main stage in front of the biggest crowd of the day. Dance and drama has drawn over 3,000 participants in past editions.",
};

export const competitions: Competition[] = [
  { slug: "stage-play", name: "stage play", kind: "Dance and drama", line: "A full production, curtain to curtain." },
  { slug: "street-play", name: "street play", kind: "Dance and drama", line: "No stage, no mics, just your voice and a circle of people." },
  { slug: "dance-off", name: "dance off", kind: "Dance and drama", line: "One on one. The crowd decides." },
  { slug: "face-painting", name: "face painting", kind: "Art", line: "One face, one brief, one clock." },
  { slug: "graffiti", name: "graffiti", kind: "Art", line: "A blank wall and a wedding theme." },
  { slug: "esports", name: "esports", kind: "Games", line: "Screens up, headsets on." },
  { slug: "debate", name: "debate", kind: "Literature", line: "Argue it like a family dinner." },
];

export const sangeetNight: Competition = {
  slug: "sangeet-night", name: "sangeet night", kind: "Dance and drama",
  line: "Dance groups take the stage for an evening of wedding favourites. Bring your people, your music and one routine you cannot stop practising.",
};

export const allEvents: Competition[] = [flagship, sangeetNight, ...competitions];

export type Slot = { title: string; line: string; time?: string; picture: string; href: string; confirmed?: boolean };

/** Only the Art Market has a confirmed time. Add `time` to the others and the sample label goes away. */
export const schedule: { day: string; short: string; slots: Slot[] }[] = [
  {
    day: "Friday 29 January", short: "Friday 29",
    slots: [
      { title: "street dance", line: "Crews battle on the main stage.", picture: "/img/dance.webp", href: "/events/street-dance" },
      { title: "mehendi", line: "Leave with one palm done and enough practice to do your friend’s.", picture: "/img/art.webp", href: "/workshops" },
      { title: "face painting", line: "One face, one brief, one clock.", picture: "/img/art.webp", href: "/events/face-painting" },
      { title: "debate", line: "Argue it like a family dinner.", picture: "/img/literature.webp", href: "/events/debate" },
      { title: "sangeet night", line: "Dance groups and wedding favourites.", picture: "/img/music.webp", href: "/events/sangeet-night" },
    ],
  },
  {
    day: "Saturday 30 January", short: "Saturday 30",
    slots: [
      { title: "the art market", line: "Discover unique creations from local artists and creative brands.", time: "10 to 11 am", picture: "/img/art.webp", href: "/events/art", confirmed: true },
      { title: "stage play", line: "A full production, curtain to curtain.", picture: "/img/dance.webp", href: "/events/stage-play" },
      { title: "esports", line: "Screens up, headsets on.", picture: "/img/games.webp", href: "/events/esports" },
      { title: "halwai gali", line: "The food street, open through the day.", picture: "/img/food.webp", href: "/map" },
      { title: "nirvana night", line: "One star artist closes the wedding.", picture: "/img/past4.webp", href: "/artists" },
    ],
  },
];

export const workshops = [
  { name: "mehendi", tone: "gold", text: "Cones, patterns and a steady hand. Leave with one palm done and enough practice to do your friend’s.", when: "Friday 29, time soon", bring: "Nothing. Cones are on us." },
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
