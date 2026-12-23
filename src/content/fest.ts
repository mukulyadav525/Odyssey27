// Home, About, Past Editions, Aftermovies, Gallery and Announcements.

export const about = {
  lead: "For two days in January, a college campus becomes the biggest wedding venue in Delhi.",
  home: "Odyssey is IIIT-Delhi’s annual cultural festival, with dance, music, fashion, theatre, food and games, run by students. In 2027 it returns as Band Baaja Odyssey, a grand Indian wedding with over 50 events, a star-studded Reception night, and room for everyone on the guest list.",
  body: "Odyssey is IIIT-Delhi’s annual cultural festival: dance, music, fashion, theatre, food and games, run by students. This year it dresses up as Band Baaja Odyssey, a grand Indian wedding where every guest is family.",
  numbers: [
    { value: "40,000+", label: "people came in 2024" },
    { value: "50+", label: "events planned for 2027" },
    { value: "50,000+", label: "guests expected this January" },
  ],
};

export const venue = [
  { name: "swagat dwaar", text: "The wedding gate. Marigold torans, live dhol and the day’s schedule on screen.", picture: "/img/baraat.webp", fit: "contain" },
  { name: "the functions", text: "Sagai, a Mehfil evening and Sangeet Night. The build-up starts before the fest does.", picture: "/img/dance.webp" },
  { name: "the mandap", text: "The main stage on the ground, home to the flagship competitions.", picture: "/img/past2.webp" },
  { name: "halwai gali", text: "A food street laid out like a wedding buffet: chaat, regional plates and dessert.", picture: "/img/food.webp" },
  { name: "sangeet stage", text: "The open stage at the OAT. Anyone can get up and perform.", picture: "/img/music.webp" },
  { name: "the reception", text: "Nirvana Night. One star artist, the whole campus, the end of the wedding.", picture: "/img/past4.webp" },
];

/** The first name is set largest on Past Editions. */
export const pastArtists = [
  "Shankar-Ehsaan-Loy", "Jubin Nautiyal", "Zakir Khan", "Salim-Sulaiman", "Hardy Sandhu", "Guru Randhawa",
  "Bhuvan Bam", "The Local Train", "Akhil", "Kr$na", "Ravi Gupta", "Prateek Kuhad",
];

// The photos we have are small. Replace these files with full-size originals to show them larger.
export const pastPhotos = [
  { src: "/img/past1.webp", alt: "A lit stage seen over the heads of the crowd" },
  { src: "/img/past2.webp", alt: "A performer at the decks under stage lights" },
  { src: "/img/past3.webp", alt: "An artist singing into a microphone" },
  { src: "/img/past4.webp", alt: "Red fireworks over the main stage" },
];

export const growth = [
  { year: "2023", text: "Games and esports join the programme for the first time." },
  { year: "2024", text: "More than 40,000 people walk in. The aftermovie passes 50,000 views." },
  { year: "2027", text: "The wedding. Over 50 events across two days, ending with Nirvana Night." },
];

/** Paste a YouTube link in `video` and the play button opens it. */
export const mainFilm = { title: "Odyssey 2024", text: "The official aftermovie. Over 50,000 views across platforms.", still: "/img/past4.webp", video: "" };
export const films = [
  { title: "Band Baaja Odyssey", text: "Save the date, 2027", still: "/img/roofs.webp", video: "" },
  { title: "Behind the stage", text: "Crew cut", still: "/img/past2.webp", video: "" },
  { title: "The crowd", text: "Festival nights", still: "/img/past1.webp", video: "" },
  { title: "Sound check", text: "Before doors", still: "/img/past3.webp", video: "" },
];

type Photo = { src: string; alt: string; kinds: string[]; at: [number, number, number, number]; crop: [number, number, number, number]; backing?: string };

/** `at` is the frame on the wall. `crop` is the part of the photo shown in it: left, top, width, height from 0 to 1. */
export const gallery: Photo[] = [
  { src: "/img/past1.webp", alt: "A lit stage seen over the heads of the crowd", kinds: ["The crowd", "On stage"], at: [0, 0, 573.5, 843.4], crop: [0.129, 0.09, 0.741, 0.72] },
  { src: "/img/past4.webp", alt: "Red fireworks over the main stage", kinds: ["On stage"], at: [607.2, 0, 992.8, 368.7], crop: [0, 0.2, 1, 0.228] },
  { src: "/img/past2.webp", alt: "A performer at the decks under stage lights", kinds: ["On stage"], at: [607.2, 402.4, 479.5, 441], crop: [0, 0, 1, 1] },
  { src: "/img/past3.webp", alt: "An artist singing into a microphone", kinds: ["On stage"], at: [1120.5, 402.4, 479.5, 441], crop: [0.013, 0.1, 0.975, 0.5] },
  { src: "/img/folk.webp", alt: "Painting of folk musicians and dancers at dusk", kinds: ["Artwork"], at: [0, 877.1, 963.9, 524.1], crop: [0.125, 0.3, 0.751, 0.66] },
  { src: "/img/dancer.webp", alt: "Painting of a classical dancer in blue and yellow", kinds: ["Artwork"], at: [997.6, 877.1, 602.4, 524.1], crop: [0, 0, 1, 1], backing: "#f7c9c4" },
];

export const announcements = {
  pinned: {
    title: "The wedding date is set: 30 and 31 January 2027",
    text: "Odyssey returns as Band Baaja Odyssey. Two days, over 50 events and one very large guest list at IIIT-Delhi, Okhla.",
  },
  items: [
    { kind: "Team", title: "The organising committee is here", text: "24 people across 10 teams are planning the wedding.", href: "/team" },
    { kind: "Campus", title: "Campus ambassador applications", text: "Opening soon. Bring your college to the baraat.", href: "/campus-ambassador" },
    { kind: "Artists", title: "Nirvana Night artist", text: "To be announced. You will hear it here first.", href: "/artists" },
    { kind: "Passes", title: "Pass prices and dates", text: "To be announced.", href: "/passes" },
  ],
};
