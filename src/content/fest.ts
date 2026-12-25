// Home, About, Past Editions, Aftermovies, Gallery and Announcements.

export const homeInvitation = "Shaadi mein aapka swagat hai";

export const about = {
  lead: "For two days, a college campus becomes the biggest wedding venue in Delhi.",
  home: "Odyssey is IIIT-Delhi’s annual cultural festival. Students run the shows, host the competitions and turn the campus into a wedding venue for two days.",
  baraat: "Catch a street play, cheer for a dance crew or join the baraat. Keep an eye on the groom’s shoes.",
  body: "Odyssey is IIIT-Delhi’s annual cultural festival: dance, music, fashion, theatre, food and games, run by students. This year it dresses up as Band Baaja Odyssey, a grand Indian wedding where every guest is family.",
  numbers: [
    { value: "40,000+", label: "people came in 2024" },
    { value: "50+", label: "events planned for 2027" },
    { value: "50,000+", label: "guests expected this time" },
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

export const gallery = [
  { src: "/img/past1.webp", alt: "A lit stage seen over the heads of the crowd", kinds: ["The crowd", "On stage"], shape: "tall" },
  { src: "/img/past4.webp", alt: "Red fireworks over the main stage", kinds: ["On stage"], shape: "wide" },
  { src: "/img/past2.webp", alt: "A performer at the decks under stage lights", kinds: ["On stage"], shape: "" },
  { src: "/img/past3.webp", alt: "An artist singing into a microphone", kinds: ["On stage"], shape: "" },
  { src: "/img/folk.webp", alt: "Painting of folk musicians and dancers at dusk", kinds: ["Artwork"], shape: "wide" },
  { src: "/img/dance.webp", alt: "Painting of a classical dancer on a rooftop", kinds: ["Artwork"], shape: "tall" },
  { src: "/img/music.webp", alt: "Painting of a dhol player", kinds: ["Artwork"], shape: "tall" },
  { src: "/img/food.webp", alt: "Painting of a halwai at a food stall", kinds: ["Artwork"], shape: "tall" },
  { src: "/img/literature.webp", alt: "Painting of friends listening to a storyteller by lantern light", kinds: ["Artwork"], shape: "tall" },
];

export const announcements = {
  pinned: {
    title: "The wedding dates: revealing soon",
    text: "Odyssey returns as Band Baaja Odyssey. Two days, over 50 events and one very large guest list at IIIT-Delhi, Okhla.",
  },
  items: [
    { kind: "Team", title: "The organising committee is here", text: "25 people across 10 teams are planning the wedding.", href: "/team" },
    { kind: "Campus", title: "Campus ambassador applications", text: "Opening soon. Bring your college to the baraat.", href: "/campus-ambassador" },
    { kind: "Artists", title: "Nirvana Night artist", text: "To be announced. You will hear it here first.", href: "/artists" },
    { kind: "Passes", title: "Pass prices and dates", text: "To be announced.", href: "/passes" },
  ],
};

export const wedding = {
  game: "Joote Churana",
  dhol: "Tap the dhol",
  pull: "Pull for petals",
  passTitle: "Odyssey ’27",
  view: "View passes",
  huntIntro: "Tap the juttis to start a round. Find the hidden potli five times.",
  countdownIntro: "The baraat arrives in",
  dateSoon: "Revealing soon",
  dateSoonNote: "The wedding date is under wraps. Keep your sherwani ironed.",
  countdown: ["Days", "Hours", "Minutes"],
  start: "Churao joote",
  hidden: "Joote gayab! Find the potli somewhere on the site.",
  keepLooking: "The juttis are back. Tap them to start the next round.",
  complete: "Joote mil gaye! You found all five potlis.",
  find: "Collect the hidden potli",
  found: "Badhai ho!",
  resume: "Back to the potli",
  schedule: "See the schedule",
  archive: "See past editions",
  pauseFilm: "Pause film strips",
  playFilm: "Play film strips",
  pass: "Get your pass",
};

export const hidingPlaces = [
  { path: "/events", hint: "Look for seven windows.", message: "Among the performers!" },
  { path: "/guestbook", hint: "Where do guests leave their wishes?", message: "Tucked between the wishes!" },
  { path: "/gallery", hint: "Find the wedding photos.", message: "Caught on camera!" },
  { path: "/schedule", hint: "Where can you check the time of the next dance?", message: "Just in time for the baraat!" },
  { path: "/passes", hint: "Find your invitation.", message: "Hidden with the invitations!" },
  { path: "/team", hint: "Look for the people behind the shaadi.", message: "The family had it!" },
  { path: "/travel", hint: "Find your way to the venue.", message: "One more for the journey!" },
];
