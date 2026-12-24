# wedding-dhol

A small, playable illustrated dhol for the Band Baaja Odyssey site, as a React component for Next.js. Its colours follow the site's palette: maroon, cream, rani pink, mustard gold and indigo. No extra dependencies and no audio files: the sound is made with the Web Audio API.

- **Hover:** the dhol grows a little.
- **Click, tap, Enter or Space:** one "dha" hit. Both sticks strike, the drum gives a small bounce, and a couple of notes float up.

## Use it in your Next.js app

Copy the `components/WeddingDhol` folder into your project, then:

```tsx
import WeddingDhol from '@/components/WeddingDhol';

export default function Page() {
  return <WeddingDhol size={240} />;
}
```

It's a client component (`'use client'`), so you can drop it into a server component page as-is.

### Props

| Prop        | Type                 | Default           | What it does                            |
| ----------- | -------------------- | ----------------- | --------------------------------------- |
| `size`      | `number \| string`   | `260`             | Width in px, or any CSS length          |
| `onDark`    | `boolean`            | `false`           | Use on maroon/dark sections: adds a thin cream rim and lighter notes |
| `onPlay`    | `() => void`         | –                 | Called on every hit                     |
| `label`     | `string`             | `"Play the dhol"` | Accessible label for the button         |
| `className` | `string`             | –                 | Extra class on the outer button         |
| `style`     | `CSSProperties`      | –                 | Extra inline styles on the outer button |

## Run the demo

```bash
npm install
npm run dev
```

Then open http://localhost:3000.
