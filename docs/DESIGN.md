# Design guide

How Band Baaja Odyssey should look and sound. Read this before you add or change a page. Movement has its own guide in [MOTION.md](MOTION.md), and the reasons behind the big choices are in [DECISIONS.md](DECISIONS.md).

## Where the design lives

- **Figma, the page this site is based on:** [Claude Web Dev - On Same theme](https://www.figma.com/design/y7AcjDS8aoiACJLEYD4tqF/?node-id=2430-30692)
- **Figma, the design team's original screens:** [Claude Web Dev](https://www.figma.com/design/y7AcjDS8aoiACJLEYD4tqF/?node-id=2401-2) (Home, Schedule, Team, Gallery)

Pictures of every page design, the pop-up card, the lettering and the artwork are saved in [`docs/figma`](figma/README.md).

What a link opens depends on the Figma file's sharing setting. Ask the design team if you can't get in.

Figma is the source for artwork, lettering, colours and the list of pages. The site is **not** a frame-by-frame copy of it. Where the two differ, the live site and this guide win.

Reference shots of the approved look are in [`docs/reference`](reference):

| Shot | What to notice |
| --- | --- |
| [home-sunset.jpg](reference/home-sunset.jpg) | The opening: painted sky, rooftops, wordmark, nothing else fighting for attention |
| [home-night.jpg](reference/home-night.jpg) | The same scene after scrolling: night, lanterns, invitation and countdown |
| [events-walk.jpg](reference/events-walk.jpg) | Jharokha windows, one per event category |
| [popup-card.jpg](reference/popup-card.jpg) | The "All pages" pop-up card |
| [page-red.jpg](reference/page-red.jpg) | Schedule, a red page |
| [page-plum.jpg](reference/page-plum.jpg) | Team, a plum page |
| [page-indigo.jpg](reference/page-indigo.jpg) | Campus Map, an indigo page |

## The idea

Odyssey'27 is the biggest wedding of the season. The campus is the venue, and everyone who comes is family. Every page is part of that wedding: passes are invitations, donations are shagun, the treasure hunt is the stolen juti, the team is the family.

Home opens in morning light. The welcome fills a viewport, with sandstone-tinted rooftops behind its textured paper. The peacock and the ornamental elephant face flank the welcome. About carries that paper into the next section with a stronger grain and printed lace at the edges. The painted sunset frames Events. Past Editions places archive photos in two full-width, overlapping film strips beside a brass camera illustration. Wine-coloured brocade flows into a warm dusk sky behind the directory.

The audience is 18 to 25. The aim is a fest site that stands beside the best college fests in the country: confident and fun, never a template and never childish.

## Colour

The variables are at the top of `src/app/globals.css`. Use the variable, not the hex.

| Variable | Hex | Use |
| --- | --- | --- |
| `--cream` | `#fbe8cf` | Text on dark, main cards, main button |
| `--ivory` | `#fff3dc` | Titles and the menu |
| `--field` | `#fff7ea` | Form fields on cream |
| `--ink` | `#5d1004` | Maroon: all text on cream or gold, maroon cards |
| `--gold` | `#f0a93b` | Marigold accents, small headings on dark, gold cards |
| `--rani` | `#a6133a` | Pink-red cards, big numbers, errors |
| `--night` | `#2a1650` | Deep purple cards, labels, page base |
| `--indigo` | `#302849` | Quieter dark cards, the "All pages" button |
| `--lilac` | `#e5d6f2` | Footer text |

Pairs that are easy to read, with contrast ratios:

- Cream on maroon 11.4, on night 13.2, on indigo 11.5, on rani 6.3
- Maroon on gold 6.8, gold on night 7.9, rani on field 7.1

Pairs to avoid for text: gold on cream (1.7), rani on night (2.1), and gold on rani below large sizes (3.8).

There is no pure black, grey or white surface. White appears only as a hover state on light buttons.

### Page tints

Each event category has its own colour, `tone` in `src/content/functions.ts`, used on its gate and its schedule cards. The gate pictures are `public/img/gate-*.webp`.

Every page except Home uses `<Page tint="...">`, which brings the painted sky, mandala lines, rosettes and rooftops.

| Tint | Feels like | Pages |
| --- | --- | --- |
| `red` | Late sunset, ceremony | Events and single events, Team, About, Announcements, Schedule, Competitions, Guests, Passes, My Passes, Guestbook, Merchandise, Campus Ambassador, Shagun, Emergency, Refunds |
| `plum` | Dusk, people and memories | Past Editions, Gallery, Workshops, Travel, Photo Booth, Leaderboard, Sponsors, Press, Feedback, Lost & Found, Code of Conduct, Privacy |
| `indigo` | Night, going places | Artists, Aftermovies, My Registrations, Accommodation, Map, Treasure Hunt, Live Updates, Sponsor Odyssey, Contact, FAQs, Terms |

A new page takes one of these three. Don't add a fourth.

## Type

| Voice | What it is | Where |
| --- | --- | --- |
| Odyssey lettering | The team's Devanagari-style letters, drawn as outlines by `<Word>` and `<Heading>` | Page titles and section titles only |
| DM Sans | Self-hosted | Everything you read: text, buttons, forms, names, numbers |
| Caveat | Self-hosted, handwriting | Only where someone "wrote" it, such as guestbook notes |
| The Band Baaja Odyssey wordmark | `<Wordmark>` | Home opening, menu, footer. Don't retype it in another font |

- The letters **j, x and z and all numbers were never drawn**. A title that uses one is set whole in DM Sans. Never mix the two in one title.
- Names of events, passes, places and cards use `<Name>`, which is always DM Sans, so a list never mixes the two voices.
- Titles are written in lower case in the code. Use the lettering for short titles only, not sentences or buttons.
- Common sizes: page title 9rem, section title 5rem (7rem on Home), big line 2.5rem, text 1.5rem. Keep running text at 1.2rem or more.
- Headings are bold with slightly tight spacing. No all-caps labels above headings.

## Layout

- **1rem is 16px on a 1920px-wide window and shrinks with the window** (`html { font-size: clamp(11.5px, .8333vw, 21px) }`), so a laptop keeps the proportions of the design. Size things in `rem`, never `px`, apart from hairlines.
- `.wrap` sets the page width and `--gutter` the side space. `.section` sets the space between sections.
- Laptop first. Check 1280×720, 1440×810 and 2560×1440.
- Below 860px, layouts use one column and the Menu button opens the pop-up card. On wider screens, the footer provides access to the card. Set navigation links in DM Sans at weight 580. Use sand for hover and the current page. Keep the drawn Odyssey lettering for the welcome line. Keep the wordmark alone in the header. Check 390×844 too. No page may scroll sideways.
- Lay a page out around what it holds. The schedule is a list by time, the team is a wall of portraits, travel is a route. Don't turn every page into the same grid of cards.

## Pieces to reuse

| Need | Use |
| --- | --- |
| Page background | `<Page tint>` |
| Page title, intro, side artwork | `<PageHead title sub flank>`; `flank` is `elephants` or `baraat` |
| Section title | `<Heading text>` |
| Picture in a gate | `<Arch src tone>`; `tone` is `purple` or an event category slug |
| Name of an event, pass or card | `<Name text>` |
| Cards | `.card` with `.cream .maroon .gold .night .indigo .rani` |
| Buttons | `.btn` with `.btn-cream .btn-maroon .btn-gold .btn-rani .btn-line` |
| Filters | `<Filters>` and `.pill` |
| Forms | `<DemoForm>` in `Form.tsx`; fields, errors and the demo message are built in |
| Anything unconfirmed | `<Draft>` |

- One main button per view, usually cream on dark or maroon on cream.
- Buttons and filters are full pills. Cards have 1.75rem corners. Photos sit in a stamp edge or an arch.
- Mix card colours along a page. Don't make a row where every card is a different colour just for variety.
- No soft grey drop shadows, glass panels, glows or gradient text.

## Artwork

All of it is in `public/img`: rooftops, sky, mandala, rosettes, arch, elephants, baraat, dancer, band, folk figures, umbrellas, juti and emblem.

- Use the team's artwork. Don't add stock pictures, icon packs, emoji or art in another style.
- Line icons are drawn inline: rounded ends, `currentColor`, stroke about 2.4 on a 24 box.
- Never show a picture larger than its real size. Check on a high-resolution screen. The past-edition photos are small, so keep them small until the team has the originals.
- Cutouts need clean edges. If a figure has a halo or a cropped limb, fix the file or leave it out.
- The seven event pictures were made with an image generator in the site's sunset style. Each has a small sparkle mark near the lower right. Don't edit it out.
- New event pictures: painted, sunset orange, maroon, marigold and deep purple, 3:4, with the subject clear of the bottom third, where the title sits.

## Words

- Write like a friend at the wedding: short, warm, a little cheeky. "Get in, get around, stay over."
- Say plainly what happens. The wedding joke comes second to the information on passes, travel, rules and emergency pages.
- Sentence case. Plain labels such as "See all events" and "Register".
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
- [ ] `npm run typecheck` and `npm run build` pass

## Landing page

Clouds part over the wordmark and a warm sunrise behind the rooftops. The pass invitation opens from the date line. The pass opens sideways like a book, with a gold mandap and wordmark beside the paper page. Keep the peacocks clear of the date, venue and pass link. The countdown uses three compact brocade pennants with gold loops on a wedding toran. Each ends in the same tassel as the navigation cord. A tassel hangs from each side of the navigation on a gold mount and stitched cord. About leads into the potli. The Joote Churana title uses a serif and the hidden-shoe hunt is unassisted. Guests can browse events, the photo album and the six-room invitation in order. Give each spread one main illustration. Use paper texture and the central crease for depth. Keep the paper clear around links.
