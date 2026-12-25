# Decisions: the opening on Home

Date: 24 December 2026. Branch: `Yatin`.

The request was a wedding opening on the landing page, like a mandap opening up, based on a reference video, with the site's theme and UI unchanged.

## What we took from the video

The video shows a closed curtain of marigold strings. The strings part to both sides, petals fall, and the camera moves in through a carved mandap. The opening follows the same order, then ends on Home.

## Decisions

| Decision | Why |
| --- | --- |
| Paint the scene in the site's own style instead of using the video | The video is photorealistic and golden. Home is painted in plum, orange and rani. The video would also be a large download that crops badly on phones. |
| Build the mandap from `arch.webp` | It is already the site's arch, used around events and team photos, so the mandap matches the rest of the site without new artwork. |
| Play it by itself instead of tying it to scrolling | An earlier scroll-driven fort gate was removed so that the site starts on Home. This opening adds no scroll length, and Home is unchanged underneath. |
| Keep it to 4 seconds of movement, against 10 in the video | People come for dates and passes. A Skip button, a click, a scroll or most keys speed it up. |
| Play it once per visit, and only when the visit starts on Home | Moving between pages already has its own arch transition. Two openings in a row would be too much. Reloading Home plays it again. |
| Keep the curtain shut until the 3D sky is ready, for at most 1.8 seconds | Loading the sky can stall the browser briefly. Behind a shut curtain, nobody sees that. |
| Go straight to Home if the curtain can't load within 3 seconds, or if someone presses Skip before it has | A slow picture must never keep people from the menu and passes. If the scripts never load either, the styles bring everything back after 12 seconds. |
| Hold back the title and menu until the mandap opens, and fade the mandap before they arrive | Otherwise the title's entrance would finish behind the curtain, or garlands would cover the letters. Clicks and keys work as soon as the title starts to arrive. |
| On phones, repeat the pillars instead of stretching the arch | The arch picture is 3:4. Stretched to a phone's height it looked thin and the pillars were hidden. |
| Draw on a 2D canvas, with no new package | It handles hundreds of flowers smoothly and adds nothing to install. |
| Skip it for people who ask for reduced motion | The rest of the site already does this. |

## This changes an earlier team decision

`docs/DECISIONS.md` said "Home opens straight on the sunset", because the fort gate had been removed. The opening replaces that entry, so the team should agree to it before it goes to `main`. To take it out, remove `<Opening />` from `src/app/page.tsx`.

## Open to change

- **Length and pace:** `LENGTH`, `MARK_AT`, `PART` and `WALK_FROM` at the top of `src/components/home/opening-scene.ts`.
- **Once per browser session:** reloading Home replays the opening. If that feels like too much, it can be remembered in `sessionStorage`.
- **Sound:** none, because browsers block sound that starts by itself.
