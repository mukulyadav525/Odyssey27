# Decisions

What was decided, why, and what was tried and dropped. The newest decision wins. When something here changes, edit the entry and add the date, so the next person doesn't repeat an old experiment.

## Standing now

| Decision | Why | Date |
| --- | --- | --- |
| The **first version** of the site is the approved look, with the later animations added | It had the most life of all the versions tried | 24 Dec 2026 |
| Theme: Band Baaja Odyssey, the biggest wedding of the season | The fest's theme; the campus is the venue and guests are family | Dec 2026 |
| Colours and artwork come from the design team's sunset-to-purple screens | Newer looks were tried and the original was better | 23 Dec 2026 |
| Dates are **"Revealing soon"** everywhere, and days are Day 1 and Day 2. Don't put a date in the code before it is announced: set `dates` and `startsAt` in `src/content/site.ts` on the day | Asked for by the team | 25 Dec 2026 |
| The Team page follows the design team's Figma screen: red sky, baraat on both sides, three large purple gates to a row, name bars, opening on the convenors | Asked for by the team | 25 Dec 2026 |
| Every event category has its own colour, and pictures sit in a gate with no square corners | Seven purple boxes looked the same | 25 Dec 2026 |
| The drawn lettering is for page and section titles only | Names with j, x, z or a number fell back to DM Sans and lists looked mixed | 25 Dec 2026 |
| Passes are cream, marigold and indigo | So guests can tell them apart | 25 Dec 2026 |
| All 42 sessions, venues and prize pools come from the team's plan and live in `src/content/events.ts` | One place to change them, used by Schedule, Events, Competitions and the Map | 23 Dec 2026 |
| Small colour changes, animations and additions are welcome if they fit the theme | The site should feel alive | 24 Dec 2026 |
| Home opens on the morning skyline | A fort-gate intro was built and removed | 24 Dec 2026 |
| 39 pages in six groups, all reachable from the pop-up card via the mobile Menu or footer | Too many for a menu; the card makes finding them fun | 23 Dec 2026 |
| Menu: Schedule, Events, Sponsors, Team, Contact, Donate, Passes | The design team's list | 23 Dec 2026 |
| Laptop first, phones get one column | Asked for at the start | 23 Dec 2026 |
| Next.js, TypeScript and plain CSS, with no UI kit | Kits pull every site towards the same look | 23 Dec 2026 |

## Tried and dropped

Don't bring these back without asking the team.

| What | Why it went | Still in git at |
| --- | --- | --- |
| Fort gate you scroll through before Home | The site should start normally | `3634b1a` |
| Strict frame-by-frame copy of the Figma pages | Correct, but had less life than the first version | `9f14ec7`, `3408e83` |
| Peach and powder-blue look from the save-the-date film | The original colours were better. The film is a reference for feel and movement only | Not in this repo |
| Rocking and bouncing cutouts | Looked choppy, blurry and like a children's cartoon | Not in this repo |
| Home as one long painted camera walk made of video clips | Stopped before it was finished; it didn't look good | Not in this repo |

## Rules that came out of this

- Other fest sites are references for quality, not something to copy.
- "Generic" is the thing to avoid: identical card grids, stock icons, glows, filler copy.
- Sharpness and clean edges matter as much as the animation itself.

## This repository is public

Anyone can read it, including its history. Never commit:

- budgets, club money, or how a prize pool splits between places
- internal planning notes, requirements or artist names that aren't announced
- personal phone numbers, or private photos and documents
- passwords, keys or payment details

Prize pools, timings, venues and official contact addresses are fine.

## Still needed from the team

Pass names, prices and refund rules. Workshop details. Artists and guests. Team photos. Sponsor logos. Full-size past photos. Aftermovie links. The campus plan. An institute review of the privacy and conduct pages. Until then these stay marked as draft or sample.

Forms, payments, passes, sign-in and shared guestbook notes also need real services behind them.

## Shaadi activities · 24 Dec 2026

Home starts Joote Churana. Each round hides one potli on a randomly chosen page. Only the find count is saved in the browser. The current hiding place and previous choices stay in memory. Every find resets the cushion and empty potli on Home, for five rounds. The on-campus treasure hunt has its own clues. The supplied Joote Churana scene follows About. The header cord releases petals. The pass invitation uses the Odyssey wordmark on a fold. The invitation above the footer uses the supplied Unfold book’s shared spine and room angles with six navigation groups. The mobile menu and footer open the same directory. The header uses the Odyssey logo alone (25 Dec 2026). The pass button carries the supplied emblem.
