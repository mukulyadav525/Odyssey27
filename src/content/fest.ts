// Home, About, Past Editions, Aftermovies, Gallery and Announcements.

export const about = {
  lead: "For two days, a college campus becomes the biggest wedding venue in Delhi.",
  home: "IIIT-Delhi’s cultural festival returns as a grand Indian wedding: dance, music, theatre, food, games and one big Reception night.",
  body: "Odyssey is IIIT-Delhi’s annual cultural festival: dance, music, fashion, theatre, food and games, run by students. This year it dresses up as Band Baaja Odyssey, a grand Indian wedding where every guest is family.",
  numbers: [
    { value: "40,000+", label: "people came in 2024" },
    { value: "50+", label: "events planned for 2027" },
    { value: "50,000+", label: "guests expected" },
  ],
};

export const venue = [
  { name: "swagat dwaar", text: "The wedding gate. Marigold torans, live dhol and the day’s schedule on screen.", picture: "/img/baraat.webp", fit: "contain" },
  { name: "the functions", text: "Sagai, a Mehfil evening and Sangeet Night. The build-up starts before the fest does.", picture: "/img/dance.webp" },
  { name: "the mandap", text: "The main stage on the ground, home to the flagship competitions.", picture: "/img/past/decks.webp" },
  { name: "halwai gali", text: "A food street laid out like a wedding buffet: chaat, regional plates and dessert.", picture: "/img/food.webp" },
  { name: "sangeet stage", text: "The open stage at the OAT. Anyone can get up and perform.", picture: "/img/music.webp" },
  { name: "the reception", text: "Nirvana Night. One star artist, the whole campus, the end of the wedding.", picture: "/img/past/fireworks.webp" },
];

/** The first name is set largest on Past Editions. */
export const pastArtists = [
  "Shankar-Ehsaan-Loy", "Jubin Nautiyal", "Zakir Khan", "Salim-Sulaiman", "Hardy Sandhu", "Guru Randhawa",
  "Bhuvan Bam", "The Local Train", "Akhil", "Kr$na", "Ravi Gupta", "Prateek Kuhad",
];

// The photos we have are small. Replace these files with full-size originals to show them larger.
export const pastPhotos = [
  { src: "/img/past/mono-stage.webp", alt: "A lit stage seen over the heads of the crowd" },
  { src: "/img/past/decks.webp", alt: "A performer at the decks under stage lights" },
  { src: "/img/past/krsna.webp", alt: "KR$NA on the microphone" },
  { src: "/img/past/fireworks.webp", alt: "Red fireworks over the main stage" },
];

export const growth = [
  { year: "2023", text: "Games and esports join the programme for the first time." },
  { year: "2024", text: "More than 40,000 people walk in. The aftermovie passes 50,000 views." },
  { year: "2027", text: "The wedding. Over 50 events across two days, ending with Nirvana Night." },
];

/** Put a film's link in `video` and the play button opens it. */
export const mainFilm = { title: "Odyssey 2024", text: "The official aftermovie. Over 50,000 views across platforms.", still: "/img/past/purple-stage.webp", video: "https://www.instagram.com/reel/DAOknKTy3i-/" };
export const films = [
  { title: "Odyssey 2023", text: "The official aftermovie", still: "/img/past/hands-23.webp", video: "https://www.instagram.com/reel/CvmmXyTI53V/" },
  { title: "Nirvana Night 2024", text: "Shankar-Ehsaan-Loy", still: "/img/past/shankar.webp", video: "https://www.instagram.com/reel/C2pb3oGJTyD/" },
  { title: "Nirvana Night 2023", text: "Salim-Sulaiman", still: "/img/past/blue-23.webp", video: "https://www.instagram.com/reel/CoKSsktp9Mw/" },
  { title: "Band Baaja Odyssey", text: "Save the date, 2027", still: "/img/roofs.webp", video: "" },
];

/** Photos from the fest’s own Instagram, 2023 and 2024. Keep the photographer’s credit with each one. */
export const gallery = [
  { src: "/img/past/fireworks.webp", alt: "Red fireworks over the main stage", year: "2024", kinds: ["Nirvana Night"], shape: "big", credit: "@stageitrightzs", link: "https://www.instagram.com/p/C2cfYDrpcMj/" },
  { src: "/img/past/shankar.webp", alt: "Shankar Mahadevan singing on the Nirvana Night stage", year: "2024", kinds: ["Nirvana Night"], shape: "tall", credit: "@framefreezed", link: "https://www.instagram.com/p/C2ZJQMNrwe-/" },
  { src: "/img/past/turban.webp", alt: "Hand-painted panels of a bride and a moustached groom", year: "2023", kinds: ["Around campus"], shape: "tall", credit: "@iiitdodyssey", link: "https://www.instagram.com/p/CpnLTsuJrIZ/" },
  { src: "/img/past/singer-23.webp", alt: "A singer with her arms spread wide on stage", year: "2023", kinds: ["Nirvana Night"], shape: "", credit: "@tasveeriiitd", link: "https://www.instagram.com/p/CoVDSM0yQ5s/" },
  { src: "/img/past/flames.webp", alt: "Columns of flame around KR$NA on stage", year: "2024", kinds: ["Nirvana Night"], shape: "", credit: "@neonpixelmedia", link: "https://www.instagram.com/p/C2vuR1-Sj5W/" },
  { src: "/img/past/band-23.webp", alt: "Salim-Sulaiman and the band in a row under red light", year: "2023", kinds: ["Nirvana Night"], shape: "", credit: "@tasveeriiitd", link: "https://www.instagram.com/p/CoBqi2Gpy1y/" },
  { src: "/img/past/crowd-24.webp", alt: "The full campus ground seen from behind Ravator on stage", year: "2024", kinds: ["Nirvana Night", "The crowd"], shape: "", credit: "@neonpixelmedia", link: "https://www.instagram.com/p/C3GJEufyruF/" },
  { src: "/img/past/beams.webp", alt: "Purple beams over the crowd and the main stage", year: "2024", kinds: ["Nirvana Night", "The crowd"], shape: "tall", credit: "@framefreezed", link: "https://www.instagram.com/p/C2TJvlKhYsk/" },
  { src: "/img/past/purple-stage.webp", alt: "Main stage under violet light beams", year: "2024", kinds: ["Nirvana Night"], shape: "big", credit: "@stageitrightzs", link: "https://www.instagram.com/p/C2cfYDrpcMj/" },
  { src: "/img/past/duo-23.webp", alt: "Salim and Sulaiman back to back on stage", year: "2023", kinds: ["Nirvana Night"], shape: "tall", credit: "@framefreezed", link: "https://www.instagram.com/p/CoUTeh4Lkqt/" },
  { src: "/img/past/marigold.webp", alt: "Giant spectacles made of marigolds, a photo spot on campus", year: "2023", kinds: ["Around campus"], shape: "tall", credit: "@iiitdodyssey", link: "https://www.instagram.com/p/CpnLTsuJrIZ/" },
  { src: "/img/past/dancers.webp", alt: "A dance crew mid-performance in the open air", year: "2023", kinds: ["Around campus"], shape: "tall", credit: "@iiitdodyssey", link: "https://www.instagram.com/p/CpnTH_mJSrd/" },
  { src: "/img/past/krsna.webp", alt: "KR$NA on the microphone", year: "2024", kinds: ["Nirvana Night"], shape: "tall", credit: "@tasveeriiitd", link: "https://www.instagram.com/p/C2Syl5tIxvm/" },
  { src: "/img/past/mono-stage.webp", alt: "Hands up in front of a white-lit stage", year: "2024", kinds: ["Nirvana Night", "The crowd"], shape: "big", credit: "@neonpixelmedia", link: "https://www.instagram.com/p/C3Fya5uyr__/" },
  { src: "/img/past/hands-23.webp", alt: "A fan making a heart with both hands above the crowd", year: "2023", kinds: ["Nirvana Night", "The crowd"], shape: "tall", credit: "@tasveeriiitd", link: "https://www.instagram.com/p/CoXCY3BJsDH/" },
  { src: "/img/past/teal-stage.webp", alt: "Main stage with bright screens under teal light", year: "2024", kinds: ["Nirvana Night"], shape: "", credit: "@stageitrightzs", link: "https://www.instagram.com/p/C2cfYDrpcMj/" },
  { src: "/img/past/decks.webp", alt: "Lost Stories at the decks against an orange screen", year: "2024", kinds: ["Nirvana Night"], shape: "", credit: "@neonpixelmedia", link: "https://www.instagram.com/p/C3f5JAXSr--/" },
  { src: "/img/past/rickshaw.webp", alt: "A painted auto-rickshaw above steps of funny truck slogans", year: "2023", kinds: ["Around campus"], shape: "tall", credit: "@iiitdodyssey", link: "https://www.instagram.com/p/CpnLTsuJrIZ/" },
  { src: "/img/past/gold-stage.webp", alt: "The stage glowing gold behind a packed ground", year: "2024", kinds: ["Nirvana Night", "The crowd"], shape: "tall", credit: "@framefreezed", link: "https://www.instagram.com/p/C2TJvlKhYsk/" },
  { src: "/img/past/krsna-smoke.webp", alt: "KR$NA in blue smoke, seen from the crowd", year: "2024", kinds: ["Nirvana Night", "The crowd"], shape: "", credit: "@aryandhingra_photography", link: "https://www.instagram.com/p/C2XRdHxxbOy/" },
  { src: "/img/past/pink-fireworks.webp", alt: "Fireworks over a pink-lit campus", year: "2024", kinds: ["Nirvana Night", "The crowd"], shape: "", credit: "@neonpixelmedia", link: "https://www.instagram.com/p/C3f5JAXSr--/" },
  { src: "/img/past/flag.webp", alt: "A fan waving the Indian flag", year: "2023", kinds: ["Nirvana Night", "The crowd"], shape: "tall", credit: "@tasveeriiitd", link: "https://www.instagram.com/p/CoXCY3BJsDH/" },
  { src: "/img/past/stalls.webp", alt: "Food and shopping stalls on the lawn", year: "2023", kinds: ["Around campus"], shape: "tall", credit: "@iiitdodyssey", link: "https://www.instagram.com/p/CpnM6XvJgBB/" },
  { src: "/img/past/blue-23.webp", alt: "A singer reaching up into blue light", year: "2023", kinds: ["Nirvana Night"], shape: "tall", credit: "@framefreezed", link: "https://www.instagram.com/p/CoUTeh4Lkqt/" },
  { src: "/img/past/ravator.webp", alt: "White beams fanning out over Ravator’s set", year: "2024", kinds: ["Nirvana Night", "The crowd"], shape: "", credit: "@neonpixelmedia", link: "https://www.instagram.com/p/C3GJEufyruF/" },
  { src: "/img/past/flag-band.webp", alt: "The band cheering beside a flag", year: "2023", kinds: ["Nirvana Night"], shape: "", credit: "@tasveeriiitd", link: "https://www.instagram.com/p/CoBqi2Gpy1y/" },
  { src: "/img/past/sparks.webp", alt: "Sparks and pink light across the ground", year: "2024", kinds: ["Nirvana Night", "The crowd"], shape: "", credit: "@neonpixelmedia", link: "https://www.instagram.com/p/C3Fya5uyr__/" },
  { src: "/img/past/bow.webp", alt: "The band facing thousands of people at the end of the night", year: "2024", kinds: ["Nirvana Night", "The crowd"], shape: "tall", credit: "@framefreezed", link: "https://www.instagram.com/p/C2ZJQMNrwe-/" },
  { src: "/img/past/towers.webp", alt: "Flames shooting past the stage towers", year: "2024", kinds: ["Nirvana Night"], shape: "tall", credit: "@framefreezed", link: "https://www.instagram.com/p/C2wm6e8LQHo/" },
  { src: "/img/past/lights.webp", alt: "Phone lights across the ground at night", year: "2023", kinds: ["The crowd"], shape: "tall", credit: "@iiitdodyssey", link: "https://www.instagram.com/p/CpnM6XvJgBB/" },
];

export const announcements = {
  pinned: {
    title: "The wedding date is revealing soon",
    text: "Odyssey returns as Band Baaja Odyssey. Two days, over 50 events and one very large guest list at IIIT-Delhi, Okhla.",
  },
  items: [
    { kind: "Team", title: "The organising committee is here", text: "25 people across 10 teams are planning the wedding.", href: "/team" },
    { kind: "Campus", title: "Campus ambassador applications", text: "Opening soon. Bring your college to the baraat.", href: "/campus-ambassador" },
    { kind: "Artists", title: "Nirvana Night artist", text: "To be announced. You will hear it here first.", href: "/artists" },
    { kind: "Passes", title: "Pass prices and dates", text: "To be announced.", href: "/passes" },
  ],
};
