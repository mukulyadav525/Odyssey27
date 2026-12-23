# Changes: the opening on Home

Date: 24 December 2026. Branch: `Yatin`. Reasons are in [decision.md](decision.md).

## What a visitor sees

1. A shut curtain of marigold, rose and jasmine strings, swaying slightly.
2. The strings part to both sides, with the lower ends trailing behind, and petals fall.
3. The mandap stands in front of the rooftops, hung with garlands.
4. The view moves through the mandap, then the Odyssey title and the menu appear.

Home looks and works as it did before once the opening ends.

## Files added

| File | What it does |
| --- | --- |
| `src/components/home/Opening.tsx` | Decides whether to play, runs the clock, and handles Skip, clicks, scrolling and keys |
| `src/components/home/opening-scene.ts` | Paints the flowers, curtain, mandap and petals |
| `decision.md`, `change.md` | These notes |

## Files changed

| File | Change |
| --- | --- |
| `src/app/page.tsx` | Adds `<Opening />` above the hero |
| `src/app/home.css` | Styles for the opening; the title and menu wait until it opens |
| `src/components/Shell.tsx` | Marks the opening as already seen when a visit reaches any page other than Home |
| `src/lib/hooks.ts` | Adds `visit`, which remembers whether the opening has played |
| `README.md`, `docs/MOTION.md` | List the opening with the other movement |
| `docs/DECISIONS.md` | Replaces "Home opens straight on the sunset" |

No packages, pictures or page wording changed.

## Merged

`main` was one commit ahead (`c162098`, the design, motion and decision guides). It was merged into the local `Yatin` branch without conflicts.
