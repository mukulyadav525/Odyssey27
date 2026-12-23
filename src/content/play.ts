// Treasure Hunt, Guestbook, Leaderboard and Live Updates.
// Names, scores, notes and feed items are the samples written in the design.

export const hunt = {
  clue: "“I’m round, I’m sticky, I’m gone in two bites. Count the counters where I’m made and look under the last.”",
  // Where each stop and its label sit on the map.
  stops: [
    { name: "The gate", state: "found", x: 108, y: 698, labelX: 60, labelY: 792 },
    { name: "The OAT", state: "found", x: 288, y: 518, labelX: 355, labelY: 542 },
    { name: "Halwai Gali", state: "now", x: 168, y: 288, labelX: -10, labelY: 312 },
    { name: "Locked", state: "locked", x: 428, y: 158, labelX: 380, labelY: 252 },
    { name: "Locked", state: "locked", x: 578, y: 398, labelX: 530, labelY: 492 },
    { name: "Locked", state: "locked", x: 788, y: 258, labelX: 740, labelY: 352 },
  ] as { name: string; state: "found" | "now" | "locked"; x: number; y: number; labelX: number; labelY: number }[],
};

export const signatures = [
  { text: "Came for the chaat, stayed for the dhol. My feet still hurt.", from: "Riya, first year", y: 90, fromY: 300, size: 66, color: "#5d1004" },
  { text: "Met my whole friend group in the momo line. Best wedding I wasn’t invited to.", from: "Kabir and four others", y: 420, fromY: 610, size: 56, color: "#302849" },
];
export const pinned = [
  { text: "The bride in pixel shades is me.", from: "Ananya", x: 190, y: 1530, turn: 3, color: "#f0a93b" },
  { text: "Lost my voice at Nirvana Night. Worth it.", from: "Dev", x: 725, y: 1530, turn: -2, color: "#fbe8cf" },
  { text: "Halwai uncle gave me extra jalebi. Vote him for convenor.", from: "Meher", x: 1260, y: 1530, turn: 2, color: "#fff3dc" },
  { text: "We came second. We are still telling everyone we won.", from: "Team Baraati", x: 190, y: 1900, turn: -3, color: "#f3b7a6" },
  { text: "Mom saw the photos. Mom wants to come next year.", from: "Ishaan", x: 725, y: 1900, turn: 2, color: "#fbe8cf" },
  { text: "See you at the next wedding.", from: "Zoya", x: 1260, y: 1900, turn: -2, color: "#f0a93b" },
];

// x, y, w, h place the window; the step below it has its own place.
export const podium = [
  { place: 1, name: "Rohan", score: 9860, src: "/img/music.webp", x: 795, y: 670, w: 330, h: 440, stepX: 790, stepY: 1210, stepH: 290, color: "#f0a93b", numeral: 170, numeralY: 1230 },
  { place: 2, name: "Aditi", score: 8420, src: "/img/dance.webp", x: 495, y: 813, w: 290, h: 387, stepX: 470, stepY: 1300, stepH: 200, color: "#fbe8cf", numeral: 110, numeralY: 1320 },
  { place: 3, name: "Sana", score: 7915, src: "/img/art.webp", x: 1135, y: 863, w: 290, h: 387, stepX: 1110, stepY: 1350, stepH: 150, color: "#d98a94", numeral: 110, numeralY: 1370 },
];
export const ranks = [
  { name: "Neel", from: "South campus", score: 7240 },
  { name: "Farah", from: "North campus", score: 6980 },
  { name: "Vikram", from: "Noida", score: 6410 },
  { name: "Tara", from: "Gurugram", score: 6005 },
  { name: "Jai", from: "Dwarka", score: 5870 },
];
export const pointRules = [
  { points: 20, text: "for each friend who registers" },
  { points: 50, text: "for each pass bought with your link" },
  { points: 100, text: "for bringing a full competition team" },
];

export const live = {
  clock: "Saturday 30, 4:20 pm",
  now: { where: "On now at the Mandap", title: "street dance", text: "Crew 5 of 12. Standing room only, side gate is faster." },
  feed: [
    { time: "4:18", kind: "Halwai Gali", text: "Jalebi counter is back. The queue is shorter than it looks." },
    { time: "4:05", kind: "Change of plan", text: "Debate moves from 4:30 to 5:00. Same room.", urgent: true },
    { time: "3:50", kind: "Sangeet Stage", text: "Open mic list has three spots left before sunset." },
    { time: "3:30", kind: "Lost and found", text: "A black backpack with a bride sticker is at the help desk." },
    { time: "3:10", kind: "Results", text: "Face painting winners are up on the board." },
  ],
  crowd: [
    { place: "The Mandap", word: "Packed", level: 94 },
    { place: "Halwai Gali", word: "Lively", level: 62 },
    { place: "Sangeet Stage", word: "Easy", level: 40 },
    { place: "Swagat Dwaar", word: "Walk in", level: 22 },
  ],
};
