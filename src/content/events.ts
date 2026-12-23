// Every event on 30 and 31 January 2027, from the two-day plan.
// Leave `group` or `prize` out and the site shows "To be announced" or "No prize pool".

export type Kind = "Dance and drama" | "Music" | "Art" | "Games" | "Literature" | "Food" | "Finance";

/** `word` is the lettered title and the picture's name. `label` is the line under the arch on Events. */
export const categories: { word: string; kind: Kind; label: string }[] = [
  { word: "dance", kind: "Dance and drama", label: "Dance and drama" },
  { word: "music", kind: "Music", label: "Music and lifestyle" },
  { word: "art", kind: "Art", label: "Art and photography" },
  { word: "games", kind: "Games", label: "Games and esports" },
  { word: "literature", kind: "Literature", label: "Literature and quizzing" },
  { word: "food", kind: "Food", label: "Food, fun and more" },
  { word: "finance", kind: "Finance", label: "Finance and entrepreneurship" },
];

export const days = [
  { day: 1, button: "Day 1", name: "Saturday 30", short: "Sat 30", date: "30 January" },
  { day: 2, button: "Day 2", name: "Sunday 31", short: "Sun 31", date: "31 January" },
] as const;

export type Session = { day: 1 | 2; from: string; to: string; venue: string };

export type FestEvent = {
  slug: string;
  name: string;
  kind: Kind;
  club: string;
  /** One short line for the schedule and the competitions list. */
  line: string;
  /** The full description on the event's own page. */
  text: string;
  /** "open" is open to all. "shortlisted" means taking part is decided before the fest. */
  entry?: "open" | "shortlisted";
  group?: string;
  /** Prize pool in rupees. */
  prize?: number;
  sessions: Session[];
};

const CENTRE = "Centre Stage, RnD Parking";
const LOBBY = "RnD Ground Floor Lobby";

export const events: FestEvent[] = [
  {
    slug: "auction-e-rasoi", name: "Auction e Rasoi", kind: "Food", club: "Salt n Pepper", entry: "shortlisted", group: "Teams", prize: 7000,
    line: "Bid for your ingredients, then cook with them.",
    text: "A wedding-themed cooking competition. Each team gets 10,000 in Shaadi Shagun, our own pretend money, and bids for ingredients in a live auction. Then you have 40 to 50 minutes to cook a wedding-worthy dish with what you won and a basic starter kit.",
    sessions: [{ day: 1, from: "10:30 am", to: "2 pm", venue: "Lift Lobby" }],
  },
  {
    slug: "book-bech-do", name: "Book Bech Do", kind: "Literature", club: "PhiloSoc", entry: "open", group: "Two at a time", prize: 3000,
    line: "Sell a book you may never have read.",
    text: "Two people pitch a book or an imaginary item. One has been told all about it. The other is bluffing. Buyers split their pretend money between the two on how convincing they were. Win while bluffing and you take home a book, and the other seller gets a keychain or a diary.",
    sessions: [{ day: 1, from: "11 am", to: "1 pm", venue: "A007" }],
  },
  {
    slug: "trivialis-quizfest-1", name: "Trivialis Quizfest 1", kind: "Literature", club: "Trivialis", entry: "open", prize: 7000,
    line: "The first of four quizzes by Trivialis.",
    text: "A quiz competition by Trivialis for around 100 to 120 participants. The topic is still to be announced.",
    sessions: [{ day: 1, from: "11 am", to: "1:30 pm", venue: "C01" }],
  },
  {
    slug: "ipl-auction", name: "IPL Auction", kind: "Finance", club: "Finnexia", entry: "open", group: "Teams", prize: 7000,
    line: "Build your playing XI on a virtual budget.",
    text: "A mock IPL auction. Teams spend a virtual budget to build their ideal playing XI, with the right balance of batters, bowlers, all-rounders and wicketkeepers. Around 150 participants.",
    sessions: [{ day: 1, from: "11 am", to: "2 pm", venue: "B003" }],
  },
  {
    slug: "janab-chai", name: "Janab Chai?", kind: "Literature", club: "PhiloSoc", entry: "open", group: "Two at a time",
    line: "Two strangers, five guesses, one conversation.",
    text: "Two people who have not met guess things about each other from five either-or prompts. Then you talk, guess again, and find out whether your first impression held up.",
    sessions: [{ day: 1, from: "11 am", to: "2 pm", venue: "A106" }, { day: 2, from: "10:30 am", to: "2 pm", venue: "Old Acad Lawn" }],
  },
  {
    slug: "rap-battle", name: "Rap Battle", kind: "Music", club: "Odyssey and Audiobytes", entry: "shortlisted", group: "Solo", prize: 10000,
    line: "One mic each. No crew to hide behind.",
    text: "A solo rap battle at the Centre Stage, by Odyssey and Audiobytes.",
    sessions: [{ day: 1, from: "11 am", to: "2 pm", venue: CENTRE }],
  },
  {
    slug: "mandala-art", name: "Mandala Art", kind: "Art", club: "Meraki", entry: "shortlisted", prize: 4000,
    line: "An online round first, then finals on campus.",
    text: "A mandala art competition in two rounds. The first is an online elimination. The finals are held here at the college.",
    sessions: [{ day: 1, from: "11 am", to: "2:30 pm", venue: "B105" }],
  },
  {
    slug: "stage-play", name: "Stage Play", kind: "Dance and drama", club: "Machaan", entry: "shortlisted", group: "Teams", prize: 10000,
    line: "A full production, curtain to curtain.",
    text: "An inter-team stage play competition by Machaan. Around 10 to 12 teams and 120 performers take the stage at the OAT.",
    sessions: [{ day: 1, from: "11 am", to: "2:30 pm", venue: "OAT" }],
  },
  {
    slug: "art-exhibition", name: "Art Exhibition", kind: "Art", club: "Meraki", entry: "shortlisted", group: "Teams", prize: 8000,
    line: "About ten teams, each with a stall of their own work.",
    text: "Each shortlisted team gets its own stall to present its artwork. Judges go around and mark every stall. About 10 teams fill the whole gallery.",
    sessions: [{ day: 1, from: "11 am", to: "3 pm", venue: "Brewbakes Open Area" }],
  },
  {
    slug: "board-games", name: "Board Games", kind: "Games", club: "Draft and Dice under 65th Square", entry: "open", group: "Varies by game",
    line: "Party and strategy games. Pick one and sit down.",
    text: "Party and strategy board games. Pick what you want to play and we explain it before you start. On the tables: Taco Cat Goat Cheese Pizza, Exploding Kittens, Flip 7, Codenames, BOTC and Dixit.",
    sessions: [{ day: 1, from: "11 am", to: "3 pm", venue: LOBBY }, { day: 2, from: "10 am", to: "2:30 pm", venue: LOBBY }],
  },
  {
    slug: "kings-of-hex", name: "Kings of Hex", kind: "Games", club: "Draft and Dice under 65th Square", entry: "open", group: "Solo, tables of four",
    line: "A Settlers of Catan tournament for 40 players.",
    text: "A Settlers of Catan tournament for 40 players at 10 tables of four. It is about strategy, managing your resources, negotiation and fair play. A 10-minute rules refresher before round one means beginners can play too.",
    sessions: [{ day: 1, from: "11 am", to: "3 pm", venue: LOBBY }, { day: 2, from: "10 am", to: "2:30 pm", venue: LOBBY }],
  },
  {
    slug: "face-painting", name: "Face Painting", kind: "Art", club: "Meraki", entry: "open",
    line: "Stop by the stall. Leave with a painted face.",
    text: "A face painting stall in front of the LHC, by Meraki. This one is a paid stall.",
    sessions: [{ day: 1, from: "11 am", to: "4 pm", venue: "Front of LHC" }],
  },
  {
    slug: "card-games", name: "Card Games", kind: "Games", club: "Finnexia and Evariste", entry: "open",
    line: "Lucky 7, 3 Patti, Poker and Blackjack.",
    text: "Lucky 7, 3 Patti, Poker and Blackjack, by Finnexia and Evariste. On Saturday there are tables in the RnD parking area and in the ground floor lobby.",
    sessions: [{ day: 1, from: "11 am", to: "4 pm", venue: "RnD Parking and Lobby" }, { day: 2, from: "10:30 am", to: "2:30 pm", venue: "RnD Parking Area" }],
  },
  {
    slug: "photography-challenge", name: "Photography Challenge", kind: "Art", club: "Tasveer", entry: "open", group: "Teams of two", prize: 6000,
    line: "A mystery envelope, a partner and 60 minutes.",
    text: "Each team of two gets a mystery envelope with a different photography challenge, and 60 minutes to shoot it around campus. Look out for secret challenges, an exhibition of the photos and a People’s Choice Award.",
    sessions: [{ day: 1, from: "11:30 am", to: "1:30 pm", venue: "A006" }],
  },
  {
    slug: "battle-of-bands", name: "Battle of Bands", kind: "Music", club: "Audiobytes", entry: "shortlisted", group: "Bands", prize: 10000,
    line: "Invited bands compete on the main stage.",
    text: "Invited bands compete on the main stage. By Audiobytes.",
    sessions: [{ day: 1, from: "12 pm", to: "3 pm", venue: "Main Stage" }],
  },
  {
    slug: "canvas-painting", name: "Canvas Painting", kind: "Art", club: "Meraki", entry: "shortlisted", prize: 7000,
    line: "Big canvases, out on the open lawn.",
    text: "Big canvas painting on the open lawn, in two rounds. The first is an online elimination and the second is the finals.",
    sessions: [{ day: 1, from: "12 pm", to: "4 pm", venue: "Old Acad Lawn" }],
  },
  {
    slug: "zindagi-ki-thali", name: "Zindagi ki Thali", kind: "Literature", club: "PhiloSoc", entry: "open",
    line: "Buy your life on a plate, then give it up piece by piece.",
    text: "You get pretend money to buy parts of a life: money, love, health, friendship, freedom, peace. Then unexpected things happen and you give them up one at a time, until only one is left. Do you sell it or keep it?",
    sessions: [{ day: 1, from: "2 pm", to: "4 pm", venue: "A007" }],
  },
  {
    slug: "trivialis-quizfest-2", name: "Trivialis Quizfest 2", kind: "Literature", club: "Trivialis", entry: "open", prize: 7000,
    line: "The second of four quizzes by Trivialis.",
    text: "A quiz competition by Trivialis. The topic is still to be announced.",
    sessions: [{ day: 1, from: "2:30 pm", to: "5 pm", venue: "C01" }],
  },
  {
    slug: "street-dance", name: "Street Dance Battle", kind: "Dance and drama", club: "Odyssey and Madtoes", entry: "shortlisted", group: "Solo, 1v1", prize: 10000,
    line: "One on one. You do not choose the track.",
    text: "A 1v1 hip-hop freestyle battle with an underground feel. The organisers pick the tracks. You bring the technique, the creativity and whatever you can make up on the spot.",
    sessions: [{ day: 1, from: "3 pm", to: "5 pm", venue: CENTRE }],
  },
  {
    slug: "solo-singing", name: "Solo Singing", kind: "Music", club: "Audiobytes", entry: "shortlisted", group: "Solo", prize: 10000,
    line: "Karaoke style. A guitar, a keyboard or nothing.",
    text: "A solo, karaoke-style singing competition. You can use a guitar, a keyboard or no instrument at all.",
    sessions: [{ day: 1, from: "3 pm", to: "5 pm", venue: "OAT" }],
  },
  {
    slug: "mockstock", name: "Mockstock", kind: "Finance", club: "Finnexia", entry: "open", prize: 5000,
    line: "A pretend stock market. The pressure is real.",
    text: "A simulated stock market competition. It tests your financial literacy, market analysis, investment strategy and portfolio management, and how well you decide under pressure.",
    sessions: [{ day: 1, from: "3 pm", to: "5:30 pm", venue: "B003" }],
  },
  {
    slug: "met-gala", name: "Met Gala", kind: "Music", club: "MUSE", entry: "shortlisted", group: "Teams", prize: 10000,
    line: "Ramp walks and style showcases on the main stage.",
    text: "Ramp walks and style showcases, for our students and for other colleges. An evening of glamour, self-expression and talent, with around 10 teams and 100 participants.",
    sessions: [{ day: 1, from: "4 pm", to: "7 pm", venue: "Main Stage" }],
  },
  {
    slug: "iiitd-got-latent", name: "IIITD Got Latent", kind: "Food", club: "Odyssey and partner clubs", entry: "open", prize: 6000,
    line: "You already know the show. This is ours.",
    text: "Our own version of India’s Got Latent, at the OAT. By the Odyssey team and partner clubs.",
    sessions: [{ day: 1, from: "5 pm", to: "7 pm", venue: "OAT" }],
  },
  {
    slug: "shaadi-through-your-lens", name: "Shaadi Through Your Lens", kind: "Art", club: "Tasveer", entry: "shortlisted", prize: 6000,
    line: "Short films that tell one wedding through one person.",
    text: "A short film competition that looks past the surface of Indian weddings. Tell one wedding through one person: the bride, the waiter, the mother, or the one everyone expects to marry next. Show the celebration and the reality behind it, through monologue, dialogue, voiceover and original video.",
    sessions: [{ day: 2, from: "10 am", to: "11 am", venue: "A007" }],
  },
  {
    slug: "food-for-feud", name: "Food for Feud", kind: "Food", club: "Salt n Pepper", entry: "open", group: "Teams of 2 to 4", prize: 4000,
    line: "Family Feud, but every question is about food.",
    text: "A live, fast-paced food quiz inspired by Family Feud, hosted by Salt n Pepper. Teams score points for every right answer.",
    sessions: [{ day: 2, from: "10 am", to: "12 pm", venue: "B003" }],
  },
  {
    slug: "crew-dance-battle", name: "Crew Dance Battle", kind: "Dance and drama", club: "Madtoes", entry: "shortlisted", group: "Crews", prize: 10000,
    line: "College crews battle on the main stage.",
    text: "An intercollege dance competition. College crews bring prepared choreography to the main stage and are judged on creativity, synchronisation, stage presence and the overall performance.",
    sessions: [{ day: 2, from: "10 am", to: "1:30 pm", venue: "Main Stage" }],
  },
  {
    slug: "sketching", name: "Sketching", kind: "Art", club: "Meraki", entry: "open", prize: 5000,
    line: "Bring a steady hand and a good eraser.",
    text: "A sketching competition by Meraki.",
    sessions: [{ day: 2, from: "10 am", to: "2 pm", venue: "A006" }],
  },
  {
    slug: "monologue", name: "Monologue", kind: "Dance and drama", club: "Machaan", entry: "open", group: "Solo", prize: 5000,
    line: "One actor, one spotlight.",
    text: "A mono-act competition. You perform a solo theatrical act on stage under a single spotlight.",
    sessions: [{ day: 2, from: "10:30 am", to: "12 pm", venue: "OAT" }],
  },
  {
    slug: "trivialis-quizfest-3", name: "Trivialis Quizfest 3", kind: "Literature", club: "Trivialis", entry: "open", prize: 7000,
    line: "The third of four quizzes by Trivialis.",
    text: "A quiz competition by Trivialis. The topic is still to be announced.",
    sessions: [{ day: 2, from: "10:30 am", to: "12:30 pm", venue: "A106" }],
  },
  {
    slug: "canvas-and-mandala-exhibition", name: "Canvas and Mandala Exhibition", kind: "Art", club: "Meraki",
    line: "Saturday’s canvases and mandalas, up on show.",
    text: "An exhibition of the canvas paintings and the mandala art, by Meraki.",
    sessions: [{ day: 2, from: "10:30 am", to: "2 pm", venue: "Lift Lobby" }],
  },
  {
    slug: "letter-to-a-stranger", name: "A Letter to a Stranger", kind: "Literature", club: "PhiloSoc", entry: "open", group: "Solo",
    line: "Leave a letter. Take one home.",
    text: "An anonymous letter exchange that runs all day. Share your thoughts with someone you have never met, and read theirs.",
    sessions: [{ day: 2, from: "10:30 am", to: "2:30 pm", venue: "Brewbakes Open Area" }],
  },
  {
    slug: "street-play", name: "Street Play", kind: "Dance and drama", club: "Machaan", entry: "shortlisted", group: "Teams", prize: 10000,
    line: "No stage, no mics, just your voice and a circle of people.",
    text: "A street play competition by Machaan. Teams perform plays about social, cultural and contemporary issues.",
    sessions: [{ day: 2, from: "10:30 am", to: "3 pm", venue: CENTRE }],
  },
  {
    slug: "bid-buzz", name: "Bid Buzz", kind: "Finance", club: "Finnexia", entry: "open", prize: 5000,
    line: "A story plays out. Every twist moves the prices.",
    text: "A short, film-like story with a cast of characters. Their prices go up and down with the plot, and players keep buying them as it unfolds.",
    sessions: [{ day: 2, from: "11 am", to: "1 pm", venue: "B105" }],
  },
  {
    slug: "pirates-of-the-stock-market", name: "Pirates of the Stock Market", kind: "Finance", club: "Finnexia", entry: "open", prize: 7000,
    line: "Trade on tips you have to go and find.",
    text: "A simulated trading competition with a treasure hunt inside it. Market tips are hidden, and you have to uncover them to trade well.",
    sessions: [{ day: 2, from: "11:30 am", to: "3 pm", venue: "A007" }],
  },
  {
    slug: "open-mic", name: "Open Mic", kind: "Music", club: "Odyssey", entry: "open", prize: 5000,
    line: "Poetry, singing, comedy, drama or acting.",
    text: "An open mic competition at the OAT. Poetry, singing, comedy, drama, acting: bring what you have.",
    sessions: [{ day: 2, from: "12 pm", to: "3 pm", venue: "OAT" }],
  },
  {
    slug: "who-stole-the-mangalsutra", name: "Who Stole the Mangalsutra?", kind: "Games", club: "WiT", entry: "open", group: "Teams of three", prize: 6000,
    line: "A wedding-night detective game for teams of three.",
    text: "A wedding-night detective game. Teams of three go through a key log, chats, CCTV clips and a photo to work out who stole the family mangalsutra, before the pheras begin.",
    sessions: [{ day: 2, from: "12:30 pm", to: "3 pm", venue: "B003" }],
  },
  {
    slug: "trivialis-quizfest-4", name: "Trivialis Quizfest 4", kind: "Literature", club: "Trivialis", entry: "open", prize: 7000,
    line: "The last of four quizzes by Trivialis.",
    text: "A quiz competition by Trivialis. The topic is still to be announced.",
    sessions: [{ day: 2, from: "1 pm", to: "3 pm", venue: "A106" }],
  },
  {
    slug: "machaan-performs", name: "Machaan Performs", kind: "Dance and drama", club: "Machaan",
    line: "The drama club’s own play, on the main stage.",
    text: "A stage play produced and performed by Machaan, our own drama club.",
    sessions: [{ day: 2, from: "2 pm", to: "3 pm", venue: "Main Stage" }],
  },
];

/** The one shown large at the top of Competitions. */
export const flagship = events.find((event) => event.slug === "crew-dance-battle") as FestEvent;

export const picture = (event: FestEvent) => `/img/${categories.find((item) => item.kind === event.kind)?.word}.webp`;

export const rupees = (amount: number) => `INR ${amount.toLocaleString("en-IN")}`;

const ENTRY = { open: "Open to all.", shortlisted: "Participants are shortlisted before the fest." };
export const about = (event: FestEvent) => (event.entry ? `${event.text} ${ENTRY[event.entry]}` : event.text);

const minutes = (time: string) => {
  const [, hour, half, part] = /^(\d+)(?::(\d+))? (am|pm)$/.exec(time) ?? [];
  return (Number(hour) % 12) * 60 + Number(half ?? 0) + (part === "pm" ? 720 : 0);
};

/** Everything on one day, in the order it starts. */
export const running = (day: 1 | 2) =>
  events
    .flatMap((event) => event.sessions.filter((session) => session.day === day).map((session) => ({ event, session })))
    .sort((a, b) => minutes(a.session.from) - minutes(b.session.from) || minutes(a.session.to) - minutes(b.session.to));
