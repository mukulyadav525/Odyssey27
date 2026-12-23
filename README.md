# Band Baaja Odyssey

The website for Odyssey'27, IIIT-Delhi's cultural festival. Next.js, TypeScript and plain CSS. Built for laptops first; it also works on phones.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3000. `npm run build` makes the production version and `npm run typecheck` checks the types.

## Change the words

All the wording lives in `src/content`, one file per section:

| File | Pages |
| --- | --- |
| `site.ts` | Dates, email, menu, footer and the pop-up card |
| `fest.ts` | Home, About, Past Editions, Aftermovies, Gallery, Announcements |
| `functions.ts` | Schedule, Events, Competitions, Workshops, Artists, Guests |
| `getting-here.ts` | Passes, My Passes, Registrations, Accommodation, Travel, Map |
| `play.ts` | Treasure Hunt, Guestbook, Leaderboard, Merchandise, Live Updates |
| `family.ts` | Team, Ambassador, Sponsors, Press, Shagun |
| `help.ts` | Contact, FAQs, Feedback, Lost & Found, Emergency and the policies |

## Change the pictures

Pictures are in `public/img`. Keep the file name to replace one everywhere. Team photos and sponsor logos are added in `family.ts`.

## The titles

Titles are drawn from outlines of the team's lettering (`src/lib/glyphs.ts`), so no font file is needed. The letters j, x and z were never drawn. A word that uses them falls back to DM Sans.

## Not connected yet

- Every form checks its fields, then says that nothing was sent. The place to connect a service is `submit` in `src/components/Form.tsx`.
- No payments, sign-in or real passes. The QR code is a sample.
- Guestbook notes and treasure hunt progress disappear on reload. Booth photos stay in the browser.
- Anything labelled draft or sample on a page needs the team's facts.
