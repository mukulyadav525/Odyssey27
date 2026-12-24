# Decisions

What was decided, why, and what was tried and dropped. The newest decision wins. When something here changes, edit the entry and add the date, so the next person doesn't repeat an old experiment.

## Standing now

| Decision | Why | Date |
| --- | --- | --- |
| The **first version** of the site is the approved look, with the later animations added | It had the most life of all the versions tried | 24 Dec 2026 |
| Theme: Band Baaja Odyssey, the biggest wedding of the season | The fest's theme; the campus is the venue and guests are family | Dec 2026 |
| Colours and artwork come from the design team's sunset-to-purple screens | Newer looks were tried and the original was better | 23 Dec 2026 |
| The fest is on **30 and 31 January 2027** (Saturday and Sunday) | Confirmed by the team. Some older documents say 29 and 30 | 23 Dec 2026 |
| All 42 sessions, venues and prize pools come from the team's plan and live in `src/content/events.ts` | One place to change them, used by Schedule, Events, Competitions and the Map | 23 Dec 2026 |
| Small colour changes, animations and additions are welcome if they fit the theme | The site should feel alive | 24 Dec 2026 |
| Home opens on the morning skyline | A fort-gate intro was built and removed | 24 Dec 2026 |
| 39 pages in six groups, all reachable from the pop-up card via the mobile Menu or footer | Too many for a menu; the card makes finding them fun | 23 Dec 2026 |
| Menu: Schedule, Events, Spons, Team, Contact, Donate, Passes | The design team's list | 23 Dec 2026 |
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

Home starts Joote Churana. Each round hides one potli on a randomly chosen page. Only the find count is saved in the browser. The current hiding place and previous choices stay in memory. Every find resets the cushion and empty potli on Home, for five rounds. The on-campus treasure hunt has its own clues. The supplied Joote Churana scene follows About. The header cord releases petals. The pass invitation uses the Odyssey wordmark on a fold. The invitation above the footer uses the supplied Unfold book’s shared spine and room angles with six navigation groups. The mobile menu and footer open the same directory. The header uses the wordmark alone. The pass button carries the supplied emblem.
