# Odyssey 2027 website components

Four drop-in components for the existing Next.js (App Router) site. No extra packages needed.

| Component | Use | Needs backend? |
|---|---|---|
| `components/Countdown.tsx` | `<Countdown />` | No |
| `components/RangoliFloor.tsx` | `<RangoliFloor />` | No |
| `components/LaddooCatch.tsx` | `<LaddooCatch />` | Yes: `app/api/scores/route.ts` |
| `components/SangeetVote.tsx` | `<SangeetVote />` | Yes: `app/api/vote/route.ts` |

## Install
1. Copy the `components/` files into the site's `components/` folder.
2. Copy `app/api/scores/route.ts` and `app/api/vote/route.ts` into the same paths in the site's `app/` folder.
3. Import and place each component where you want it, for example:
   ```tsx
   import Countdown from '@/components/Countdown';
   <Countdown />
   ```
4. Load the fonts site-wide (same as the Figma): Chetta Vissto, Samarkan, Space Mono. Fallbacks are in each CSS.

## Before the fest (important)
- The two API routes keep data in memory. It is wiped on restart and on serverless hosts. Replace the code between the
  `STORE` comments in each route with a database (Vercel KV, Supabase or Firebase).
- Confirm the start time in `Countdown.tsx` (`TARGET`, currently 29 Jan 2027 10:00 IST).
- Confirm the genre list in `SangeetVote.tsx` and `app/api/vote/route.ts` (they must match).
- Someone should watch the laddoo leaderboard for rude names.

## Notes
- Styles are scoped (`od-cd`, `od-rg`, `od-lg`, `od-sv`) and use styled-jsx, which is built into Next.js, so they will not affect the rest of the site.
- The three interactive files start with `// @ts-nocheck` because their engines are plain JavaScript, so they will not break TypeScript builds.
- Colours are CSS variables at the top of each style block (`--red`, `--cream`, `--gold`...).
- Each component stands alone, so they can go in one "Play" section or be split across the site.
- Individual READMEs are in the per-component zips; the notes above cover the essentials.
