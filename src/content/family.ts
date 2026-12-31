// Organising Team, Campus Ambassador, Sponsors, Sponsor Odyssey, Media & Press and Shagun.

/** To add a photo, put the file in public/img/team and set `photo: "/img/team/name.webp"`. */
export const team: { team: string; people: { name: string; role?: string; photo?: string }[] }[] = [
  { team: "Convenors", people: [{ name: "Prerak Tanwar", role: "Convenor", photo: "/img/team/prerak-tanwar.webp" }, { name: "Yuvraj Singh", role: "Convenor", photo: "/img/team/yuvraj-singh.webp" }] },
  { team: "Treasurer", people: [{ name: "Garv Jain", role: "Treasurer", photo: "/img/team/garv-jain.webp" }] },
  { team: "Logistics", people: [{ name: "Mukul Yadav", photo: "/img/team/mukul-yadav.webp" }, { name: "Navrun Singh", photo: "/img/team/navrun-singh.webp" }] },
  { team: "Web Development", people: [{ name: "Paramveer Oberoi", photo: "/img/team/paramveer-oberoi.webp" }] },
  { team: "Events", people: [{ name: "Daksha Hirani", photo: "/img/team/daksha-hirani.webp" }, { name: "Gaurav Jindal", photo: "/img/team/gaurav-jindal.webp" }, { name: "Gaurav Goyal", photo: "/img/team/gaurav-goyal.webp" }] },
  { team: "Operations", people: [{ name: "Dhruv Tanwar", photo: "/img/team/dhruv-tanwar.webp" }, { name: "Shaffil Saini", photo: "/img/team/shaffil-saini.webp" }] },
  { team: "Ambience", people: [{ name: "Ashnoor Wadhera", photo: "/img/team/ashnoor-wadhera.webp" }, { name: "Krishna Agarwal" }, { name: "Ashita Singh", photo: "/img/team/ashita-singh.webp" }] },
  { team: "Security", people: [{ name: "Rudransh Choudhary", photo: "/img/team/rudransh-choudhary.webp" }, { name: "Piyush Bhambri", photo: "/img/team/piyush-bhambri.webp" }] },
  { team: "Public Relations", people: [{ name: "Vishakha Yadav", photo: "/img/team/vishakha-yadav.webp" }, { name: "Hemant Meena", photo: "/img/team/hemant-meena.webp" }] },
  { team: "Design", people: [{ name: "Sumeet Redhu", photo: "/img/team/sumeet-redhu.webp" }, { name: "Ashutosh M Singh", photo: "/img/team/ashutosh-m-singh.webp" }] },
  { team: "Coverage", people: [{ name: "Nirmit Jain", photo: "/img/team/nirmit-jain.webp" }, { name: "Gauranshi Garg", photo: "/img/team/gauranshi-garg.webp" }] },
  { team: "Sponsorship", people: [{ name: "Parth Kumar", photo: "/img/team/parth-kumar.webp" }, { name: "Ayush Kumar", photo: "/img/team/ayush-kumar.webp" }] },
];

export const ambassadorDoes = ["Spread the word, online and off", "Get teams to sign up for competitions", "Bring a crowd on both days", "Send us ideas we haven’t thought of"];
export const ambassadorGets = ["Points for every sign-up", "A certificate from Odyssey, IIIT-Delhi", "Merch and passes for the top names", "A seat closer to the stage"];

/** Add `{ name, logo }` entries to replace the empty frames. */
export const sponsorTiers: { tier: string; frames: number; logos: { name: string; logo: string }[] }[] = [
  { tier: "title", frames: 1, logos: [] },
  { tier: "platinum", frames: 2, logos: [] },
  { tier: "gold", frames: 4, logos: [] },
  { tier: "associate", frames: 6, logos: [] },
];

export const reach = [
  { value: "50,000+", label: "guests expected" },
  { value: "5M+", label: "online reach" },
  { value: "600+", label: "colleges reached" },
  { value: "17 to 30", label: "years old, mostly" },
];
export const roles = [
  { name: "Title", role: "Presents the fest", text: "“Odyssey’27 presented by you.” Your name on the entry gate, the passes and both Nirvana Night standees." },
  { name: "Platinum", role: "Co-sponsor", text: "Your films on the main stage, a prime stall and your own photo booth." },
  { name: "Gold", role: "Powered by", text: "A stall, large campus banners and a spot in the aftermovie." },
  { name: "Event title", role: "Owns one flagship", text: "One big event carries your name, with dedicated stage time." },
  { name: "Associate", role: "Backs an event", text: "Your logo with an event, plus screens and campus announcements." },
];
export const ownIdeas = [
  { title: "A stall in Halwai Gali", text: "Games, giveaways and samples in the food street, both days." },
  { title: "A photo booth", text: "The queue everyone posts from, dressed as your brand." },
  { title: "A workshop", text: "Teach something. Students remember it longer than a banner." },
];

export const pressParagraph = "Odyssey is IIIT-Delhi’s annual cultural festival. In 2027 it returns as Band Baaja Odyssey, a two-day fest styled as a grand Indian wedding, with over 50 events and a Nirvana Night finale. Odyssey 2024 drew more than 40,000 people.";
export const pressColours = [["Maroon", "#5D1004"], ["Rani", "#A6133A"], ["Marigold", "#F0A93B"], ["Cream", "#FBE8CF"], ["Indigo", "#302849"], ["Night", "#2A1650"]];

export const shagunAmounts = [101, 501, 1101, 2101];
export const giveElse = [
  { name: "blood", text: "Give an hour and a unit at the blood donation camp on campus.", tone: "rani" },
  { name: "plants", text: "Join the plantation drive and leave a tree behind.", tone: "indigo" },
  { name: "clothes", text: "Bring clean clothes and books for the collection drive with Goonj.", tone: "maroon" },
];
