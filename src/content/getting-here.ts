// Passes, My Passes, My Registrations, Accommodation, Travel Guide and Campus Map.

export const passes = [
  { slug: "baraati", tone: "cream", name: "baraati", days: "One day", text: "Entry on the day you choose, with all daytime events.", price: "Price to be announced", picture: "/img/elephant.webp", fit: "contain" },
  { slug: "sangeet", tone: "gold", name: "sangeet", days: "Both days", text: "Entry on both days, with all daytime events.", price: "Price to be announced", picture: "/img/folk.webp", fit: "cover" },
  { slug: "shaadi", tone: "indigo", name: "shaadi", days: "Both days and Reception night", text: "Everything, including the closing night.", price: "Price to be announced", picture: "/img/dancer.webp", fit: "contain" },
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
  { id: "swagat", name: "swagat dwaar", short: "Swagat Dwaar", text: "The wedding gate. Come in under the marigolds, collect your band and follow the dhol.", at: [-13, 4.5], venues: [],
    always: [{ label: "All day", title: "Entry and pass check", note: "Bring your photo ID" }, { label: "All day", title: "Dhol welcome", note: "Times to be announced" }] },
  { id: "mandap", name: "the mandap", short: "The Mandap", text: "The main stage on the ground. Flagship competitions by day, The Reception by night.", at: [-9.6, 9.6], venues: ["Main Stage"],
    always: [{ day: 2, label: "Finale", title: "Nirvana Night", note: "Time to be confirmed" }] },
  { id: "sangeet", name: "sangeet stage", short: "Sangeet Stage", text: "The open stage at the OAT. Put your name on the list and get up.", at: [-2.8, 9.8], venues: ["OAT"] },
  { id: "halwai", name: "halwai gali", short: "Halwai Gali", text: "The food street. Chaat, regional plates and dessert, laid out like a wedding buffet.", at: [3.8, 9], venues: ["Brewbakes Open Area"],
    always: [{ label: "All day", title: "Food stalls", note: "Hours to be announced" }] },
  { id: "lectures", name: "lecture halls", short: "Lecture halls", text: "Cook-offs in the lift lobby, and whatever is happening out front.", at: [0.9, -1.4], venues: ["Lift Lobby", "Front of LHC"] },
  { id: "academic", name: "academic block", short: "Academic block", text: "Quizzes inside, long conversations on the lawn.", at: [6.4, -1.4], venues: ["C01", "Old Acad Lawn"] },
  { id: "rnd", name: "the rnd block", short: "R&D block", text: "Rooms, lobby and parking, all taken over for two days.", at: [11.7, 10.4], venues: ["A006", "A007", "A106", "B003", "B105", "RnD Ground Floor Lobby", "RnD Parking Area", "RnD Parking and Lobby", "Centre Stage, RnD Parking"] },
];

/** Buildings on the 3D sketch: name, centre x and z, width, depth, height. In the order of the team's campus map, from the gate along the road. */
export const buildings: [string, number, number, number, number, number][] = [
  ["Hostel", -9, -1.4, 4, 4, 5.6],
  ["Boys and girls hostels", -11.6, -10, 3.8, 4, 4.8],
  ["Student Centre", -4, -1.2, 3.4, 3.4, 2.2],
  ["Lecture halls", 0.9, -1.4, 4.8, 4, 3],
  ["Faculty residences", -4, -10.8, 3.4, 3.4, 4.6],
  ["Old Academic block", 6.4, -1.4, 4.6, 4, 3.8],
  ["Sports complex", 2.4, -9.6, 6, 4.6, 1.5],
  ["Library", 12.2, -1.2, 3.6, 3.6, 2.6],
  ["R&D block", 11.7, 10.4, 3.6, 4, 4.6],
];
