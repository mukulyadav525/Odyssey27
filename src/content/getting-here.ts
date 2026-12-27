// Passes, My Passes, My Registrations, Accommodation, Travel Guide and Campus Map.

export const passes = [
  { slug: "baraati", name: "Baraati", tone: "cream", days: "One day", text: "Entry on the day you choose, with all daytime events.", price: "Price to be announced", picture: "/img/elephant.webp", fit: "contain" },
  { slug: "sangeet", name: "Sangeet", tone: "gold", days: "Both days", text: "Entry on both days, with all daytime events.", price: "Price to be announced", picture: "/img/folk.webp", fit: "cover" },
  { slug: "shaadi", name: "Shaadi", tone: "indigo", days: "Both days and Reception night", text: "Everything, including the closing night.", price: "Price to be announced", picture: "/img/dancer.webp", fit: "contain" },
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

type Always = { day?: 1 | 2; label: string; title: string; note: string };
/** `venues` are the places from events.ts that belong to this stop, and `always` is shown as well as the events. */
export type MapStop = { id: string; name: string; short: string; text: string; at: [number, number]; venues: string[]; always?: Always[] };

/** Stops on the 3D map. `at` is the position on the sketch, in map units from the centre. */
export const stops: MapStop[] = [
  { id: "swagat", name: "swagat dwaar", short: "Swagat Dwaar", text: "The wedding gate. Come in under the mirror-work toran, collect your band and follow the dhol.", at: [-13.4, 2.6], venues: [],
    always: [{ label: "All day", title: "Entry and pass check", note: "Bring your photo ID" }, { label: "All day", title: "Dhol welcome", note: "Times to be announced" }] },
  { id: "mandap", name: "the mandap", short: "The Mandap", text: "The main stage on the ground. Flagship competitions by day, The Reception by night.", at: [-14.2, -1.2], venues: ["Main Stage"],
    always: [{ day: 2, label: "Finale", title: "Nirvana Night", note: "To be confirmed" }] },
  { id: "sangeet", name: "sangeet stage", short: "Sangeet Stage", text: "The open stage at the OAT. Put your name on the list and get up.", at: [-3.2, 2.9], venues: ["OAT"] },
  { id: "halwai", name: "halwai gali", short: "Halwai Gali", text: "The food street. Chaat, regional plates and dessert, laid out like a wedding buffet.", at: [-7.5, 2.7], venues: ["Brewbakes Open Area"],
    always: [{ label: "All day", title: "Food stalls", note: "Hours to be announced" }] },
  { id: "lectures", name: "lecture halls", short: "Lecture halls", text: "Cook-offs in the lift lobby, and whatever is happening out front.", at: [2.4, -4.9], venues: ["Lift Lobby", "Front of LHC"] },
  { id: "academic", name: "academic block", short: "Academic block", text: "Quizzes inside, long conversations on the lawn.", at: [9.3, -0.9], venues: ["C01", "Old Acad Lawn"] },
  { id: "rnd", name: "the R&D block", short: "R&D block", text: "Rooms, lobby and parking, all taken over for two days.", at: [14.8, 6], venues: ["A006", "A007", "A106", "B003", "B105", "RnD Ground Floor Lobby", "RnD Parking Area", "RnD Parking and Lobby", "Centre Stage, RnD Parking"] },
];

/** Buildings on the 3D sketch: name, centre x and z, width, depth, height, turn. Placed from the team's convocation map and the institute's campus picture. */
export const buildings: [string, number, number, number, number, number, number][] = [
  ["Hostel H1", -13.6, -7.4, 2, 4.6, 5.6, -0.3],
  ["Hostel H2", -10.4, -6.7, 2, 4.4, 4.8, -0.1],
  ["Sports", -11.4, 7.2, 5.4, 3, 1.5, 0.35],
  ["Student centre", -5.1, -6.1, 4, 3.2, 2.4, -0.25],
  ["Lecture halls", 2.4, -4.9, 8.6, 2.6, 3, -0.27],
  ["Academic block", 9.3, -0.9, 4, 3.8, 3.6, -0.15],
  ["Library", 14, 0.2, 2.6, 2, 2.4, -0.3],
  ["R&D block", 15.4, 6.4, 2.6, 8, 4.8, -0.3],
];

/** The road from the main gate to the R&D block, and the lawns as centre x and z, width and depth. */
export const road: [number, number][] = [[-14.2, 3.6], [-12, -0.6], [-9.2, -2.2], [-6, -2.6], [-2, -2.5], [2, -1.9], [4.7, 0.6], [5.6, 2.4], [8.6, 2.8], [9.4, 4.4], [9.6, 6.3], [13.6, 6.6]];
export const lawns: [number, number, number, number][] = [[-15.4, -1.2, 6.4, 6.4], [6.6, 5.8, 3.4, 4.6], [11.7, 4.3, 3.4, 3], [11.4, 9.3, 3.2, 3.4], [-3.2, 3.2, 7, 5.4]];
