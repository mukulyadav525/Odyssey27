# Motion guide

Movement should feel like a well-run wedding: lively, never clumsy. It comes from whole scenes and from content arriving, not from stickers wobbling on the page.

## Rules

1. Animate only `transform` (with `translate`, `scale`, `rotate`), `opacity` and `clip-path`. Never width, height, margins or position.
2. Things arrive with ease-out: `--out`, `cubic-bezier(.23, 1, .32, 1)`. Things that travel or fold use `--inout`, `cubic-bezier(.77, 0, .175, 1)`. Don't use ease-in for an entrance.
3. Respond fast: press .16s, hover .2 to .35s. Entrances take .5 to 1.1s. Only big set pieces last longer.
4. Every button shrinks slightly when pressed: `transform: scale(.97)`.
5. Hover effects sit inside `@media (hover: hover) and (pointer: fine)`.
6. An entrance plays once. Content already scrolled past is simply there. The one thing that keeps going is the past editions marquee, which stops on hover and has a pause button. Anything else that moves for more than five seconds needs one too.
7. Pieces that arrive together follow each other by about 55ms, and no more than ten wait in line.
8. No rocking, bouncing or floating stickers. No cutouts sliding about without a reason. No blurry or stretched pictures.
9. Respect reduced motion. The page must be complete and readable without any of this.
10. Content must never depend on an animation to become visible when scripts are off.

## What exists

| Movement | Where |
| --- | --- |
| Sunset clouds part and show Home, once per visit, waiting 3 seconds at most for the pictures | `src/components/home/Opening.tsx`, `home.css` |
| Home opening: 3D sunset to golden light, foil and mirror confetti, invitation and countdown | `src/components/home/Hero.tsx`, `hero-scene.ts` |
| The lotus gate and its elephants slide in from both sides around the invitation, with the scroll | `src/components/home/Hero.tsx`, `home.css` |
| The opening line lights up word by word as it is read, with the scroll | `src/app/home.css` (`lit`) |
| Past artists' names and photos keep moving sideways, with a pause button | `src/components/home/PastNames.tsx`, `home.css` |
| The rows of names are also pushed a little by the scroll, in opposite directions | `home.css` (`.pushed`) |
| Event cards stick near the top and the next one is laid over them, while the ones below sink back | `src/components/home/FunctionCards.tsx`, `home.css` |
| Mirror-work cord that pulls the menu down | `src/components/Shell.tsx`, `Menu.tsx`, `globals.css` |
| Pop-up card that unfolds into six rooms | `src/components/PopupCard.tsx`, `globals.css` |
| 3D campus you can turn and walk | `src/components/pages/CampusMap.tsx`, `campus-scene.ts`, `campus-shapes.ts` |
| The next page opens through the arch | `src/components/Motion.tsx`, `motion.css` |
| Cards lean towards the pointer (class `tilt`) | `src/components/Motion.tsx` |
| Confetti when something is sent or won (`shower`, `showerFrom`) | `src/components/Motion.tsx` |
| Titles write themselves in, letter by letter | `src/components/Word.tsx`, `Heading.tsx` |
| Pieces arrive as you scroll, numbers count up | `src/components/Entrances.tsx`, `motion.css` |
| Menu stays in view and turns solid once you scroll, a string of beads shows progress | `src/components/Shell.tsx`, `motion.css` |
| Countdown, sealed until the dates are out | `src/components/home/Countdown.tsx` |
| Coins dropped in the shagun envelope | `src/components/pages/Give.tsx`, `pages.css` |
| Smooth scrolling | Lenis, in `src/components/Shell.tsx` |

## Adding to it

- **A new kind of piece that should arrive on scroll:** add its selector to `PIECES` in `Entrances.tsx` **and** to the matching list in `motion.css`. If only the CSS has it, the piece stays hidden.
- **A different entrance:** set `--come` to one of the keyframes in `motion.css` (`come-up`, `come-left`, `come-right`, `come-stamp`, `come-raise`, `come-swing`) before writing a new one.
- **One block by itself:** wrap it in `<Reveal>`.
- **A page that should stay still:** give `<Page>` the class `calm`, as Emergency Contacts does.
- **Confetti** is for moments that deserve them, such as a form being completed. Not for ordinary clicks.
- **Scroll-driven CSS** goes inside `@supports (animation-timeline: ...)`, so other browsers get a still version.
- **3D** loads only on the pages that use it. Dispose of the scene on leaving, and keep a still picture for reduced motion.
