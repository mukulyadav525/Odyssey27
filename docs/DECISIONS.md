# Decisions

What was decided, why, and what was tried and dropped. The newest decision wins. When something here changes, edit the entry and add the date, so the next person doesn't repeat an old experiment.

## Standing now

| Decision | Why | Date |
| --- | --- | --- |
| The **first version** of the site is the approved look, with the later animations added | It had the most life of all the versions tried | 24 Dec 2026 |
| Theme: Band Baaja Odyssey, the biggest wedding of the season | The fest's theme; the campus is the venue and guests are family | Dec 2026 |
| Home changes from the team's review board: cloud opening, golden invitation, moving past editions, haveli events, shorter text, no band picture | Warmer and brighter, with less to read | 25 Dec 2026 |
| Colours and artwork come from the design team's sunset-to-purple screens | Newer looks were tried and the original was better | 23 Dec 2026 |
| The fest is on **30 and 31 January 2027** (Saturday and Sunday) | Confirmed by the team. Some older documents say 29 and 30 | 23 Dec 2026 |
| All 42 sessions, venues and prize pools come from the team's plan and live in `src/content/events.ts` | One place to change them, used by Schedule, Events, Competitions and the Map | 23 Dec 2026 |
| Small colour changes, animations and additions are welcome if they fit the theme | The site should feel alive | 24 Dec 2026 |
| Home opens with sunset clouds that part by themselves. Replaces the marigold curtain | Asked for on the review board. It adds no scrolling, can be skipped and plays once per visit. Details in [decision.md](../decision.md) | 25 Dec 2026 |
| 39 pages in six groups, all in the menu that the marigold cord pulls down. The pop-up card stays on Home, and the "All pages" button is gone | Too many for the bar, and the cord is part of the wedding | 25 Dec 2026 |
| The pop-up card follows the team's [Figma screens](figma/README.md): the front room in colour with link tiles, the other rooms bare paper, on the sunset sky | Flatter walls with coloured rooms showing behind looked broken. Rooftops behind the card were tried and were too busy | 25 Dec 2026 |
| The footer keeps 12 links and a sponsor strip. Logos show there once they are in `sponsorTiers` in `family.ts` | Everything else is in the menu | 25 Dec 2026 |
| Links in the bar: Schedule, Events, Spons, Team, Contact, Donate, Passes | The design team's list | 23 Dec 2026 |
| Laptop first, phones get one column | Asked for at the start | 23 Dec 2026 |
| Next.js, TypeScript and plain CSS, with no UI kit | Kits pull every site towards the same look | 23 Dec 2026 |

## Tried and dropped

Don't bring these back without asking the team.

| What | Why it went | Still in git at |
| --- | --- | --- |
| Fort gate you scroll through before Home | The site should start normally | `3634b1a` |
| Marigold curtain and mandap before Home | Replaced by the clouds from the review board | `c91b639` |
| Sideways walk past the event windows | The board asked for a complete redo of events | `c91b639` |
| Night sky with lanterns behind the invitation | The board asked for warm, bright colours | `c91b639` |
| Painted band picture on Home | The board asked to remove it | `c91b639` |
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
