// Passes, My Passes, My Registrations, Accommodation, Travel Guide and Campus Map.

export const passes = [
  { slug: "baraati", name: "baraati", days: "One day", text: "Entry on the day you choose, with all daytime events.", price: "Price to be announced", picture: "/img/elephant.webp", fit: "contain" },
  { slug: "sangeet", name: "sangeet", days: "Both days", text: "Entry on both days, with all daytime events.", price: "Price to be announced", picture: "/img/folk.webp", fit: "cover" },
  { slug: "shaadi", name: "shaadi", days: "Both days and Reception night", text: "Everything, including the closing night.", price: "Price to be announced", picture: "/img/dancer.webp", fit: "contain" },
];

export const passSteps = [
  { title: "Pick a pass", text: "Add your name, college and email." },
  { title: "Get your ticket", text: "It lands on My pass with a QR code." },
  { title: "Scan and enter", text: "Bring a photo ID that matches the name." },
];

/** Sample diary. Hours are on a 24-hour clock. `lane` puts clashing events side by side. */
export const diary = [
  { id: "mehendi", day: 0, from: 11, to: 13.5, note: "Workshop, seat 14", tone: "gold", spot: "Confirmed", lane: "full" },
  { id: "street dance", day: 0, from: 15, to: 18, note: "The Mandap, crew of 8", tone: "rani", spot: "Confirmed", lane: "full" },
  { id: "rangoli", day: 1, from: 12, to: 14, note: "Workshop", tone: "indigo", spot: "Waiting list", lane: "left" },
  { id: "debate", day: 1, from: 12.5, to: 14.5, note: "Literature", tone: "rani", spot: "Confirmed", lane: "right" },
  { id: "nirvana night", day: 1, from: 19, to: 21.5, note: "The Reception", tone: "maroon", spot: "", lane: "full" },
];

export const stay = [
  { label: "Rooms", text: "Location and type to be announced" },
  { label: "Price", text: "To be announced" },
  { label: "Check-in", text: "To be announced" },
  { label: "Check-out", text: "To be announced" },
  { label: "Bring", text: "College ID, a government photo ID and your Odyssey pass" },
];

export const routes = [
  { from: "metro", tone: "gold", title: "Get down at Govind Puri", steps: ["The campus is close to Govind Puri Metro Station. Come out, then walk or take an auto to the main gate."] },
  { from: "station", tone: "rani", title: "New Delhi, Old Delhi or Nizamuddin", steps: ["Okhla is the closest railway station, but not all trains stop there. From any of the four, take an Ola, Uber or auto straight to IIIT-Delhi."] },
  { from: "airport", tone: "indigo", title: "T3 for international, T1 for domestic", steps: ["Pre-paid taxi counters inside the terminal have fixed fares, so no haggling. Uber and Ola also run airport pickups. No signal? Book at their counters near the car park."] },
  { from: "road", tone: "maroon", title: "From Nehru Place, on Outer Ring Road", steps: [
    "After half a kilometre, turn right under the first flyover.",
    "300 m on, turn left under Govind Puri Metro Station.",
    "Another 300 m, take the left at the fork.",
    "Follow the IIIT-D signs. The gate is 500 m ahead.",
  ] },
];

export type MapStop = { id: string; name: string; short: string; text: string; at: [number, number]; now: Record<"fri" | "sat", { label: string; title: string; note: string }[]> };

const tba = "Time to be announced";
/** Stops on the 3D map. `at` is the position on the sketch, in map units from the centre. */
export const stops: MapStop[] = [
  { id: "swagat", name: "swagat dwaar", short: "Swagat Dwaar", text: "The wedding gate. Come in under the marigolds, collect your band and follow the dhol.", at: [12.6, 4.5], now: {
    fri: [{ label: "All day", title: "Entry and pass check", note: "Bring your photo ID" }, { label: "Next up", title: "Dhol welcome", note: tba }],
    sat: [{ label: "All day", title: "Entry and pass check", note: "Bring your photo ID" }, { label: "Next up", title: "Dhol welcome", note: tba }] } },
  { id: "mandap", name: "the mandap", short: "The Mandap", text: "The main stage on the ground. Flagship competitions by day, The Reception by night.", at: [-10, 8.8], now: {
    fri: [{ label: "Next up", title: "Street dance", note: tba }, { label: "Later", title: "Stage play", note: tba }],
    sat: [{ label: "Next up", title: "Stage play", note: tba }, { label: "Finale", title: "Nirvana Night", note: "Saturday, to be confirmed" }] } },
  { id: "sangeet", name: "sangeet stage", short: "Sangeet Stage", text: "The open stage at the OAT. Put your name on the list and get up.", at: [-2.8, 9.8], now: {
    fri: [{ label: "Next up", title: "Open mic", note: tba }, { label: "Later", title: "Sangeet Night", note: tba }],
    sat: [{ label: "Next up", title: "Dance off", note: tba }, { label: "Later", title: "Open mic", note: tba }] } },
  { id: "halwai", name: "halwai gali", short: "Halwai Gali", text: "The food street. Chaat, regional plates and dessert, laid out like a wedding buffet.", at: [3.8, 9], now: {
    fri: [{ label: "All day", title: "Food stalls", note: "Hours to be announced" }],
    sat: [{ label: "All day", title: "Food stalls", note: "Hours to be announced" }, { label: "Also", title: "The Art Market", note: "10 to 11 am" }] } },
];

/** Buildings on the 3D sketch: name, centre x and z, width, depth, height. Check against the official campus plan. */
export const buildings: [string, number, number, number, number, number][] = [
  ["Hostel H1", -11.5, -10.8, 4, 4, 5.6],
  ["Hostel H2", -11.8, -5, 3.6, 3.6, 4.4],
  ["Faculty", -6.4, -10.8, 3, 3.4, 4.6],
  ["Lecture halls", -5.2, -3.8, 5, 4, 3],
  ["Library", 0.8, -1.4, 4, 3.4, 2.4],
  ["Academic block", 8, -2.4, 6.5, 4, 3.6],
  ["Sports", 2.4, -9.6, 6.4, 4.6, 1.5],
  ["Dining", 7.8, 11.6, 2.8, 2.8, 1.6],
  ["R&D block", 11.7, 10.4, 3.6, 4, 4.6],
];
