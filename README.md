# Band Baaja Odyssey

The website for Odyssey'27, IIIT-Delhi's cultural festival. Next.js, TypeScript and plain CSS. Built for laptops first; it also works on phones.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3000. `npm run build` makes the production version and `npm run typecheck` checks the types.

## Change the words

The wording lives in `src/content`:

| File | What it holds |
| --- | --- |
| `events.ts` | Every event: day, time, venue, club, description and prize pool. Schedule, Competitions, the event pages and the map all read this |
| `site.ts` | Dates, email, menu, footer and the pop-up card |
| `fest.ts` | About, Past Editions, Aftermovies, Gallery, Announcements |
| `functions.ts` | Workshops, Artists, Guests |
| `getting-here.ts`, `campus.ts` | Passes, My Passes, Registrations, Accommodation, Travel, Map |
| `play.ts` | Treasure Hunt, Guestbook, Leaderboard, Merchandise, Live Updates |
| `family.ts` | Team, Ambassador, Sponsors, Press, Shagun |
| `help.ts` | Contact, FAQs, Feedback, Lost & Found, Emergency and the policies |

## Layout

The Figma frames are 1920 wide, and every position and size in the code is copied from them. `src/components/design.tsx` has the building blocks. `at={[x, y, width, height]}` is the same numbers Figma shows, and the whole page scales with the window, so it keeps the design's proportions on any laptop.

Phones (under 900px) get one column. Those rules are in `src/app/phone.css`. Drawings with the class `keep` shrink as a whole.

## Movement

- `src/components/gate` is the fort in front of Home, a three.js model made with the design's artwork. The length of the walk is the height of `.gate` in `home.css`. Coming back to Home from another page skips it.
- `src/app/motion.css` holds the entrances, hover effects and scroll effects for every page. `Entrances.tsx` decides when they start, and `Motion.tsx` has the arch between pages, the menu that follows the scroll and the petals.
- A visitor whose computer asks for reduced motion sees a still site without the fort.

## Change the pictures

Pictures are in `public/img`. Keep the file name to replace one everywhere. Team photos and sponsor logos are added in `family.ts`.

## The titles

Titles are drawn from outlines of the team's lettering (`src/lib/glyphs.ts`), so no font file is needed. The letters j, x and z and the numbers were never drawn. A line that uses them falls back to DM Sans.

## Not connected yet

- Every form checks its fields, then says that nothing was sent. The place to connect a service is `submit` in `src/components/Form.tsx`.
- No payments, sign-in or real passes. The QR code is a sample.
- A guestbook note is kept only in the browser that wrote it, and treasure hunt progress is a sample. Booth photos stay in the browser.
- Anything labelled draft or sample on a page needs the team's facts.
