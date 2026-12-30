# Band Baaja Odyssey

The website for Odyssey'27, IIIT-Delhi's cultural festival. Next.js, TypeScript and plain CSS. Built for laptops first; it also works on phones.

## Design and decisions

Read these before changing how anything looks, so the site stays consistent:

- [Design guide](docs/DESIGN.md): theme, colours, type, layout, components, wording
- [Motion guide](docs/MOTION.md): how things move and where the code is
- [Decisions](docs/DECISIONS.md): what was chosen, what was dropped and why
- [Figma file](https://www.figma.com/design/y7AcjDS8aoiACJLEYD4tqF/?node-id=2430-30692)
- [Figma exports](docs/figma/README.md): pictures of every page design, the lettering and the artwork

`AGENTS.md` and `CLAUDE.md` give AI coding tools the same rules.

## Run it

```
bun install
bun run dev
```

Then open http://localhost:3000. `bun run build` makes the production version and `bun run typecheck` checks the types.

## Change the words

All the wording lives in `src/content`, one file per section:

| File | Pages |
| --- | --- |
| `site.ts` | Dates, email, menu, footer and the pop-up card |
| `fest.ts` | Home, About, Past Editions, Aftermovies, Gallery, Announcements |
| `events.ts` | Every event with its day, time, venue, club and prize pool: Schedule, Events, Competitions, Map |
| `functions.ts` | Event categories, Workshops, Artists, Guests |
| `getting-here.ts` | Passes, My Passes, Accommodation, Travel, Map |
| `play.ts` | Guestbook, Merchandise |
| `family.ts` | Team, Ambassador, Sponsors, Press, Shagun |
| `help.ts` | Contact, FAQs, Feedback, Lost & Found, Emergency and the policies |

## Movement

- `src/components/home/hero-scene.ts` is the 3D opening of Home, where sunset turns to night and the lanterns rise. `campus-scene.ts` is the 3D map.
- `src/app/motion.css` holds the entrances, hover effects and scroll effects. `Entrances.tsx` decides when they start; its list of pieces must match the one in `motion.css`.
- `Motion.tsx` has the arch that opens between pages, the cards that lean towards the pointer and the petals.
- A visitor whose computer asks for reduced motion sees a still site.

## Change the pictures

Pictures are in `public/img`. Keep the file name to replace one everywhere. Team photos and sponsor logos are added in `family.ts`.

## The titles

Titles are drawn from outlines of the team's lettering (`src/lib/glyphs.ts`), so no font file is needed. The letters j, x and z and the numbers were never drawn. A title that uses one is set in DM Sans.

## Deploy the site

### The college server

odyssey.iiitd.edu.in runs the whole app on the college server. Every five minutes, cron runs a copy of [deploy/update.sh](deploy/update.sh). When `main` has changed, the server builds it, tries it on a second port and then switches to it. If the build fails, the last working version stays up. The settings live in `~/odyssey-app/env` on the server, never in git. The log is `~/odyssey-app/update.log`. A change to `deploy/update.sh` must be copied to the server by hand. The web server part is in [deploy/nginx-odyssey.conf](deploy/nginx-odyssey.conf).

### Any other host

Deploy a Next.js runtime with `bun run build` and `bun run start`.

## Contact email

Set `W3FORM_KEY` before building the site. Use the Web3Forms access key for the marketing inbox. The Contact page passes this public key to the browser, which submits the form directly to Web3Forms. The visitor's email is used as Reply-To. Submissions go to the inbox without a Turso write. After deploying, enable hCaptcha in the form settings in Web3Forms so the provider requires a valid challenge. The Contact page uses the Web3Forms free-plan site key. See [hCaptcha setup](https://docs.web3forms.com/getting-started/customizations/spam-protection/hcaptcha) and [Web3Forms setup](https://docs.web3forms.com/getting-started/installation).

## Newsletter

See [Newsletter setup](docs/NEWSLETTER-SETUP.md).

## Visitor submissions

After you create the submissions tables, run [the feedback ratings migration](deploy/turso/002-feedback-ratings.sql) in the Turso SQL editor. Run [the press requests migration](deploy/turso/003-press-requests.sql) before opening press applications. Use the same database as the schedule.

Open **Submissions** in `/mvp` to review accommodation requests, ambassador applications, press requests, lost reports and feedback. Use the visitor’s email address to reply to requests and reports. New feedback is anonymous. Its rating report includes all responses in the selected date range. Staff publish found items from this panel and mark them as returned after pickup.

## Sign-in and staff access

Users sign in with Google. Apply the user and staff audit schema SQL manually in Turso before you deploy. The site adds the `pass_type` column to `users` by itself.

| Server setting | Value |
| --- | --- |
| `PASSES_ORIGIN` | Public HTTPS origin, with no path or trailing slash |
| `PASSES_GOOGLE_CLIENT_ID` and `PASSES_GOOGLE_CLIENT_SECRET` | Google OAuth web client credentials |

Add `/api/v1/auth/google/callback` to the public origin and register that URL with Google. Google sign-in is available to any email domain. The app uses the email verification claim in the Google sign-in response.

Ask staff to open `/api/v1/auth/google?next=mvp` on the site. A new account starts with the `user` role. After the first admin signs in, set that account to `admin` in Turso. Use **Staff access** in `/mvp` to assign the other roles.

| Role | Staff panel access |
| --- | --- |
| `user` | Returns to the landing page |
| `admin` | All sections, including staff access and the audit log |
| `events` | Schedule, artists and notices |
| `marketing` | Notices and newsletter |

Each device has its own session. Signing out ends that device’s session. The audit log records the staff email, role, request, result and time. Changes and their audit entries commit together.

## Database connections

Local database files use WAL, a five-second busy timeout, and one app writer at a time. The libSQL driver enables foreign keys on local connections. Writes use `BEGIN IMMEDIATE`. Turso manages the hosted database’s settings. Use the SQLite backup API or `.backup` for a local database that is open.

## Festival passes

Pass decisions appear in **My Passes**. In **Passes** in `/mvp`, set capacity before opening registration. Set the pass end time in IST. Applications, approvals, and gate verification respect this time. Test Google sign-in and a camera scan on the deployed HTTPS site before opening registration.

Manage the 30-day pass data cleanup manually. Personal pass data becomes restricted 30 days after the end time. Use **Clear pass data** under **Registration** in the Passes tab to clear pass records and guest accounts. The reset pauses registration and keeps capacity, the end time, staff accounts, and the staff audit log. Include personal records, saved CSV copies, and backups in the cleanup plan.

## Not connected yet

- Other forms check their fields, then say that nothing was sent. The place to connect a service is `submit` in `src/components/Form.tsx`.
- Payments are out of scope for the free pass.
- Guestbook notes are kept only in the browser that wrote them. Booth photos stay in the browser.
- Anything labelled draft or sample on a page needs the team's facts.
