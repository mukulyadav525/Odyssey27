# Design guide

How Band Baaja Odyssey should look and sound. Read this before you add or change a page. Movement has its own guide in [MOTION.md](MOTION.md), and the reasons behind the big choices are in [DECISIONS.md](DECISIONS.md).

## Where the design lives

- **Figma, the page this site is based on:** [Claude Web Dev - On Same theme](https://www.figma.com/design/y7AcjDS8aoiACJLEYD4tqF/?node-id=2430-30692)
- **Figma, the design team's original screens:** [Claude Web Dev](https://www.figma.com/design/y7AcjDS8aoiACJLEYD4tqF/?node-id=2401-2) (Home, Schedule, Team, Gallery)
- **Figma, Home and its artwork:** [Odyssey'27 landing assets](https://www.figma.com/design/iGGKIV5jjwYdhh2r3Yi51T). "Home page design" has every part of Home, 1920 wide, with the menu, footer and pop-up card. "Landing assets" has the artwork as components (clouds, cord, countdown plate, toran, haveli, bandhani) and the mirror-work they are built from It still shows Home as it was on 26 December, before the lotus gate and the event cards
- **Figma, the official artwork:** [Odyssey'27](https://www.figma.com/design/y7AcjDS8aoiACJLEYD4tqF), page "WebDev". The banner's border, elephants, flags and clouds on Home come from here

Pictures of every page design, the pop-up card, the lettering and the artwork are saved in [`docs/figma`](figma/README.md).

What a link opens depends on the Figma file's sharing setting. Ask the design team if you can't get in.

Change Home's design in Figma first, then the site. For the other pages, Figma is the source for artwork, lettering, colours and the list of pages. Every page follows its Figma screen for background, lettering and layout. Where the site differs on purpose (no fest dates, the red Team page, the team's changes to Contact), [DECISIONS.md](DECISIONS.md) says so and wins.

Reference shots of the approved look are in [`docs/reference`](reference):

| Shot | What to notice |
| --- | --- |
| [home-sunset.jpg](reference/home-sunset.jpg) | The opening: painted sky, rooftops, wordmark, nothing else fighting for attention |
| [home-golden.jpg](reference/home-golden.jpg) | The same scene after scrolling: golden light, the lotus gate with its elephants, invitation and countdown |
| [events-cards.jpg](reference/events-cards.jpg) | One invitation card per event category, laid over each other as you scroll |
| [popup-card.jpg](reference/popup-card.jpg) | The pop-up card on Home: coloured walls, a list of pages, and the buttons on either side |
| [menu.jpg](reference/menu.jpg) | The menu that the cord pulls down |
| [page-red.jpg](reference/page-red.jpg) | Schedule, a red page |
| [page-plum.jpg](reference/page-plum.jpg) | Gallery, a plum page |
| [page-indigo.jpg](reference/page-indigo.jpg) | Campus Map, an indigo page |

## The idea

Odyssey'27 is the biggest wedding of the season. The campus is the venue, and everyone who comes is family. Every page is part of that wedding: passes are invitations, donations are shagun, the team is the family.

Home is the bright part of the wedding: it opens at sunset, turns golden for the invitation and stays warm down to the footer. The inner pages sit at different points of the same evening, from late sunset to night.

The audience is 18 to 25. The aim is a fest site that stands beside the best college fests in the country: confident and fun, never a template and never childish.

## Colour

The variables are at the top of `src/app/globals.css`. Use the variable, not the hex.

| Variable | Hex | Use |
| --- | --- | --- |
| `--cream` | `#fbe8cf` | Text on dark, main cards, main button |
| `--ivory` | `#fff3dc` | Titles and the menu |
| `--field` | `#fff7ea` | Form fields on cream |
| `--ink` | `#5d1004` | Maroon: all text on cream or gold, maroon cards |
| `--gold` | `#f0a93b` | Gold accents, small headings on dark, gold cards |
| `--rani` | `#a6133a` | Pink-red cards, big numbers, errors |
| `--night` | `#2a1650` | Deep purple cards, labels, page base |
| `--indigo` | `#302849` | Quieter dark cards |
| `--lilac` | `#e5d6f2` | Footer text |

Pairs that are easy to read, with contrast ratios:

- Cream on maroon 11.4, on night 13.2, on indigo 11.5, on rani 6.3
- Maroon on gold 6.8, gold on night 7.9, rani on field 7.1

The event cards on Home use the category colours as their paper, with cream text, or maroon on the gold one.

Pairs to avoid for text: gold on cream (1.7), rani on night (2.1), and gold on rani below large sizes (3.8).

There is no pure black, grey or white surface. White appears only as a hover state on light buttons.

### Page tints

Every page except Home uses `<Page tint="...">`, which brings the painted sky, mandala lines, rosettes and rooftops.

| Tint | Feels like | Pages |
| --- | --- | --- |
| `red` | Late sunset, ceremony | About, Announcements, Schedule, Competitions, Guests, Passes, My Passes, Guestbook, Merchandise, Team (with indigo rosettes), Campus Ambassador, Shagun, Emergency, Refunds |
| `plum` | Dusk, people and memories | Past Editions, Gallery, Workshops, Travel, Photo Booth, Leaderboard, Press, Feedback, Lost & Found, Sponsors, Privacy |
| `indigo` | Night, going places | Events and every event page, Contact, Code of Conduct, Artists, Aftermovies, My Registrations, Accommodation, Map, Live Updates, Sponsor Odyssey, FAQs, Terms |

A new page takes one of these three. Don't add a fourth. The sky (`sky-red`, `sky-plum`, `sky-indigo`) is one picture stretched over the whole page, dark at the top and bright behind the rooftops, as in Figma. Long pages take a second pair of rosettes with `<Page long>`.

Where a page opens on its own flat colour (Merchandise, Emergency), give `<Page>` the class `solid-nav` so the menu bar stays readable.

### Event categories

Each category has a colour (`tone`) and an arch shape (`gate`), both set in `src/content/functions.ts`. The same colour marks it on the window, its tag, the schedule and the competitions list. The seven tones are the `.tone-*` classes in `globals.css`. Use them for categories only.

## Type

| Voice | What it is | Where |
| --- | --- | --- |
| Odyssey lettering | The team's Devanagari-style letters, drawn as outlines by `<Word>` and `<Heading>` | Page titles, section titles, names of events, passes and places (`<Name>`), the menu bar (links, Menu and Passes buttons) |
| DM Sans | Self-hosted | Everything you read: text, buttons, forms, numbers, and names of people |
| Caveat | Self-hosted, handwriting | Only where someone "wrote" it, such as guestbook notes |
| The Band Baaja Odyssey wordmark | `<Wordmark>` | The clouds that open Home, Home itself, footer. The menu bar carries the Odyssey logo instead. Don't retype it in another font |

- The letters **j, x and z and all numbers were never drawn**. A title that uses one is set whole in DM Sans. Never mix the two in one title.
- Titles are written in lower case in the code. Use the lettering for short titles only, not sentences or buttons. The menu bar is the one exception.
- Common sizes: page title 11rem, section title 7rem (5rem inside a ticket), big line 2.5rem, text 1.5rem. Keep running text at 1.2rem or more.
- Headings are bold with slightly tight spacing. No all-caps labels above headings.

## Layout

- **1rem is 16px on a 1920px-wide window and shrinks with the window** (`html { font-size: clamp(11.5px, .8333vw, 21px) }`), so a laptop keeps the proportions of the design. Size things in `rem`, never `px`, apart from hairlines.
- `.wrap` sets the page width and `--gutter` the side space. `.section` sets the space between sections.
- Laptop first. Check 1280×720, 1440×810 and 2560×1440.
- Below 860px everything becomes one column and the menu links live in the menu that the cord opens. Check 390×844 too. No page may scroll sideways.
- Lay a page out around what it holds. The schedule is a list by time, the team is a wall of portraits, travel is a route. Don't turn every page into the same grid of cards.

## Pieces to reuse

| Need | Use |
| --- | --- |
| Page background | `<Page tint>` |
| Page title, intro, side artwork | `<PageHead title sub flank>`; `flank` is `elephants` or `baraat` |
| Section title | `<Heading text>` |
| Picture in a window | `<Arch src tone gate>`; `gate` is 1, 2 or 3 |
| Name of an event, pass or place | `<Name text>` |
| Category label | `.tone-tag` with a `.tone-*` class |
| Sponsor plaque | `.plaque` |
| Border between two sections | `.swirl` |
| Cards | `.card` with `.cream .maroon .gold .night .indigo .rani` |
| Buttons | `.btn` with `.btn-cream .btn-maroon .btn-gold .btn-rani .btn-line` |
| Filters | `<Filters>` and `.pill` |
| Forms | `<DemoForm>` in `Form.tsx`; fields, errors and the demo message are built in |
| A button that opens the menu | `<PagesButton>` in `Shell.tsx` |
| Anything unconfirmed | `<Draft>` |

- One main button per view, usually cream on dark or maroon on cream.
- Buttons and filters are full pills. Cards have 1.75rem corners. Photos sit in a stamp edge or an arch.
- Mix card colours along a page. Don't make a row where every card is a different colour just for variety.
- No soft grey drop shadows, glass panels, glows or gradient text.

## Artwork

All of it is in `public/img`: rooftops, sky, mandala, rosettes, arch, elephants, baraat, dancer, folk figures, umbrellas, juti and emblem.

- The files in `public/img/landing` are vector drawings. `gate`, `card-*`, `count-plate`, `toran` and the clouds are redrawn from the official file. `cord` and `bandhani` are our own. `haveli-*` isn't used at the moment.
- The ornament is the official lotus border: cream, with rani flowers and a gold edge. Keep its flower, band and bead together, and don't mix in another border. Don't draw marigold flowers, garlands or petals.
- `elephant-blue.webp` is a picture, not a vector. It is 544px wide, so don't show it larger.
- Use the team's artwork. Don't add stock pictures, icon packs, emoji or art in another style.
- Line icons are drawn inline: rounded ends, `currentColor`, stroke about 2.4 on a 24 box.
- Never show a picture larger than its real size. Check on a high-resolution screen. Past-edition photos are in `public/img/past`, at most 1280px. They come from the fest's Instagram posts, so keep the photographer's credit and link in `src/content/fest.ts`, and don't crop out a photographer's mark.
- Cutouts need clean edges. If a figure has a halo or a cropped limb, fix the file or leave it out.
- The seven event pictures were made with an image generator in the site's sunset style. Each has a small sparkle mark near the lower right. Don't edit it out.
- New event pictures: painted, sunset orange, maroon, gold and deep purple, 3:4, without marigold garlands, with the subject clear of the bottom third, where the title sits.

## Words

- Write like a friend at the wedding: short, warm, a little cheeky. "Get in, get around, stay over."
- Say plainly what happens. The wedding joke comes second to the information on passes, travel, rules and emergency pages.
- Sentence case. Plain labels such as "See all events" and "Register".
- **No fest dates** until the team announces them. Write "Revealing soon", "Day 1" and "Day 2".
- **Never make up facts.** If a price, name or time isn't confirmed, use `<Draft>` or say it is to be announced.
- Forms, payments and passes are demos and must say so when used, until they are connected.

## Accessibility

- Every page works with the keyboard and shows a clear focus outline.
- `<Word>` gives screen readers the plain text. Decorative pictures have an empty `alt`.
- Emergency Contacts stays still and simple, so it can be read in a hurry. Don't add movement or jokes to it.

## Before you push

- [ ] Uses the variables, the three tints and the pieces above
- [ ] Looks right at 1280×720, 1440×810, 2560×1440 and 390×844, with no sideways scroll
- [ ] Pictures are sharp and cutouts are clean
- [ ] Follows [MOTION.md](MOTION.md), and works with reduced motion on
- [ ] No invented facts, and nothing private (see [DECISIONS.md](DECISIONS.md))
- [ ] `npm test` passes
