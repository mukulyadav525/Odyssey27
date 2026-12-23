// Everything the menu, footer and pop-up card need to know about the site.
// Change a name or a link here and it changes everywhere.

export const site = {
  name: "Band Baaja Odyssey",
  dates: "30 and 31 January 2027",
  place: "IIIT-Delhi, Okhla Phase III, New Delhi",
  email: "odyssey@iiitd.ac.in",
  instagram: "https://instagram.com/iiitdodyssey",
  handle: "@iiitdodyssey",
  startsAt: "2027-01-30T09:00:00+05:30",
  maps: "https://www.google.com/maps/search/?api=1&query=IIIT-Delhi+Okhla+Phase+III",
};

export const mainNav = [
  { word: "schedule", href: "/schedule" },
  { word: "events", href: "/events" },
  { word: "spons", href: "/sponsors", label: "Sponsors" },
  { word: "team", href: "/team" },
  { word: "contact", href: "/contact" },
  { word: "donate", href: "/shagun" },
];

export type Room = {
  name: string;
  line: string;
  /** Pop-up card colours: left wall and its top edge, right wall and its top edge, page buttons, floor. */
  wall: [colour: string, edge: string, ink: string];
  side: [colour: string, edge: string];
  button: [colour: string, ink: string];
  floor: string;
  stand: "elephant" | "dancer" | "baraat" | "juti" | "dholak" | "bell";
  pages: { name: string; href: string; footer?: string }[];
};

export const rooms: Room[] = [
  {
    name: "The fest",
    line: "How it began, and what’s new.",
    wall: ["#a6133a", "#f0a93b", "#fff3dc"], side: ["#f0a93b", "#5d1004"], button: ["#5d1004", "#fff3dc"], floor: "#f6dcb4",
    stand: "elephant",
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
    wall: ["#2a1650", "#f0a93b", "#fff3dc"], side: ["#a6133a", "#f0a93b"], button: ["#fbe8cf", "#5d1004"], floor: "#f0c987",
    stand: "dancer",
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
    wall: ["#f0a93b", "#5d1004", "#5d1004"], side: ["#302849", "#f0a93b"], button: ["#fbe8cf", "#5d1004"], floor: "#f6dcb4",
    stand: "baraat",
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
    wall: ["#b5527c", "#f0a93b", "#fff3dc"], side: ["#2a1650", "#f0a93b"], button: ["#fbe8cf", "#5d1004"], floor: "#f0c987",
    stand: "juti",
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
    wall: ["#5d1004", "#f0a93b", "#fff3dc"], side: ["#f0a93b", "#5d1004"], button: ["#5d1004", "#fff3dc"], floor: "#f4b5a6",
    stand: "dholak",
    pages: [
      { name: "Organising Team", href: "/team" },
      { name: "Campus Ambassador", href: "/campus-ambassador" },
      { name: "Sponsors", href: "/sponsors" },
      { name: "Sponsorship Opportunities", footer: "Sponsor Odyssey", href: "/sponsor-us" },
      { name: "Media & Press", href: "/press" },
      { name: "Shagun", href: "/shagun" },
    ],
  },
  {
    name: "Help",
    line: "Rules, answers and numbers to call.",
    wall: ["#302849", "#f0a93b", "#fff3dc"], side: ["#d98a94", "#f0a93b"], button: ["#5d1004", "#fff3dc"], floor: "#f6dcb4",
    stand: "bell",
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
