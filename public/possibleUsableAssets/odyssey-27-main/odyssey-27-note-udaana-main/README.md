# note-udaana

A small, playable **note udaana** element for the Band Baaja Odyssey site, as a React component for Next.js. It's the baraat moment where someone takes a whole gaddi of notes and flicks them over the groom and the dancers, one note at a time, till the gaddi is finished. It sits in the site's palette (maroon, cream, rani pink, mustard gold) and needs no extra dependencies and no audio files: the sound is made with the Web Audio API.

Two hands in sherwani sleeves do it the way it's done at a baraat: the left hand holds the gaddi, and the right hand plucks the notes off it one at a time and tosses them up.

- **Click or tap:** the band around the gaddi tears open as the right hand pinches the top note by its end, pulls it up off the gaddi and lets it fly with a flick of the wrist. The note sails up, then flutters down like paper: it swings side to side, flips over now and then (you see its back too) and flexes as it falls, before fading out below the hands.
- **Press and hold:** the right hand keeps plucking and tossing, five notes a second, *ek ek karke*, until you let go.
- **Poori gaddi:** when the last note goes there's a dhol "dhum", the empty left hand drops away and comes back up with a fresh banded gaddi.
- A running total keeps count: *"₹50,000 udaaye!"*

Sister projects: [wedding-dhol](https://github.com/iamaadityam/wedding-dhol) and [joote-churana](https://github.com/iamaadityam/joote-churana).

## The notes

The notes follow the colours, proportions and layout of the current Indian notes for ₹10, ₹20, ₹50, ₹100, ₹200 and ₹500. That includes the numerals in English and Devanagari, the security thread, the watermark window, the bleed lines at the edges and the fine guilloche print.

The portrait, the Reserve Bank name, the emblem, signatures and serial numbers are deliberately left out. They look real at a glance but can't be mistaken for, or printed as, actual currency.

## Use it in your Next.js app

Copy the `components/NoteUdaana` folder into your project, then:

```tsx
import NoteUdaana from '@/components/NoteUdaana';

export default function Page() {
  return <NoteUdaana size={320} denomination={500} />;
}
```

It's a client component (`'use client'`), so you can drop it into a server component page as-is.

### Props

| Prop           | Type                                    | Default | What it does                                                                 |
| -------------- | --------------------------------------- | ------- | ---------------------------------------------------------------------------- |
| `size`         | `number \| string`                      | `300`   | Width in px, or any CSS length                                               |
| `denomination` | `10 \| 20 \| 50 \| 100 \| 200 \| 500`   | `100`   | Which note the gaddi is made of                                              |
| `notesInGaddi` | `number`                                | `100`   | Notes per gaddi (a bank bundle has 100)                                      |
| `onDark`       | `boolean`                               | `false` | Use on maroon/dark sections: adds a thin cream rim around the gaddi          |
| `showTotal`    | `boolean`                               | `true`  | Show the "₹… udaaye!" badge                                                  |
| `onThrow`      | `(total: number, left: number) => void` | –       | After every note: running total in rupees, and notes left in this gaddi      |
| `onEmpty`      | `() => void`                            | –       | When a gaddi is finished (the left hand then brings out a fresh one)         |
| `label`        | `string`                                | –       | Accessible name of the button                                                |
| `className`    | `string`                                | –       | Extra class on the outer button                                              |
| `style`        | `CSSProperties`                         | –       | Extra inline styles on the outer button                                      |

The band's "₹500 × 100" and the badge use the page's font, so they pick up your site's typeface.

Notes fly up past the top of the element and out to the sides before falling, so leave some room around it. If it sits near the edge of the page, give its section `overflow: clip` so flying notes don't add scrollbars (the demo panels do). At most 45 notes are in the air at once. Keyboard users throw a note with each press of Enter or Space. With reduced motion turned on, nothing flies: the gaddi still gets thinner and the total and sound still update.

## Run the demo

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The demo shows a ₹500 gaddi on cream, ₹100 on pink and ₹200 on maroon.
