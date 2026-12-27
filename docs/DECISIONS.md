# Decisions

What was decided, why, and what was tried and dropped. The newest decision wins. When something here changes, edit the entry and add the date, so the next person doesn't repeat an old experiment.

## Standing now

| Decision | Why | Date |
| --- | --- | --- |
| The **first version** of the site is the approved look, with the later animations added | It had the most life of all the versions tried | 24 Dec 2026 |
| Theme: Band Baaja Odyssey, the biggest wedding of the season | The fest's theme; the campus is the venue and guests are family | Dec 2026 |
| Home changes from the team's review board: cloud opening, golden invitation, moving past editions, a new events section, shorter text, no band picture | Warmer and brighter, with less to read | 25 Dec 2026 |
| Colours and artwork come from the design team's sunset-to-purple screens | Newer looks were tried and the original was better | 23 Dec 2026 |
| **No fest dates anywhere on the site.** It says "Revealing soon", days are "Day 1" and "Day 2", and the countdown is sealed | The team is holding the dates back. To announce them, set `dates` and `startsAt` in `src/content/site.ts` | 25 Dec 2026 |
| The Team page follows the Figma design: arches, a big first row, then teams | Asked for by the team. This wins over the review note to remove the arches | 25 Dec 2026 |
| Each event category has its own colour and one of three arch shapes | All-purple windows looked the same | 25 Dec 2026 |
| The menu bar is set in the Odyssey lettering, in lower case, on laptop and phone | As in the Figma design. Asked for by the team | 25 Dec 2026 |
| Every page matches its Figma screen: background, lettering, layout. This replaces the earlier choices to set event names in DM Sans and to put Events, Sponsors and Contact on the red sky | Asked for by the team | 25 Dec 2026, evening |
| Names of events, passes and places are in the Odyssey lettering again. A name with j, x, z or a number stays in DM Sans | As in Figma | 25 Dec 2026, evening |
| Events and Contact are indigo and Sponsors is plum, as in Figma. Team stays red | As in Figma; the red Team page was asked for by name | 25 Dec 2026, evening |
| The Gallery, Past Editions and Aftermovies use 2023 and 2024 posts from the fest's Instagram, with credits. Films open on Instagram and are not hosted here | Asked for by the team; the college server has little space | 25 Dec 2026, evening |
| Contact opens with common questions, then the form, then Google Maps. No phone number or office list | Team review | 25 Dec 2026 |
| The 3D campus is traced from the team's campus map, to scale | Outlines, roads and paths are in `src/content/campus-plan.ts`. Some building heights are estimates. The main stage and Halwai Gali spots still need checking. Keep the OpenStreetMap credit under the map | 25 Dec 2026 |
| All 42 sessions, venues and prize pools come from the team's plan and live in `src/content/events.ts` | One place to change them, used by Schedule, Events, Competitions and the Map | 23 Dec 2026 |
| Small colour changes, animations and additions are welcome if they fit the theme | The site should feel alive | 24 Dec 2026 |
| Home opens with sunset clouds that part by themselves. Replaces the marigold curtain and the separate loading screen | Asked for on the review board. The clouds are the ones in the team's Figma file, in sunset colours. It adds no scrolling, can be skipped and plays once per visit, only when the visit starts on Home. Details in [decision.md](../decision.md) | 25 Dec 2026 |
| 38 pages in six groups, all in the menu that the hanging cord pulls down, on laptop and phone. The pop-up card stays on Home, and the "All pages" button is gone from the bar, Home and the footer | Too many for the bar, and the cord is part of the wedding | 25 Dec 2026 |
| Home's ornament comes from the team's official Odyssey'27 banner: the lotus gate and its flowered border, the blue elephants and the cloth flags. Only the menu cord and the confetti keep the mirror-work. No marigold flowers, garlands or petals | The team asked for the official artwork, and for the marigolds to go | 27 Dec 2026 |
| Events on Home are seven invitation cards, one per category, that pile up as you scroll. The `/events` page keeps its windows | The team asked for the events section to be redesigned. Each picture is larger and every card names a few real events. Home shows no event counts, because staff can change the live schedule | 27 Dec 2026 |
| Home gets a few quiet scroll movements: the gate closes in around the invitation, the opening line lights up word by word, and past artists' names are pushed sideways by the scroll | Ideas from [Olivier Larose's tutorials](https://blog.olivierlarose.com/), asked for by the team and written from scratch | 27 Dec 2026 |
| Changes to Home's design are made in Figma first, and the site follows. The page and its artwork are in the [landing Figma file](https://www.figma.com/design/iGGKIV5jjwYdhh2r3Yi51T) | So the design can be changed as vectors | 26 Dec 2026 |
| The pop-up card on Home is the first version's: solid coloured walls, a plain list of pages, a figure and rooftops standing inside, gold rings on the floor, on a purple dusk sky. The previous and next buttons stand on either side of the card | Asked for by the team after trying the Figma-style card below | 25 Dec 2026 |
| The footer keeps 12 links and a sponsor strip. Logos show there once they are in `sponsorTiers` in `family.ts` | Everything else is in the menu | 25 Dec 2026 |
| Links in the bar: Schedule, Events, Sponsors, Team, Contact, Donate, Passes | The design team's list | 23 Dec 2026 |
| Laptop first, phones get one column | Asked for at the start | 23 Dec 2026 |
| Next.js, TypeScript and plain CSS, with no UI kit | Kits pull every site towards the same look | 23 Dec 2026 |

## Tried and dropped

Don't bring these back without asking the team.

| What | Why it went | Still in git at |
| --- | --- | --- |
| Fort gate you scroll through before Home | The site should start normally | `3634b1a` |
| Marigold cord, toran, countdown corners, window rosettes and falling petals | The team asked for no marigold flowers. Mirror-work took their place | `4b73197` |
| Marigold curtain and mandap before Home | Replaced by the clouds from the review board | `c91b639` |
| Sideways walk past the event windows | The board asked for a complete redo of events | `c91b639` |
| Haveli front with shuttered windows for the events on Home. The parts are still in `Haveli.tsx`, `haveli.css` and `haveli-*.svg`, not used by any page | The team asked for a redesign, and invitation cards took its place | `4b73197`, with marigolds |
| Mirror-work pennants, countdown plate and toran on Home | The official banner's border and flags took their place | Not in git |
| Night sky with lanterns behind the invitation | The board asked for warm, bright colours | `c91b639` |
| A loading screen on every page (`Loader.tsx`) | Its clouds and the clouds on Home would have played one after the other | `7cd2d57` |
| Painted band picture on Home | The board asked to remove it | `c91b639` |
| Pop-up card with link tiles and bare paper rooms, after the [Figma screens](figma/README.md), on the sunset sky | The first card was preferred | `4b73197` |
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
- the fest dates, until the team announces them

Prize pools, timings, venues and official contact addresses are fine.

## Still needed from the team

Pass names, prices and refund rules. Workshop details. Artists and guests. The remaining team photos. Sponsor logos. An institute review of the privacy and conduct pages. Until then these stay marked as draft or sample.

Forms, payments, passes, sign-in and shared guestbook notes also need real services behind them.
