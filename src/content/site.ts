// Everything the menu, footer and pop-up card need to know about the site.
// Change a name or a link here and it changes everywhere.

export const site = {
  name: "Band Baaja Odyssey",
  /** Shown wherever a date would stand. Put the dates here once they are announced. */
  dates: "Revealing soon",
  place: "IIIT-Delhi, Okhla Phase III, New Delhi",
  email: "odyssey@iiitd.ac.in",
  instagram: "https://instagram.com/iiitdodyssey",
  handle: "@iiitdodyssey",
  registration: "https://unstop.com/college-fests/odyssey27-indraprastha-institute-of-information-technology-iiit-delhi-609081",
  /** Set this to the opening time, such as "2030-01-01T09:00:00+05:30", and the sealed countdown on Home starts running. */
  startsAt: "",
  maps: "https://www.google.com/maps/search/?api=1&query=IIIT-Delhi+Okhla+Phase+III",
};

export const mainNav = [
  { name: "Schedule", href: "/schedule" },
  { name: "Events", href: "/events" },
  { name: "Sponsors", href: "/sponsors" },
  { name: "Team", href: "/team" },
  { name: "Contact", href: "/contact" },
];

export type Room = {
  name: string;
  line: string;
  picture: string;
  pages: { name: string; href: string }[];
};

export const rooms: Room[] = [
  {
    name: "The fest",
    line: "How it began, and what’s new.",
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
    picture: "/img/dancer.webp",
    pages: [
      { name: "Schedule", href: "/schedule" },
      { name: "Events", href: "/events" },
      { name: "Artist Lineup", href: "/artists" },
    ],
  },
  {
    name: "Getting here",
    line: "Get in, get around, stay over.",
    picture: "/img/baraat.webp",
    pages: [
      { name: "Passes", href: "/passes" },
      { name: "Accommodation", href: "/accommodation" },
      { name: "Travel Guide", href: "/travel" },
      { name: "Campus Map", href: "/map" },
    ],
  },
  {
    name: "Play along",
    line: "Take photos.",
    picture: "/img/juti.svg",
    pages: [
      { name: "Digital Photo Booth", href: "/photo-booth" },
    ],
  },
  {
    name: "The family",
    line: "The people paying for and planning it.",
    picture: "/img/emblem.webp",
    pages: [
      { name: "Organising Team", href: "/team" },
      { name: "Campus Ambassador", href: "/campus-ambassador" },
      { name: "Sponsors", href: "/sponsors" },
      { name: "Sponsor Odyssey", href: "/sponsor-us" },
      { name: "Media & Press", href: "/press" },
    ],
  },
  {
    name: "Help",
    line: "Rules, answers and numbers to call.",
    picture: "/img/elephant.webp",
    pages: [
      { name: "Contact Us", href: "/contact" },
      { name: "FAQs", href: "/faqs" },
      { name: "House Rules", href: "/code-of-conduct" },
    ],
  },
];
