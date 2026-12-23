# Working on Band Baaja Odyssey

For anyone changing this site, person or AI assistant. Read these first and keep to them:

- [docs/DESIGN.md](docs/DESIGN.md): theme, colours, type, layout, pieces to reuse, wording, Figma links
- [docs/MOTION.md](docs/MOTION.md): animation rules and where each movement lives
- [docs/DECISIONS.md](docs/DECISIONS.md): what was decided, what was tried and dropped, what must stay private

The short version:

- Use the colour variables, the three page tints and the existing components. Don't add a new style, font, icon pack or UI kit.
- Use the team's artwork in `public/img`. Wording lives in `src/content`.
- Animate only transform, opacity and clip-path, with ease-out entrances. Support reduced motion.
- Don't invent facts. Mark anything unconfirmed with `<Draft>`.
- The repository is public. Keep budgets, prize splits, personal numbers and internal notes out of it.
- `main` must always build: run `npm test` before pushing. It builds the site, checks the types, then checks links, pictures, the page list, event times and the entrance lists.
- When a design decision changes, update the docs in the same commit.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
