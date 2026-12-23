// The campus model on the Campus Map page, measured from the design's drawing.
// The ground is 118.6 by 87.4 units. `at` is a corner of the footprint: along the road from the back gate, then away from it.
// Positions are a sketch. Check them against the official campus plan.

export type Block = {
  name: string; at: [number, number]; size: [along: number, across: number, tall: number]; pink: boolean;
  /** Columns, rows and which windows are lit, for the long side and the short side. */
  windows: [cols: number, rows: number, lit: string][];
};

export const blocks: Block[] = [
  { name: "Hostel H1", at: [6.24, 67.6], size: [11.44, 13.52, 12.58], pink: false, windows: [[4, 11, "10010011011011001001001101101100100100110110"], [5, 11, "0110000110100111100101100001101001111001011000011010011"]] },
  { name: "Faculty", at: [22.88, 68.64], size: [8.32, 12.48, 13.73], pink: true, windows: [[3, 12, "001011110100001011110100001011110100"], [4, 12, "011000111001110001100011100111000110001110011100"]] },
  { name: "Hostel H2", at: [6.24, 49.92], size: [11.44, 12.48, 11.44], pink: false, windows: [[4, 9, "011011001001001101101100100100110110"], [4, 9, "001110011100011000111001110001100011"]] },
  { name: "Lecture halls", at: [35.36, 55.12], size: [16.64, 21.84, 7.02], pink: false, windows: [[6, 6, "100110001100011001110011100110001100"], [8, 6, "110011000110011000110011100110011100110001100110"]] },
  { name: "Library", at: [56.15, 51.99], size: [13.52, 18.72, 5.72], pink: true, windows: [[5, 4, "01100110011001100110"], [7, 4, "0110011001100110011001100110"]] },
  { name: "Academic block", at: [74.87, 64.47], size: [34.32, 11.44, 6.76], pink: false, windows: [[13, 5, "01100110011001100110011001100110011001100110011001100110011001100"], [4, 5, "00111001110001100011"]] },
  { name: "", at: [74.87, 50.95], size: [10.4, 13.52, 6.76], pink: false, windows: [[4, 5, "01101100100100110110"], [5, 5, "1001111001011000011010011"]] },
  { name: "", at: [98.8, 50.95], size: [10.4, 13.52, 6.76], pink: false, windows: [[4, 5, "10010011011011001001"], [5, 5, "0110000110100111100101100"]] },
  { name: "Sports", at: [31.19, 11.44], size: [15.08, 18.72, 4.16], pink: true, windows: [[5, 2, "0110011001"], [7, 2, "01100110011001"]] },
  { name: "Dining", at: [56.68, 17.68], size: [14.04, 13.52, 3.12], pink: false, windows: [[5, 2, "1100110011"], [5, 2, "1100101100"]] },
  { name: "R&D block", at: [77.99, 12.48], size: [22.88, 18.72, 9.15], pink: false, windows: [[8, 8, "0011001101100110110011001001100100110011011001101100110010011001"], [7, 8, "11001100110011001100110011001100110011001100110011001100"]] },
];

export const trees: [number, number][] = [[20.8, 62.4], [20.8, 54.08], [30.16, 61.36], [56.16, 80.08], [30.16, 52.0], [62.39, 80.07], [33.28, 47.84], [68.64, 80.08], [54.08, 47.84], [29.12, 8.32], [71.76, 47.84], [90.48, 57.2], [90.48, 47.84], [74.36, 28.08], [74.36, 16.64], [108.16, 28.08], [87.35, 7.27], [95.68, 6.24], [112.32, 19.76], [108.16, 12.48]];

/** The crowd in front of the stage: position and colour. */
export const crowd: [number, number, number][] = [[7.27, 22.35, 0], [10.92, 10.92, 1], [14.55, 15.59, 2], [18.2, 20.28, 3], [21.84, 8.84, 0], [9.88, 13.52, 1], [13.52, 18.2, 2], [17.16, 6.76, 3], [20.8, 11.44, 0], [8.84, 16.12, 1], [12.48, 20.8, 2], [16.12, 9.36, 3], [19.76, 14.04, 0], [7.8, 18.72, 1], [11.44, 7.28, 2], [15.08, 11.96, 3], [18.72, 16.64, 0], [22.36, 21.32, 1], [10.4, 9.88, 2], [14.04, 14.56, 3], [17.68, 19.24, 0], [21.32, 7.8, 1], [9.36, 12.48, 2], [12.99, 17.15, 3], [16.64, 21.84, 0], [20.28, 10.4, 1], [8.32, 15.08, 2], [11.96, 19.76, 3], [15.6, 8.32, 0], [19.24, 13.0, 1], [7.28, 17.68, 2], [10.92, 22.36, 3], [14.56, 10.92, 0], [18.2, 15.6, 1], [21.84, 20.28, 2], [9.88, 8.84, 3], [13.52, 13.52, 0], [17.16, 18.2, 1], [20.8, 6.76, 2], [8.84, 11.44, 3], [12.48, 16.12, 0], [16.12, 20.8, 1], [19.76, 9.36, 2], [7.8, 14.04, 3], [11.43, 18.71, 0], [15.08, 7.28, 1], [18.72, 11.96, 2], [22.36, 16.64, 3], [10.4, 21.32, 0], [14.04, 9.88, 1], [17.68, 14.56, 2], [21.32, 19.24, 3], [9.36, 7.8, 0], [13.0, 12.48, 1], [16.64, 17.16, 2], [20.28, 21.84, 3], [8.32, 10.4, 0], [11.96, 15.08, 1], [15.6, 19.76, 2], [19.24, 8.32, 3], [7.28, 13.0, 0], [10.92, 17.68, 1], [14.56, 22.36, 2], [18.2, 10.92, 3], [21.84, 15.6, 0], [9.87, 20.27, 1], [13.52, 8.84, 2], [17.16, 13.52, 3], [20.8, 18.2, 0], [8.84, 6.76, 1], [12.48, 11.44, 2], [16.12, 16.12, 3], [19.76, 20.8, 0], [7.8, 9.36, 1], [11.44, 14.04, 2], [15.08, 18.72, 3], [18.72, 7.28, 0], [22.36, 11.96, 1], [10.4, 16.64, 2], [14.04, 21.32, 3], [17.68, 9.88, 0], [21.32, 14.56, 1], [9.36, 19.24, 2], [13.0, 7.8, 3], [16.64, 12.48, 0], [20.28, 17.16, 1], [8.31, 21.83, 2], [11.96, 10.4, 3], [15.6, 15.08, 0], [19.24, 19.76, 1]];

export type Stop = {
  id: string; name: string;
  /** The place on the model that the name points to. */
  at: { a: number; b: number; h: number };
  /** Landmarks have a card on a stem. Buildings have their name on the roof, moved by this many design pixels. */
  card?: { title: string; line: string; width: number; left: number; stem: number };
  roof?: [x: number, y: number];
  text?: string;
  /** Venues from the event list that belong here. */
  venues?: string[];
  /** Shown as well as the events. */
  always?: { day?: 1 | 2; label: string; title: string; note: string }[];
};

export const stops: Stop[] = [
  { id: "mandap", name: "the mandap", at: { a: 15.07, b: 28.6, h: 7.27 }, card: { title: "The Mandap", line: "Main stage", width: 182, left: -91, stem: 120 },
    text: "The main stage on the ground. Flagship competitions by day, The Reception by night.", venues: ["Main Stage"],
    always: [{ day: 2, label: "Finale", title: "Nirvana Night", note: "Sunday, to be confirmed" }] },
  { id: "sangeet", name: "sangeet stage", at: { a: 37.5, b: 8.2, h: 0 }, card: { title: "Sangeet Stage", line: "Open stage at the OAT", width: 227, left: -213, stem: 50 },
    text: "The open stage at the OAT. Put your name on the list and get up.", venues: ["OAT"] },
  { id: "halwai", name: "halwai gali", at: { a: 62.4, b: 11.4, h: 2.6 }, card: { title: "Halwai Gali", line: "Food street", width: 165, left: -82, stem: 60 },
    text: "The food street. Chaat, regional plates and dessert, laid out like a wedding buffet.",
    always: [{ label: "All day", title: "Food stalls", note: "Hours to be announced" }] },
  { id: "swagat", name: "swagat dwaar", at: { a: 117, b: 39.5, h: 15.6 }, card: { title: "Swagat Dwaar", line: "Entry and dhol welcome", width: 241, left: -120, stem: 60 },
    text: "The wedding gate. Come in under the marigolds and follow the dhol.",
    always: [{ label: "All day", title: "Entry and passes", note: "Bring your photo ID" }] },
  { id: "h1", name: "Hostel H1", at: roof(0), roof: [0, -17] },
  { id: "h2", name: "Hostel H2", at: roof(2), roof: [0, -17] },
  { id: "faculty", name: "Faculty", at: roof(1), roof: [8, -28] },
  { id: "lhc", name: "Lecture halls", at: roof(3), roof: [0, -18], venues: ["Lift Lobby", "Front of LHC"] },
  { id: "library", name: "Library", at: roof(4), roof: [0, -18] },
  { id: "academic", name: "Academic block", at: roof(5), roof: [0, -18], venues: ["C01", "Old Acad Lawn"] },
  { id: "rnd", name: "R&D block", at: roof(10), roof: [0, -18], venues: ["A006", "A007", "A106", "B003", "B105", "RnD Ground Floor Lobby", "RnD Parking Area", "RnD Parking and Lobby", "Centre Stage, RnD Parking"] },
  { id: "sports", name: "Sports", at: roof(8), roof: [9, 5] },
  { id: "dining", name: "Dining", at: roof(9), roof: [0, -18], venues: ["Brewbakes Open Area"] },
];

function roof(index: number) {
  const { at: [a, b], size: [w, d, h] } = blocks[index];
  return { a: a + w / 2, b: b + d / 2, h };
}
