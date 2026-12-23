// Contact, FAQs, Feedback, Lost & Found, Emergency Contacts, Code of Conduct, Terms, Privacy and Refunds.

export const contact = {
  phone: "+91-11-26907400-7404 (5 lines)",
  phoneLink: "+911126907400",
  address: "Okhla Industrial Estate, Phase III (near Govind Puri Metro Station), New Delhi 110020",
  hours: "Mon to Fri, 9:00 AM to 5:00 PM",
  // Only the Instagram address is known. Add the others here and they become links.
  social: [
    { name: "Instagram", href: "https://instagram.com/iiitdodyssey" },
    { name: "LinkedIn", href: "" }, { name: "YouTube", href: "" }, { name: "Facebook", href: "" }, { name: "X", href: "" },
  ],
  topics: ["Events", "Passes", "Accommodation", "Sponsorship", "Other"],
  institute: [
    { title: "General information", y: 1590, h: 106, lines: [{ text: "admin-saoffice@iiitd.ac.in", href: "mailto:admin-saoffice@iiitd.ac.in" }] },
    { title: "Academic", y: 1712, h: 200, lines: [
      { text: "UG: admin-btech@iiitd.ac.in", href: "mailto:admin-btech@iiitd.ac.in" },
      { text: "PG: admin-mtech@iiitd.ac.in", href: "mailto:admin-mtech@iiitd.ac.in" },
      { text: "PhD: admin-phd@iiitd.ac.in", href: "mailto:admin-phd@iiitd.ac.in" },
    ] },
    { title: "Security", y: 1928, h: 106, lines: [{ text: "+91 11 26907592 or extension 592", href: "tel:+911126907592" }] },
  ],
};

export const byRoad = [
  { y: 162, text: "From Nehru Place on the Outer Ring Road, go about half a kilometre and turn right from under the first flyover. It is one-way." },
  { y: 281, text: "After about 300 m, turn left from under Govind Puri Metro Station. There is an IIIT-D sign at this turn." },
  { y: 400, text: "After another 300 m the road forks. Take the left road." },
  { y: 486, text: "Follow the signs for IIIT-D. The main gate is about 500 m ahead." },
];
export const trains = [
  { title: "the airport", text: "Delhi (IGI) Airport has two terminals you may use: T3 for international and T1 for domestic arrivals. Pre-paid taxi counters inside offer fixed-rate AC cabs. Uber and Ola also run airport pickups, and some hotels arrange transfers, so check with yours." },
  { title: "the station", text: "Long-distance trains arrive at New Delhi, Old Delhi and Nizamuddin. Okhla is the nearest station to campus, but not every train stops there. From any of them, an Ola, Uber or auto-rickshaw will bring you straight to IIIT-Delhi." },
];

// The questions are the design's. The answers marked pending wait for pass and entry rules from the team.
const pending = "To be announced by the organising team.";
const outstation = "You can ask for a place to stay on the Accommodation page. Rooms and prices are still to be announced.";
const register = "Open the event’s page and press Register. One form covers the whole team.";

export const contactFaqs = [
  { q: "When and where is Odyssey?", a: "30 and 31 January 2027, on the IIIT-Delhi campus in Okhla Phase III." },
  { q: "Do I need a pass to enter?", a: pending },
  { q: "Can students from other colleges take part?", a: pending },
  { q: "Is there somewhere to stay on campus?", a: outstation },
  { q: "How do I register for an event?", a: "Open the event’s page and press Register." },
];

/** "The basics" shows every question, as in the design. */
export const faqGroups = ["The basics", "Passes", "Events", "Getting here", "Staying over", "On the day"];
export const faqs: { q: string; a: string; groups: string[] }[] = [
  { groups: ["Getting here"], q: "When is it, and where?", a: "30 and 31 January 2027, at IIIT-Delhi in Okhla Phase III, New Delhi. The gate is a short trip from Govind Puri Metro Station." },
  { groups: ["Passes"], q: "I’m not a student. Can I come?", a: pending },
  { groups: ["Passes", "Events"], q: "Do I need a pass for daytime events?", a: pending },
  { groups: ["Passes"], q: "Can I bring a plus one?", a: pending },
  { groups: ["Events"], q: "How do I register a team?", a: register },
  { groups: ["Staying over"], q: "Where do outstation guests sleep?", a: outstation },
  { groups: ["On the day"], q: "What happens if I lose my phone, or my friends?", a: "Go to the help desk or stop any volunteer. Found items are listed on the Lost & Found page." },
  { groups: ["On the day"], q: "Is there a dress code?", a: pending },
];

export const ratings = ["Poor", "Fair", "Good", "Great", "Unforgettable"];

export const lostKinds = ["Everything", "Phones and chargers", "Bags", "Clothes", "IDs and cards"];
export const lostItems = [
  { no: "014", name: "Black backpack", text: "Bride sticker on the front", where: "Found near the OAT", kind: "Bags", color: "#fbe8cf" },
  { no: "015", name: "One silver jhumka", text: "Left ear, we think", where: "Found in Halwai Gali", kind: "Clothes", color: "#f0a93b" },
  { no: "016", name: "Cracked phone", text: "Lock screen is a dog", where: "Found at the Mandap", kind: "Phones and chargers", color: "#fbe8cf" },
  { no: "017", name: "Red dupatta", text: "Smells of rosewater", where: "Found on the stairs", kind: "Clothes", color: "#f0b0a4" },
  { no: "018", name: "College ID", text: "Name hidden, show proof", where: "Found at the gate", kind: "IDs and cards", color: "#fbe8cf" },
  { no: "019", name: "White charger", text: "Very long cable", where: "Found in the library", kind: "Phones and chargers", color: "#f0a93b" },
];

// Checked in December 2026: 112 and 181 (ncw.gov.in), 14416 (Press Information Bureau), campus numbers from iiitd.ac.in.
export const helplines = [
  { name: "Women’s helpline", number: "181", tel: "181", size: 96, bg: "#f0a93b", ink: "#5d1004", accent: "#a6133a" },
  { name: "Mental health, Tele-MANAS", number: "14416", tel: "14416", size: 96, bg: "#302849", ink: "#fff3dc", accent: "#f0a93b" },
  { name: "IIIT-Delhi switchboard", number: "011 2690 7400", tel: "+911126907400", size: 56, bg: "#5d1004", ink: "#fff3dc", accent: "#f0a93b" },
];
export const whileYouWait = [
  { title: "Say where you are", text: "Name the nearest stop on the campus map: the gate, the Mandap, Halwai Gali." },
  { title: "Stay with them", text: "Keep people back and wave down a volunteer." },
  { title: "Do not post it", text: "Call first. Share nothing that shows who it is." },
];

export const houseRules = [
  { rule: "No means no.", text: "On the dance floor, in the queue, online. Every time.", bg: "#f0a93b", y: 50, dark: false },
  { rule: "Dance with people, not at them.", text: "Give space. If someone steps away, let them go.", bg: "#fbe8cf", y: 54, dark: false },
  { rule: "Everyone is family.", text: "No comments on caste, faith, gender, body, language or where someone is from.", bg: "#a6133a", y: 50, dark: true },
  { rule: "Leave the hard stuff outside.", text: "No drugs, no smoking, no alcohol, no weapons. Bags may be checked at the gate.", bg: "#302849", y: 54, dark: true },
  { rule: "Ask before you film.", text: "Performers and guests both. Delete it if they say so.", bg: "#f0a93b", y: 50, dark: false },
  { rule: "Look after the venue.", text: "It’s a campus on Monday. Bins are your friend.", bg: "#fbe8cf", y: 50, dark: false },
  { rule: "Listen to the volunteers.", text: "They’re students too, and they haven’t sat down since morning.", bg: "#5d1004", y: 50, dark: true },
];

export const terms = [
  { title: "Passes", text: "To be written by the organising team: who can buy, transfers and entry times." },
  { title: "Refunds", text: "To be written by the organising team: when money is returned and how long it takes." },
  { title: "Entry and safety", text: "To be written by the organising team: ID checks, bags and items not allowed." },
  { title: "Your details", text: "To be written by the organising team: what the forms collect and who can see it." },
];

export const privacyRows = [
  ["Your name, college and phone", "To issue your pass and find you if plans change", "Until the fest accounts close, date to be set"],
  ["Your email", "For tickets, and news if you said yes", "Until you unsubscribe"],
  ["Payment status", "To know your pass is paid. We never see your card", "As long as the law asks"],
  ["Photos you upload", "For the guestbook, only if you add them", "Until you ask us to remove them"],
  ["Entry scans", "To count the crowd and keep people safe", "Until 30 days after the fest, proposed"],
];
export const privacyPromises = [
  { title: "We don’t sell your details", text: "Sponsors see totals, never names, unless you tick a box that says otherwise.", bg: "#f0a93b", ink: "#5d1004" },
  { title: "You’ll be on camera", text: "We film the fest for the aftermovie. Tell a volunteer if you want to stay out of shot.", bg: "#fbe8cf", ink: "#5d1004" },
  { title: "Your call, always", text: "Ask to see, fix or delete what we hold. Write to odyssey@iiitd.ac.in.", bg: "#5d1004", ink: "#fff3dc" },
];

export const refunds = [
  { title: "I changed my mind", text: "Tell us before the cut-off date and we’ll sort it.", rule: "Cut-off and amount to be decided", tagWidth: 442, bg: "#fbe8cf" },
  { title: "The event was cancelled", text: "If we cancel, you get your money back or a swap. Your pick.", rule: "Proposed: full refund", tagWidth: 282, bg: "#f0a93b" },
  { title: "It moved to another time", text: "Your seat moves with it. If you can’t make it, ask for a refund.", rule: "Proposed: ask within 24 hours", tagWidth: 387, bg: "#f0a93b" },
  { title: "I got turned away at the gate", text: "Bring a photo ID that matches your pass. No match, no entry.", rule: "Proposed: no refund", tagWidth: 275, bg: "#5d1004" },
];
export const refundSteps = ["Open My Passes and pick the pass.", "Press “Ask for a refund” and say why.", "We reply by email. Money goes back the way it came."];
