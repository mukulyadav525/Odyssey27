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
export type MapStop = { id: string; name: string; short: string; text: string; at: [number, number]; top: [number, number, number]; venues: string[]; always?: Always[] };

/** Stops on the 3D map, in the units of campus-plan.ts. `at` is where you arrive on the ground, `top` is the point its name hangs from. */
export const stops: MapStop[] = [
  { id: "swagat", name: "swagat dwaar", short: "Swagat Dwaar", text: "The wedding gate. Come in under the mirror-work toran, collect your band and follow the dhol.", at: [-4.4, -10], top: [-4.4, 2.2, -10], venues: [],
    always: [{ label: "All day", title: "Entry and pass check", note: "Bring your photo ID" }, { label: "All day", title: "Dhol welcome", note: "Times to be announced" }] },
  { id: "mandap", name: "the mandap", short: "The Mandap", text: "The main stage on the ground. Flagship competitions by day, The Reception by night.", at: [5.5, -17], top: [6.95, 2.5, -18.1], venues: ["Main Stage"],
    always: [{ day: 2, label: "Finale", title: "Nirvana Night", note: "To be confirmed" }] },
  { id: "sangeet", name: "sangeet stage", short: "Sangeet Stage", text: "The open stage at the OAT. Put your name on the list and get up.", at: [-3.6, 24], top: [-3.9, 1.3, 21.6], venues: ["OAT"] },
  { id: "halwai", name: "halwai gali", short: "Halwai Gali", text: "The food street. Chaat, regional plates and dessert, laid out like a wedding buffet.", at: [-0.9, 17], top: [-0.9, 0.9, 17], venues: ["Brewbakes Open Area"],
    always: [{ label: "All day", title: "Food stalls", note: "Hours to be announced" }] },
  { id: "lectures", name: "lecture halls", short: "Lecture halls", text: "Cook-offs in the lift lobby, and whatever is happening out front.", at: [4.2, 8.6], top: [5.4, 2.8, 10.6], venues: ["Lift Lobby", "Front of LHC"] },
  { id: "academic", name: "academic block", short: "Academic block", text: "Quizzes inside, long conversations on the lawn.", at: [-2.75, 19], top: [1.8, 2.4, 19], venues: ["C01", "Old Acad Lawn"] },
  { id: "rnd", name: "the R&D block", short: "R&D block", text: "Rooms, lobby and parking, all taken over for two days.", at: [-6.9, 26.4], top: [-7.4, 3.6, 27.9], venues: ["A006", "A007", "A106", "B003", "B105", "RnD Ground Floor Lobby", "RnD Parking Area", "RnD Parking and Lobby", "Centre Stage, RnD Parking"] },
];
