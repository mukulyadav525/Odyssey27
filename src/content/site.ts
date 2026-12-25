// Everything the menu, footer and pop-up card need to know about the site.
// Change a name or a link here and it changes everywhere.

export const site = {
  name: "Band Baaja Odyssey",
  /** Shown wherever the fest dates go. Put the real dates back here once they are announced. */
  dates: "Revealing soon",
  place: "IIIT-Delhi, Okhla Phase III, New Delhi",
  email: "odyssey@iiitd.ac.in",
  instagram: "https://instagram.com/iiitdodyssey",
  handle: "@iiitdodyssey",
  /** When the countdown ends, such as "2027-03-01T09:00:00+05:30". While it is empty, Home says "Revealing soon" and gives no dates away. */
  startsAt: "",
  maps: "https://www.google.com/maps/search/?api=1&query=IIIT-Delhi+Okhla+Phase+III",
};

export const mainNav = [
  { word: "schedule", href: "/schedule" },
  { word: "events", href: "/events" },
  { word: "sponsors", href: "/sponsors" },
  { word: "team", href: "/team" },
  { word: "contact", href: "/contact" },
  { word: "donate", href: "/shagun" },
];

export type Room = {
  name: string;
  line: string;
  /** Left wall, right wall, right wall text and floor colours of the pop-up card room. */
  wall: string;
  side: string;
  sideInk: string;
  floor: string;
  picture: string;
  pages: { name: string; href: string }[];
};

export const rooms: Room[] = [
  {
    name: "The fest",
    line: "How it began, and what’s new.",
    wall: "#a6133a", side: "#f0a93b", sideInk: "#5d1004", floor: "#7d1f2a",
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
    wall: "#2a1650", side: "#a6133a", sideInk: "#fbe8cf", floor: "#f6d9b2",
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
    wall: "#5d1004", side: "#f0a93b", sideInk: "#5d1004", floor: "#f6d9b2",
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
    line: "Find the shoes or leave a wish.",
    wall: "#f0a93b", side: "#2a1650", sideInk: "#fbe8cf", floor: "#5d1004",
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
    line: "Meet the organisers and sponsors.",
    wall: "#a6133a", side: "#fbe8cf", sideInk: "#5d1004", floor: "#fbe8cf",
    picture: "/img/odyssey-logo.webp",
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
    wall: "#2a1650", side: "#f0a93b", sideInk: "#5d1004", floor: "#5d1004",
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

/** The short list in the footer. Everything else is in the pop-up card. */
export const footerGroups = [
  { name: "The wedding", links: [{ name: "Schedule", href: "/schedule" }, { name: "Events", href: "/events" }, { name: "Passes", href: "/passes" }] },
  { name: "Getting here", links: [{ name: "Travel guide", href: "/travel" }, { name: "Campus map", href: "/map" }, { name: "Accommodation", href: "/accommodation" }] },
  { name: "The family", links: [{ name: "Team", href: "/team" }, { name: "Sponsors", href: "/sponsors" }, { name: "Contact us", href: "/contact" }] },
  { name: "Help", links: [{ name: "FAQs", href: "/faqs" }, { name: "Emergency contacts", href: "/emergency" }, { name: "Privacy policy", href: "/privacy" }] },
];
