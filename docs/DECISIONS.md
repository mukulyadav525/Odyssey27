# Decisions

What was decided, why, and what was tried and dropped. The newest decision wins. When something here changes, edit the entry and add the date, so the next person doesn't repeat an old experiment.

## Standing now

| Decision | Why | Date |
| --- | --- | --- |
| The whole site, backend included, runs on the college server at odyssey.iiitd.edu.in and updates itself from `main` | Asked for by the team | 30 Dec 2026 |
| Emergency Contacts is part of Contact Us. Terms, Privacy Policy and Refund Policy are part of FAQs. Lost & Found and Feedback are part of House Rules (`/code-of-conduct`). The old links lead to the right part (`next.config.ts`) | Asked for by the team | 30 Dec 2026 |
| Live updates are part of Announcements. The separate Live Updates page, the Leaderboard and My Registrations are removed, and their old links lead to Announcements, Campus Ambassador and My Passes (`next.config.ts`) | Asked for by the team | 30 Dec 2026 |
| There are four passes: Comedian, a pre-event with no name yet, Sangeet (Day 1) and Shaadi (Day 2). A day's pass covers its daytime events and its night, with no separate night pass. This replaces the three passes in Figma; the card design stays. All dates are still to be revealed | Asked for by the team | 30 Dec 2026, evening |
| Every "Get this pass" button opens My Passes, where guests sign in with Google and apply once, for one or more passes. One QR code covers them, and staff see them in the panel, the export and the gate scan. All passes are free | The button follows the Figma prototype. A guest may want both days | 30 Dec 2026, evening |
| The **first version** of the site is the approved look, with the later animations added | It had the most life of all the versions tried | 24 Dec 2026 |
| Theme: Band Baaja Odyssey, the biggest wedding of the season | The fest's theme; the campus is the venue and guests are family | Dec 2026 |
| Colours and artwork come from the design team's sunset-to-purple screens | Newer looks were tried and the original was better | 23 Dec 2026 |
| **No fest dates anywhere on the site.** It says "Revealing soon", days are "Day 1" and "Day 2", and the countdown is sealed | The team is holding the dates back. To announce them, set `dates` and `startsAt` in `src/content/site.ts` | 25 Dec 2026 |
| The Team page follows the Figma design: arches, a big first row, then teams | Asked for by the team. This wins over the review note to remove the arches | 25 Dec 2026 |
| Each event category has its own colour and one of three arch shapes | All-purple windows looked the same | 25 Dec 2026 |
| The menu bar is set in the Odyssey lettering, in lower case, on laptop and phone | As in the Figma design. Asked for by the team | 25 Dec 2026 |
| Every page matches its Figma screen: background, lettering, layout. This replaces the earlier choices to set event names in DM Sans and to put Events, Sponsors and Contact on the red sky | Asked for by the team | 25 Dec 2026, evening |
| Names of events, passes and places are in the Odyssey lettering again. A name with j, x, z or a number stays in DM Sans | As in Figma | 25 Dec 2026, evening |
| Events and Contact are indigo and Sponsors is plum, as in Figma. Team stays red | As in Figma; the red Team page was asked for by name | 25 Dec 2026, evening |
| The Gallery, Past Editions and Aftermovies use 2023 and 2024 posts from the fest's Instagram, with credits. Films open on Instagram and are not hosted here | Asked for by the team; the college server has little space | 25 Dec 2026, evening |
| The footer links every page under its six groups. It has no "All pages" button | Asked for by the team | 30 Dec 2026 |
| "All pages" is on the not-found page, not in the laptop menu. On phones it is the "Menu" button | The menu was crowded | 25 Dec 2026; footer changed 30 Dec 2026 |
| Contact opens with common questions, then the form, then Google Maps, then Emergency Contacts. No other phone number or office list | Team review | 25 Dec 2026 |
| The 3D campus is traced from the team's campus map, to scale | Outlines, roads and paths are in `src/content/campus-plan.ts`. Some building heights are estimates. The main stage and Halwai Gali spots still need checking. Keep the OpenStreetMap credit under the map | 25 Dec 2026 |
| All 42 sessions, venues and prize pools come from the team's plan and live in `src/content/events.ts` | One place to change them, used by Schedule, Events, Competitions and the Map | 23 Dec 2026 |
| Small colour changes, animations and additions are welcome if they fit the theme | The site should feel alive | 24 Dec 2026 |
| Home opens straight on the sunset | A fort-gate intro was built and removed | 24 Dec 2026 |
| Every page sits in one of six groups, all reachable from the "All pages" pop-up card | Too many for a menu; the card makes finding them fun | 23 Dec 2026 |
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
- the fest dates, until the team announces them

Prize pools, timings, venues and official contact addresses are fine.

## Still needed from the team

Pass names, prices and refund rules. Workshop details. Artists and guests. The remaining team photos. Sponsor logos. An institute review of the privacy and conduct pages. Until then these stay marked as draft or sample.

Forms, payments, passes, sign-in and shared guestbook notes also need real services behind them.
