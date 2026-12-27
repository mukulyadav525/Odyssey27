# Decisions: the opening on Home

Date: 25 December 2026. Branch: `Yatin`.

The review board for the landing page asked for clouds as the loader. This replaces the marigold curtain and mandap of 24 December, which is still in git at `c91b639`.

## What it does

Sunset clouds cover the page with the Band Baaja Odyssey name on them. They part to both sides, and the same name is there on the sky behind. It takes about two and a half seconds.

## Decisions

| Decision | Why |
| --- | --- |
| Build the clouds from the four in the team's Figma file, recoloured for sunset (27 December) | They are the official artwork, and as vectors they stay sharp on any screen. |
| Move them with CSS instead of drawing on a canvas | Eight pictures sliding need no drawing code, and the browser keeps them smooth while the 3D sky loads. |
| Put the name in the same place on the clouds and on Home | The clouds seem to leave the name behind, so the page doesn't have to introduce it twice. |
| Play it by itself, without adding scrolling | An earlier scroll-driven fort gate was removed for that reason. |
| Play it once per visit, and only when the visit starts on Home | Moving between pages already has its own arch transition. Reloading Home plays it again. |
| Keep the clouds shut until the 3D sky is ready, for at most 1.8 seconds | Loading the sky can stall the browser briefly. Behind the clouds, nobody sees that. |
| Go straight to Home if the clouds can't load within 3 seconds, or if someone presses Skip before they have | A slow picture must never keep people from the menu and passes. If the scripts never load either, the styles bring everything back after 12 seconds. |
| A Skip button, a click, a scroll or most keys speed it up | People come for dates and passes. |
| Skip it for people who ask for reduced motion | The rest of the site already does this. |

## This changes earlier team decisions

The clouds, the golden sky and the event cards replace the curtain, the night sky and the events walk listed in `docs/DECISIONS.md`. The clouds also replace the loading screen that `main` had, so two sets don't play in a row. The team should agree to these before they go to `main`.

## Open to change

- **Length and pace:** `LEAST`, `PATIENCE` and `PART` at the top of `src/components/home/Opening.tsx`, and the `--for` times of the clouds in `src/app/home.css`.
- **Once per browser session:** reloading Home replays the opening. If that feels like too much, it can be remembered in `sessionStorage`.
- **To take it out:** remove `<Opening />` from `src/app/page.tsx`.
