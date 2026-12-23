// Contact, FAQs, Feedback, Lost & Found, Emergency Contacts, Code of Conduct, Terms, Privacy and Refunds.

export const contact = {
  phone: "+91-11-26907400-7404 (5 lines)",
  phoneLink: "+911126907400",
  address: ["Okhla Industrial Estate, Phase III", "(near Govind Puri Metro Station)", "New Delhi 110020"],
  hours: "Mon to Fri, 9:00 AM to 5:00 PM",
  // Only the Instagram address is known. Add the others here and they become links.
  social: [
    { name: "Instagram", href: "https://instagram.com/iiitdodyssey" },
    { name: "LinkedIn", href: "" }, { name: "YouTube", href: "" }, { name: "Facebook", href: "" }, { name: "X", href: "" },
  ],
  topics: ["Events", "Passes", "Accommodation", "Sponsorship", "Other"],
  institute: [
    { title: "General information", lines: [["", "admin-saoffice@iiitd.ac.in"]] },
    { title: "Academic matters", lines: [["UG", "admin-btech@iiitd.ac.in"], ["PG", "admin-mtech@iiitd.ac.in"], ["PhD", "admin-phd@iiitd.ac.in"]] },
    { title: "Security", lines: [["Phone", "+91 11 26907592"], ["Extension", "592"]] },
  ],
};

export type Faq = { q: string; a: string; group: string; draft?: boolean };
const pending = "The team is still settling this one. The answer goes up here before passes open.";
export const faqGroups = ["The basics", "Passes", "Events", "Getting here", "Staying over", "On the day"];
export const faqs: Faq[] = [
  { group: "The basics", q: "When is it, and where?", a: "30 and 31 January 2027, at IIIT-Delhi in Okhla Phase III, New Delhi. The gate is a short trip from Govind Puri Metro Station." },
  { group: "The basics", q: "I’m not a student. Can I come?", a: pending, draft: true },
  { group: "The basics", q: "Is there a dress code?", a: "None that anyone will enforce. It is a wedding, though, so nobody will stop you from overdressing." },
  { group: "Passes", q: "Do I need a pass for daytime events?", a: pending, draft: true },
  { group: "Passes", q: "Can I bring a plus one?", a: pending, draft: true },
  { group: "Events", q: "How do I register a team?", a: "Open the event’s page and press Register. One form covers the whole group, and the group lead fills it in." },
  { group: "Getting here", q: "What is the closest metro station?", a: "Govind Puri. Come out, then walk or take an auto to the main gate. The Travel Guide has every other way in." },
  { group: "Getting here", q: "Is there parking?", a: pending, draft: true },
  { group: "Staying over", q: "Where do outstation guests sleep?", a: "You can ask for a place to stay on the Accommodation page. Rooms and prices are still to be announced." },
  { group: "On the day", q: "What happens if I lose my phone, or my friends?", a: "Go to the help desk or stop any volunteer. Found items are tagged and listed on the Lost & Found page." },
];

export const ratings = ["Poor", "Fair", "Good", "Great", "Unforgettable"];

export const lostKinds = ["Everything", "Phones and chargers", "Bags", "Clothes", "IDs and cards"];
export const lostItems = [
  { no: "014", name: "Black backpack", text: "Bride sticker on the front", where: "Found near the OAT", kind: "Bags" },
  { no: "015", name: "One silver jhumka", text: "Left ear, we think", where: "Found in Halwai Gali", kind: "Clothes" },
  { no: "016", name: "Cracked phone", text: "Lock screen is a dog", where: "Found at the Mandap", kind: "Phones and chargers" },
  { no: "017", name: "Red dupatta", text: "Smells of rosewater", where: "Found on the stairs", kind: "Clothes" },
  { no: "018", name: "College ID", text: "Name hidden, show proof", where: "Found at the gate", kind: "IDs and cards" },
  { no: "019", name: "White charger", text: "Very long cable", where: "Found in the library", kind: "Phones and chargers" },
];

// Checked in December 2026: 112 and 181 (ncw.gov.in), 14416 (Press Information Bureau), campus numbers from iiitd.ac.in.
export const helplines = [
  { name: "Women’s helpline", number: "181" },
  { name: "Mental health, Tele-MANAS", number: "14416" },
  { name: "IIIT-Delhi switchboard", number: "011 2690 7400" },
];
export const whileYouWait = [
  { title: "Say where you are", text: "Name the nearest stop on the campus map: the gate, the Mandap, Halwai Gali." },
  { title: "Stay with them", text: "Keep people back and wave down a volunteer." },
  { title: "Do not post it", text: "Call first. Share nothing that shows who it is." },
];

export const houseRules = [
  { rule: "No means no.", text: "On the dance floor, in the queue, online. Every time." },
  { rule: "Dance with people, not at them.", text: "Give space. If someone steps away, let them go." },
  { rule: "Everyone is family.", text: "No comments on caste, faith, gender, body, language or where someone is from." },
  { rule: "Leave the hard stuff outside.", text: "No drugs, no smoking, no alcohol, no weapons. Bags may be checked at the gate." },
  { rule: "Ask before you film.", text: "Performers and guests both. Delete it if they say so." },
  { rule: "Look after the venue.", text: "It’s a campus on Monday. Bins are your friend." },
  { rule: "Listen to the volunteers.", text: "They’re students too, and they haven’t sat down since morning." },
];

export const terms = [
  { title: "Passes", text: "who can buy, transfers and entry times." },
  { title: "Refunds", text: "when money is returned and how long it takes." },
  { title: "Entry and safety", text: "ID checks, bags and items not allowed." },
  { title: "Your details", text: "what the forms collect and who can see it." },
];

export const privacyRows = [
  ["Your name, college and phone", "To issue your pass and find you if plans change", "Until the fest accounts close, date to be set"],
  ["Your email", "For tickets, and news if you said yes", "Until you unsubscribe"],
  ["Payment status", "To know your pass is paid. We never see your card", "As long as the law asks"],
  ["Photos you upload", "For the guestbook, only if you add them", "Until you ask us to remove them"],
  ["Entry scans", "To count the crowd and keep people safe", "Until 30 days after the fest, proposed"],
];
export const privacyPromises = [
  { title: "We don’t sell your details", text: "Sponsors see totals, never names, unless you tick a box that says otherwise." },
  { title: "You’ll be on camera", text: "We film the fest for the aftermovie. Tell a volunteer if you want to stay out of shot." },
  { title: "Your call, always", text: "Ask to see, fix or delete what we hold. Write to odyssey@iiitd.ac.in." },
];

export const refunds = [
  { title: "I changed my mind", text: "Tell us before the cut-off date and we’ll sort it.", rule: "Cut-off and amount to be decided" },
  { title: "The event was cancelled", text: "If we cancel, you get your money back or a swap. Your pick.", rule: "Proposed: full refund" },
  { title: "It moved to another time", text: "Your seat moves with it. If you can’t make it, ask for a refund.", rule: "Proposed: ask within 24 hours" },
  { title: "I got turned away at the gate", text: "Bring a photo ID that matches your pass. No match, no entry.", rule: "Proposed: no refund" },
];
export const refundSteps = ["Open My Passes and pick the pass.", "Press “Ask for a refund” and say why.", "We reply by email. Money goes back the way it came."];
