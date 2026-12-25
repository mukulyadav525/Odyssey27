# Motion guide

Movement should feel like a well-run wedding: lively, never clumsy. It comes from whole scenes and from content arriving, not from stickers wobbling on the page.

## Rules

1. Animate only `transform` (with `translate`, `scale`, `rotate`), `opacity` and `clip-path`. Never width, height, margins or position.
2. Things arrive with ease-out: `--out`, `cubic-bezier(.23, 1, .32, 1)`. Things that travel or fold use `--inout`, `cubic-bezier(.77, 0, .175, 1)`. Don't use ease-in for an entrance.
3. Respond fast: press .16s, hover .2 to .35s. Entrances take .5 to 1.1s. Only big set pieces last longer.
4. Every button shrinks slightly when pressed: `transform: scale(.97)`.
5. Hover effects sit inside `@media (hover: hover) and (pointer: fine)`.
6. An entrance plays once. Content already scrolled past is simply there.
7. Pieces that arrive together follow each other by about 55ms, and no more than ten wait in line.
8. No rocking, bouncing or floating stickers. No cutouts sliding about without a reason. No blurry or stretched pictures.
9. Respect reduced motion. The page must be complete and readable without any of this.
10. Content must never depend on an animation to become visible when scripts are off.

## What exists

| Movement | Where |
| --- | --- |
| The upper clouds part first. The lower pair follows 110 ms later. Mist lifts and fades as the second line of the title appears. Reduced motion skips the opening | `src/components/home/Hero.tsx`, `hero-scene.ts` |
| On desktop, the 3D camera moves through the skyline into the full-height welcome. The same rooftops stay in view and warm to sandstone as the welcome scrolls in. The nearer rooftops move faster than the distant skyline. Smaller screens and reduced motion use the regular page flow | `src/components/home/Hero.tsx`, `hero-3d.ts`, `src/app/home.css` |
| Past edition photos loop on overlapping film strips in opposite directions. The pause control stops both strips, and reduced motion keeps them still | `src/components/home/PastNames.tsx`, `motion.css` |
| Seven event windows with native horizontal scrolling and rooftop parallax | `src/components/home/EventsWalk.tsx` |
| Six-room invitation with a shared spine and a quarter-turn opening. The next room comes in from the right, the way its arrow points, and both rooms stay in sight during the turn. Phones start with a folding list | `src/components/PopupCard.tsx`, `globals.css` |
| 3D campus you can turn and walk | `src/components/pages/CampusMap.tsx`, `campus-scene.ts` |
| The next page opens through the arch | `src/components/Motion.tsx`, `motion.css` |
| Cards lean towards the pointer (class `tilt`) | `src/components/Motion.tsx` |
| Petals when something is sent or won (`shower`, `showerFrom`) | `src/components/Motion.tsx` |
| Titles write themselves in, letter by letter | `src/components/Word.tsx`, `Heading.tsx` |
| Pieces arrive as you scroll, numbers count up | `src/components/Entrances.tsx`, `motion.css` |
| Menu hides on the way down and returns on the way up | `src/components/Shell.tsx`, `motion.css` |
| A cover with the emblem stays until the first pictures are in, for four seconds at most. The clouds on Home wait for it | `src/app/layout.tsx`, `globals.css` |
| Smooth scrolling | Lenis, in `src/components/Shell.tsx` |

## Adding to it

- **A new kind of piece that should arrive on scroll:** add its selector to `PIECES` in `Entrances.tsx` **and** to the matching list in `motion.css`. If only the CSS has it, the piece stays hidden.
- **A different entrance:** set `--come` to one of the keyframes in `motion.css` (`come-up`, `come-left`, `come-right`, `come-stamp`, `come-raise`, `come-swing`) before writing a new one.
- **One block by itself:** wrap it in `<Reveal>`.
- **A page that should stay still:** give `<Page>` the class `calm`, as Emergency Contacts does.
- **Petals** are for moments that deserve them, such as a form being completed. Not for ordinary clicks.
- **Scroll-driven CSS** goes inside `@supports (animation-timeline: ...)`, so other browsers get a still version.
- **3D** loads only on the pages that use it. Dispose of the scene on leaving, and keep a still picture for reduced motion.

While the date is under wraps the countdown shows question marks and "Revealing soon". Once `startsAt` is set in `src/content/site.ts` it updates at minute boundaries, and only the numbers that change fade into place. A few petals drift through the hero. The navigation tassels grow slightly on hover, follow the pointer on SVG cords and ease directly back to rest on release. A pull, tap or keyboard activation on either side releases a full shower. PassInvite opens sideways from a tilted top-down view. The arch arrives first, then the wordmark. The details page stays still so the pass link remains easy to select. Each round starts with the shoes sliding into the potli, which walks offscreen. The shagun sign stays on the cushion until the hidden potli is found. On collection, it walks off the page and Home resets the cushion for the next round. Reduced motion skips the decorative movement.
