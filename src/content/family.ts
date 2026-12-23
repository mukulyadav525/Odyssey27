// Organising Team, Campus Ambassador, Sponsors, Sponsor Odyssey, Media & Press and Shagun.
import type { StampSize } from "@/components/LogoStamp";

/** To add a photo, put the file in public/img/team and set `photo: "/img/team/name.webp"`. */
/** `at` is where the team's first picture sits on the page. */
export const team: { team: string; id: string; at: [number, number]; big?: boolean; people: { name: string; role?: string; photo?: string }[] }[] = [
  { team: "Convenors", id: "convenors", at: [254, 760], big: true, people: [{ name: "Prerak Tanwar", role: "Convenor" }, { name: "Yuvraj Singh", role: "Convenor" }] },
  { team: "Treasurer", id: "treasurer", at: [1222, 760], big: true, people: [{ name: "Garv Jain", role: "Treasurer" }] },
  { team: "Events", id: "events", at: [240, 1680], people: [{ name: "Daksha Hirani" }, { name: "Gaurav Jindal" }, { name: "Gaurav Goyal" }] },
  { team: "Operations", id: "operations", at: [1132, 1680], people: [{ name: "Dhruv Tanwar" }, { name: "Shaffil Saini" }] },
  { team: "Logistics", id: "logistics", at: [240, 2240], people: [{ name: "Mukul Yadav" }, { name: "Navrun Singh" }] },
  { team: "Ambience", id: "ambience", at: [848, 2240], people: [{ name: "Ashnoor Wadhera" }, { name: "Krishna Agarwal" }, { name: "Ashita Singh" }] },
  { team: "Security", id: "security", at: [220, 2800], people: [{ name: "Rudransh Choudhary" }, { name: "Piyush Bhambri" }] },
  { team: "Public Relations", id: "public-relations", at: [828, 2800], people: [{ name: "Vishakha Yadav" }] },
  { team: "Design", id: "design", at: [1152, 2800], people: [{ name: "Sumeet Redhu" }, { name: "Ashutosh M Singh" }] },
  { team: "Web Development", id: "web-development", at: [78, 3360], people: [{ name: "Paramveer Singh" }, { name: "Vasu Mehta" }] },
  { team: "Coverage", id: "coverage", at: [686, 3360], people: [{ name: "Nirmit Jain" }, { name: "Gauranshi Garg" }] },
  { team: "Sponsorship", id: "sponsorship", at: [1294, 3360], people: [{ name: "Parth Kumar" }, { name: "Ayush Kumar" }] },
];

export const ambassadorDoes = ["Spread the word, online and off", "Get teams to sign up for competitions", "Bring a crowd on both days", "Send us ideas we haven’t thought of"];
export const ambassadorGets = ["Points for every sign-up", "A certificate from Odyssey, IIIT-Delhi", "Merch and passes for the top names", "A seat closer to the stage"];

/** Add `{ name, logo }` entries to `logos` to replace the empty stamps. */
export const sponsorTiers: { tier: StampSize; titleAt: [number, number]; size: number; x: number; y: number; step: number; frames: number; logos: { name: string; logo: string }[] }[] = [
  { tier: "title", titleAt: [853.2, 540], size: 120, x: 464, y: 690, step: 0, frames: 1, logos: [] },
  { tier: "platinum", titleAt: [758.2, 1090], size: 110, x: 556, y: 1230, step: 414, frames: 2, logos: [] },
  { tier: "gold", titleAt: [853.3, 1630], size: 110, x: 406, y: 1770, step: 280, frames: 4, logos: [] },
  { tier: "associate", titleAt: [754.8, 2040], size: 100, x: 328, y: 2170, step: 212, frames: 6, logos: [] },
];

export const reach = [
  { value: "50,000+", label: "guests expected" },
  { value: "5M+", label: "online reach" },
  { value: "600+", label: "colleges reached" },
  { value: "17 to 30", label: "years old, mostly" },
];
export const roles: { name: string; role: string; text: string; height: number; bg: string; line?: string; ink: string; accent: string }[] = [
  { name: "Title", role: "Presents the fest", text: "“Odyssey’27 presented by you.” Your name on the entry gate, the passes and both Nirvana Night standees.", height: 760, bg: "#f0a93b", ink: "#5d1004", accent: "#a6133a" },
  { name: "Platinum", role: "Co-sponsor", text: "Your films on the main stage, a prime stall and your own photo booth.", height: 650, bg: "#fbe8cf", ink: "#5d1004", accent: "#a6133a" },
  { name: "Gold", role: "Powered by", text: "A stall, large campus banners and a spot in the aftermovie.", height: 560, bg: "#a6133a", ink: "#fff3dc", accent: "#f0a93b" },
  { name: "Event title", role: "Owns one flagship", text: "One big event carries your name, with dedicated stage time.", height: 480, bg: "#5d1004", line: "#f0a93b", ink: "#fbe8cf", accent: "#f0a93b" },
  { name: "Associate", role: "Backs an event", text: "Your logo with an event, plus screens and campus announcements.", height: 410, bg: "#302849", line: "#f0a93b", ink: "#fbe8cf", accent: "#f0a93b" },
];
export const ownIdeas = [
  { title: "A stall in Halwai Gali", text: "Games, giveaways and samples in the food street, both days." },
  { title: "A photo booth", text: "The queue everyone posts from, dressed as your brand." },
  { title: "A workshop", text: "Teach something. Students remember it longer than a banner." },
];

export const pressParagraph = "Odyssey is IIIT-Delhi’s annual cultural festival. In 2027 it returns as Band Baaja Odyssey, a two-day fest styled as a grand Indian wedding, with over 50 events and a Nirvana Night finale. Odyssey 2024 drew more than 40,000 people.";
export const pressColours = ["#5D1004", "#A6133A", "#F0A93B", "#FBE8CF", "#302849", "#2A1650"];

export const shagunAmounts = [101, 501, 1101, 2101];
export const giveElse = [
  { name: "blood", text: "Give an hour and a unit at the blood donation camp on campus." },
  { name: "plants", text: "Join the plantation drive and leave a tree behind." },
  { name: "clothes", text: "Bring clean clothes and books for the collection drive with Goonj." },
];
