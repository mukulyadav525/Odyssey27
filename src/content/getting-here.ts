// Passes, My Registrations, Accommodation and Travel Guide. The campus model is in campus.ts.

export const passes = [
  { slug: "baraati", name: "baraati", days: "One day", text: "Entry on the day you choose,\nwith all daytime events", price: "Price to be announced" },
  { slug: "sangeet", name: "sangeet", days: "Both days", text: "Entry on both days,\nwith all daytime events", price: "Price to be announced" },
  { slug: "shaadi", name: "shaadi", days: "Both days and Reception night", text: "Everything, including the\nclosing night", price: "Price to be announced" },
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
