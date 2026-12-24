# joote-churana

A small, playable **joote churana** scene for the Band Baaja Odyssey site, as a React component for Next.js. It's the wedding game where the bride's sisters steal the groom's shoes and only give them back for shagun. Its colours follow the site's palette: maroon, cream, rani pink, mustard gold and indigo. No extra dependencies and no audio files: the sound is made with the Web Audio API.

- **Hover:** it grows a little and the shoes start fidgeting nervously.
- **Click, tap, Enter or Space:** the juttis hop off the cushion into the sisters' potli, a toe peeks out, and a note saying *"Shagun do, joote lo!"* is left in their place.
- **Click again:** a shagun envelope flies into the potli, the shoes hop back onto the cushion, and marigold petals pop up.

Sister project: [wedding-dhol](https://github.com/iamaadityam/wedding-dhol).

## Use it in your Next.js app

Copy the `components/JooteChurana` folder into your project, then:

```tsx
import JooteChurana from '@/components/JooteChurana';

export default function Page() {
  return <JooteChurana size={320} />;
}
```

It's a client component (`'use client'`), so you can drop it into a server component page as-is.

### Props

| Prop        | Type                 | Default                          | What it does                                                          |
| ----------- | -------------------- | -------------------------------- | --------------------------------------------------------------------- |
| `size`      | `number \| string`   | `300`                            | Width in px, or any CSS length                                        |
| `onDark`    | `boolean`            | `false`                          | Use on maroon/dark sections: adds a thin cream rim and lighter sparkles |
| `tagText`   | `[string, string]`   | `["Shagun do,", "joote lo!"]`    | The two lines of the ransom note                                      |
| `onSteal`   | `() => void`         | –                                | Called once the shoes are stolen                                      |
| `onReturn`  | `() => void`         | –                                | Called once the shagun is paid and the shoes are back                 |
| `className` | `string`             | –                                | Extra class on the outer button                                       |
| `style`     | `CSSProperties`      | –                                | Extra inline styles on the outer button                               |

The note's text uses the page's font, so it picks up your site's typeface automatically.

## Run the demo

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The demo shows the element on the site's cream, pink and maroon sections.
