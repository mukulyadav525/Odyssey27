# Band Baaja Odyssey

The website for Odyssey'27, IIIT-Delhi's cultural festival. Next.js, TypeScript and plain CSS. Built for laptops first; it also works on phones.

## Design and decisions

Read these before changing how anything looks, so the site stays consistent:

- [Design guide](docs/DESIGN.md): theme, colours, type, layout, components, wording
- [Motion guide](docs/MOTION.md): how things move and where the code is
- [Decisions](docs/DECISIONS.md): what was chosen, what was dropped and why
- [Figma file](https://www.figma.com/design/y7AcjDS8aoiACJLEYD4tqF/?node-id=2430-30692)
- [Figma exports](docs/figma/README.md): pictures of every page design, the lettering and the artwork

`AGENTS.md` and `CLAUDE.md` give AI coding tools the same rules.

## Run it

```
bun install
bun run dev
```

Then open http://localhost:3000. `bun run build` makes the production version and `bun run typecheck` checks the types.

## Test it before you push

```
npm test
```

It needs Node 22.18 or newer and installs nothing extra. It makes a fresh build, checks the types, then checks that:

- every link inside the site leads to a page and section that exist
- every picture exists, is added to git and has the same capital letters
- the menu lists every page, and only real pages
- no two events share an address, and every event time makes sense
- the lists of moving pieces in `Entrances.tsx` and `motion.css` match

A failure names the page or file to fix. The checks are in `tests/site.test.mjs`. They don't open a browser, so look at layout, phones, forms and movement yourself.

## Change the words

All the wording lives in `src/content`, one file per section:

| File | Pages |
| --- | --- |
| `site.ts` | Dates, email, menu, footer and the pop-up card |
| `fest.ts` | Home, About, Past Editions, Aftermovies, Gallery, Announcements |
| `events.ts` | Every event with its day, time, venue, club and prize pool: Schedule, Events, Competitions, Map |
| `functions.ts` | Event categories, Workshops, Artists, Guests |
| `getting-here.ts` | Passes, My Passes, Registrations, Accommodation, Travel, Map |
| `play.ts` | Guestbook, Leaderboard, Merchandise, Live Updates |
| `family.ts` | Team, Ambassador, Sponsors, Press, Shagun |
| `help.ts` | Contact, FAQs, Feedback, Lost & Found, Emergency and the policies |

## Movement

- `src/components/home/Opening.tsx` is the clouds that part onto Home. They play once per visit, only when it starts on Home. The timings are at the top of the file.
- `src/components/home/hero-scene.ts` is the 3D opening of Home, where sunset turns to golden light. `campus-scene.ts` is the 3D map.
- `src/app/motion.css` holds the entrances, hover effects and scroll effects. `Entrances.tsx` decides when they start; its list of pieces must match the one in `motion.css`.
- `Motion.tsx` has the arch that opens between pages, the cards that lean towards the pointer and the confetti.
- A visitor whose computer asks for reduced motion sees a still site.

## Change the pictures

Pictures are in `public/img`. Keep the file name to replace one everywhere. Team photos and sponsor logos are added in `family.ts`.

## The titles

Titles are drawn from outlines of the team's lettering (`src/lib/glyphs.ts`), so no font file is needed. The letters j, x and z and the numbers were never drawn. A title that uses one is set in DM Sans.

## Deploy the site

Deploy a Next.js runtime with `bun run build` and `bun run start`.

## Contact email

Set `W3FORM_KEY` before building the site. Use the Web3Forms access key for the marketing inbox. The Contact page passes this public key to the browser, which submits the form directly to Web3Forms. The visitor's email is used as Reply-To. Submissions go to the inbox without a Turso write. After deploying, enable hCaptcha in the form settings in Web3Forms so the provider requires a valid challenge. The Contact page uses the Web3Forms free-plan site key. See [hCaptcha setup](https://docs.web3forms.com/getting-started/customizations/spam-protection/hcaptcha) and [Web3Forms setup](https://docs.web3forms.com/getting-started/installation).

## Newsletter

See [Newsletter setup](docs/NEWSLETTER-SETUP.md).

## Visitor submissions

After you create the submissions tables, run [the feedback ratings migration](deploy/turso/002-feedback-ratings.sql) in the Turso SQL editor. Run [the press requests migration](deploy/turso/003-press-requests.sql) before opening press applications. Use the same database as the schedule.

Open **Submissions** in `/mvp` to review accommodation requests, ambassador applications, press requests, lost reports and feedback. Use the visitor’s email address to reply to requests and reports. New feedback is anonymous. Its rating report includes all responses in the selected date range. Staff publish found items from this panel and mark them as returned after pickup.

## Not connected yet

- Other forms check their fields, then say that nothing was sent. The place to connect a service is `submit` in `src/components/Form.tsx`.
- No payments, sign-in or real passes. The QR code is a sample.
- Guestbook notes are kept only in the browser that wrote them. Booth photos stay in the browser.
- Anything labelled draft or sample on a page needs the team's facts.
