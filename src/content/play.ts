// Treasure Hunt, Photo Booth, Guestbook, Leaderboard, Merchandise and Live Updates.
// Names, scores and feed items below are samples.

export const hunt = {
  stops: ["The gate", "The OAT", "Halwai Gali", "Locked", "Locked", "Locked"],
  startAt: 3,
  clues: {
    3: { text: "I’m round, I’m sticky, I’m gone in two bites. Count the counters where I’m made and look under the last.", hint: "Think of the sweet that swims in syrup.", code: "GULA" },
    4: { text: "Everyone signs me, nobody marks me. I’m quiet by day and full the night before.", hint: "It has more books than people.", code: "BOOK" },
    5: { text: "Two sticks speak and the whole gate walks. Find where I rest when the baraat stops.", hint: "Listen near the entry.", code: "DHOL" },
    6: { text: "Four pillars, one roof of flowers, and a stage that ends the wedding. Look behind it.", hint: "The biggest stage on the ground.", code: "JUTI" },
  } as Record<number, { text: string; hint: string; code: string }>,
};

export const signatures = [
  { text: "Came for the chaat, stayed for the dhol. My feet still hurt.", from: "Riya, first year" },
  { text: "Met my whole friend group in the momo line. Best wedding I wasn’t invited to.", from: "Kabir and four others" },
];
export const pinned = [
  { text: "The bride in pixel shades is me.", from: "Ananya", tone: "gold" },
  { text: "Lost my voice at Nirvana Night. Worth it.", from: "Dev", tone: "cream" },
  { text: "Halwai uncle gave me extra jalebi. Vote him for convenor.", from: "Meher", tone: "pink" },
  { text: "We came second. We are still telling everyone we won.", from: "Team Baraati", tone: "lilac" },
  { text: "Mom saw the photos. Mom wants to come next year.", from: "Ishaan", tone: "cream" },
  { text: "See you at the next wedding.", from: "Zoya", tone: "gold" },
];

export type Rank = { name: string; from?: string; points: number };
export const boards: Record<string, { note: string; you: string; ranks: Rank[] }> = {
  Ambassadors: { note: "240 points to reach the top 30", you: "You", ranks: [
    { name: "Rohan", points: 9860 }, { name: "Aditi", points: 8420 }, { name: "Sana", points: 7915 },
    { name: "Neel", from: "South campus", points: 7240 }, { name: "Farah", from: "North campus", points: 6980 }, { name: "Vikram", from: "Noida", points: 6410 },
    { name: "Tara", from: "Gurugram", points: 6005 }, { name: "Jai", from: "Dwarka", points: 5870 } ] },
  Colleges: { note: "600 points to reach the top 30", you: "Your college", ranks: [
    { name: "College A", points: 41200 }, { name: "College B", points: 38650 }, { name: "College C", points: 35100 },
    { name: "College D", from: "South Delhi", points: 29800 }, { name: "College E", from: "North Delhi", points: 27450 }, { name: "College F", from: "Noida", points: 22900 } ] },
  "Treasure hunt": { note: "Two teams are ahead of you", you: "Your team", ranks: [
    { name: "Juti Chor", points: 600 }, { name: "Team Baraati", points: 550 }, { name: "Momo Line", points: 500 },
    { name: "Late Guests", from: "Clue 5", points: 450 }, { name: "The Cousins", from: "Clue 4", points: 400 }, { name: "Plus Ones", from: "Clue 4", points: 350 } ] },
};
export const pointRules = [
  { points: 20, text: "for each friend who registers" },
  { points: 50, text: "for each pass bought with your link" },
  { points: 100, text: "for bringing a full competition team" },
];

export const merch = [
  { id: "hoodie", name: "Hoodie", text: "For the 6 am shuttle", word: "shaadi", tone: "night" },
  { id: "tote", name: "Tote", text: "Fits one laptop, nine samosas", word: "shagun", tone: "cream" },
  { id: "cap", name: "Cap", text: "Not a safa, but close", word: "o", tone: "rani" },
  { id: "stickers", name: "Stickers", text: "Six in a pack", word: "ody", tone: "pink" },
  { id: "scarf", name: "Bandhani scarf", text: "Also a table cover", word: "", tone: "maroon" },
];

export const live = {
  clock: "Saturday 30, 4:20 pm",
  now: { where: "On now at the Mandap", title: "street dance", text: "Crew 5 of 12. Standing room only, side gate is faster." },
  feed: [
    { time: "4:18", kind: "Halwai Gali", text: "Jalebi counter is back. The queue is shorter than it looks." },
    { time: "4:05", kind: "Change of plan", text: "Debate moves from 4:30 to 5:00. Same room." },
    { time: "3:50", kind: "Sangeet Stage", text: "Open mic list has three spots left before sunset." },
    { time: "3:30", kind: "Lost and found", text: "A black backpack with a bride sticker is at the help desk." },
    { time: "3:10", kind: "Results", text: "Face painting winners are up on the board." },
  ],
  crowd: [
    { place: "Mandap", word: "Packed", level: 95 },
    { place: "Halwai Gali", word: "Lively", level: 68 },
    { place: "Sangeet Stage", word: "Easy", level: 36 },
    { place: "Swagat Dwaar", word: "Walk in", level: 14 },
  ],
};
