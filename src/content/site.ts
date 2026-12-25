// Everything the menu, the footer and the pop-up card on Home need to know about the site.
// Change a name or a link here and it changes everywhere.

export const site = {
  name: "Band Baaja Odyssey",
  /** Shown wherever a date would stand. Put the dates here once they are announced. */
  dates: "Revealing soon",
  place: "IIIT-Delhi, Okhla Phase III, New Delhi",
  email: "odyssey@iiitd.ac.in",
  instagram: "https://instagram.com/iiitdodyssey",
  handle: "@iiitdodyssey",
  /** Set both once the dates are announced, such as "2030-01-01T09:00:00+05:30". Until then the countdown on Home stays sealed. */
  startsAt: "",
  endsAt: "",
  maps: "https://www.google.com/maps/search/?api=1&query=IIIT-Delhi+Okhla+Phase+III",
};

export const mainNav = [
  { name: "Schedule", href: "/schedule" },
  { name: "Events", href: "/events" },
  { name: "Sponsors", href: "/sponsors" },
  { name: "Team", href: "/team" },
  { name: "Contact", href: "/contact" },
  { name: "Donate", href: "/shagun" },
];

/** The footer keeps to the pages people look for at the bottom. Everything else is in the menu. */
export const footerLinks = {
  main: [
    { name: "Schedule", href: "/schedule" },
    { name: "Events", href: "/events" },
    { name: "Passes", href: "/passes" },
    { name: "Team", href: "/team" },
    { name: "Sponsors", href: "/sponsors" },
    { name: "Contact", href: "/contact" },
    { name: "FAQs", href: "/faqs" },
    { name: "Emergency", href: "/emergency" },
  ],
  small: [
    { name: "Code of Conduct", href: "/code-of-conduct" },
    { name: "Terms", href: "/terms" },
    { name: "Privacy", href: "/privacy" },
    { name: "Refunds", href: "/refunds" },
  ],
};

export type Room = {
  name: string;
  line: string;
  /** Colours of the pop-up card room: left wall and its words, right wall, the link tiles on it, and the floor. */
  wall: string;
  wallInk: string;
  side: string;
  tile: string;
  tileInk: string;
  floor: string;
  /** The strip along the top of the left and right walls. */
  trims: [string, string];
  picture: string;
  pages: { name: string; href: string }[];
};

export const rooms: Room[] = [
  {
    name: "The fest",
    line: "How it began, and what’s new.",
    wall: "#a6133a", wallInk: "#fbe8cf", side: "#f0a93b", tile: "#5d1004", tileInk: "#fbe8cf", floor: "#f6d9b2", trims: ["#f0a93b", "#5d1004"],
    picture: "/img/elephant.webp",
    pages: [
      { name: "Home", href: "/" },
      { name: "About Odyssey", href: "/about" },
      { name: "Past Editions", href: "/past-editions" },
      { name: "Aftermovies", href: "/aftermovies" },
      { name: "Gallery", href: "/gallery" },
      { name: "Announcements", href: "/announcements" },
    ],
  },
  {
    name: "The functions",
    line: "On stage and off it.",
    wall: "#2a1650", wallInk: "#fbe8cf", side: "#a6133a", tile: "#fbe8cf", tileInk: "#5d1004", floor: "#f0c987", trims: ["#f0a93b", "#f0a93b"],
    picture: "/img/dancer.webp",
    pages: [
      { name: "Schedule", href: "/schedule" },
      { name: "Events", href: "/events" },
      { name: "Competitions", href: "/competitions" },
      { name: "Workshops", href: "/workshops" },
      { name: "Artist Lineup", href: "/artists" },
      { name: "Special Guests", href: "/guests" },
    ],
  },
  {
    name: "Getting here",
    line: "Get in, get around, stay over.",
    wall: "#f0a93b", wallInk: "#5d1004", side: "#302849", tile: "#fbe8cf", tileInk: "#5d1004", floor: "#f6d9b2", trims: ["#5d1004", "#f0a93b"],
    picture: "/img/baraat.webp",
    pages: [
      { name: "Passes", href: "/passes" },
      { name: "My Passes", href: "/my-passes" },
      { name: "My Registrations", href: "/my-registrations" },
      { name: "Accommodation", href: "/accommodation" },
      { name: "Travel Guide", href: "/travel" },
      { name: "Campus Map", href: "/map" },
    ],
  },
  {
    name: "Play along",
    line: "Games, photos and bragging rights.",
    wall: "#a4456d", wallInk: "#fbe8cf", side: "#2a1650", tile: "#fbe8cf", tileInk: "#5d1004", floor: "#f0c987", trims: ["#f0a93b", "#f0a93b"],
    picture: "/img/juti.svg",
    pages: [
      { name: "Treasure Hunt", href: "/treasure-hunt" },
      { name: "Digital Photo Booth", href: "/photo-booth" },
      { name: "Guestbook", href: "/guestbook" },
      { name: "Leaderboard", href: "/leaderboard" },
      { name: "Merchandise", href: "/merch" },
      { name: "Live Updates", href: "/live" },
    ],
  },
  {
    name: "The family",
    line: "The people paying for and planning it.",
    wall: "#5d1004", wallInk: "#fbe8cf", side: "#f0a93b", tile: "#5d1004", tileInk: "#fbe8cf", floor: "#f3b7a6", trims: ["#f0a93b", "#5d1004"],
    picture: "/img/music.webp",
    pages: [
      { name: "Organising Team", href: "/team" },
      { name: "Campus Ambassador", href: "/campus-ambassador" },
      { name: "Sponsors", href: "/sponsors" },
      { name: "Sponsor Odyssey", href: "/sponsor-us" },
      { name: "Media & Press", href: "/press" },
      { name: "Shagun", href: "/shagun" },
    ],
  },
  {
    name: "Help",
    line: "Rules, answers and numbers to call.",
    wall: "#302849", wallInk: "#fbe8cf", side: "#d98a94", tile: "#5d1004", tileInk: "#fbe8cf", floor: "#f6d9b2", trims: ["#f0a93b", "#f0a93b"],
    picture: "/img/umbrella.webp",
    pages: [
      { name: "Contact Us", href: "/contact" },
      { name: "FAQs", href: "/faqs" },
      { name: "Feedback", href: "/feedback" },
      { name: "Lost & Found", href: "/lost-and-found" },
      { name: "Emergency Contacts", href: "/emergency" },
      { name: "Code of Conduct", href: "/code-of-conduct" },
      { name: "Terms & Conditions", href: "/terms" },
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Refund Policy", href: "/refunds" },
    ],
  },
];
