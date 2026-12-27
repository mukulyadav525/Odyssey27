// Checks the built site before a push. Run it with `npm test`, which makes a fresh build first.
// It reads files only: no server, no browser. Layout, movement and the 3D scenes still need a look by eye.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { registerHooks } from "node:module";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

// The site's own files leave ".ts" off their imports. Node needs it, so it is added here.
registerHooks({
  resolve: (name, context, next) => next(/^\.{1,2}\//.test(name) && !/\.\w+$/.test(name) ? `${name}.ts` : name, context),
});
const { events } = await import("../src/content/events.ts");
const { categories } = await import("../src/content/functions.ts");
const { rooms } = await import("../src/content/site.ts");

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const BUILT = join(ROOT, ".next/server/app");
const read = (...path) => readFileSync(join(ROOT, ...path), "utf8");
const filesIn = (folder) => readdirSync(folder, { recursive: true }).map((file) => file.replaceAll("\\", "/"));

if (!existsSync(BUILT)) throw new Error("There is no build to check. Run `npm test`, which builds the site first.");

/** Address of each built page, with its HTML. */
const pages = new Map(
  filesIn(BUILT)
    .filter((file) => file.endsWith(".html"))
    .map((file) => [`/${file.slice(0, -".html".length)}`.replace(/^\/index$/, "/"), readFileSync(join(BUILT, file), "utf8")]),
);

/** Every page with a fixed address, including any that is not built ahead of time. */
const routes = Object.entries(JSON.parse(read(".next/app-path-routes-manifest.json")))
  .filter(([file, address]) => file.endsWith("/page") && !address.includes("[") && !address.startsWith("/_"))
  .map(([, address]) => address);

/** Event pages are made when someone asks for one, so they are not in the build. These are the addresses that exist. */
const eventPages = new Set([...categories, ...events].map(({ slug }) => `/events/${slug}`));

/** Pages that stay out of the menu on purpose: the staff panel, and the page that newsletter emails link to. */
const UNLISTED = ["/mvp", "/unsubscribe"];

// Names as git has them. Windows opens Dancer.webp when asked for dancer.webp; the web host will not.
const inGit = new Set(
  execFileSync("git", ["ls-files", "-z", "public"], { cwd: ROOT, encoding: "utf8" })
    .split("\0")
    .filter(Boolean)
    .map((file) => file.slice("public".length)),
);

const none = (problems, title) => assert.ok(problems.size === 0, `${title}\n  ${[...problems].join("\n  ")}`);

test("the build has pages to check", () => {
  assert.ok(pages.has("/"), "Home was not found in the build");
  assert.ok(routes.includes("/"), "Home was not found in the list of routes");
});

test("every link inside the site leads somewhere", () => {
  const ids = new Map([...pages].map(([address, html]) => [address, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]))]));
  const problems = new Set();
  let links = 0;
  for (const [page, html] of pages) {
    for (const [, href] of html.replace(/<script\b[\s\S]*?<\/script>/g, "").matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
      if (!/^(#|\/(?!\/))/.test(href)) continue;
      links++;
      const [address, section] = href.split("#");
      const target = address.split("?")[0] || page;
      if (!pages.has(target) && !routes.includes(target) && !eventPages.has(target) && !inGit.has(target)) problems.add(`${page} links to ${href}, and there is no such page`);
      else if (section && ids.has(target) && !ids.get(target).has(section)) problems.add(`${page} links to ${href}, and that page has no "${section}" section`);
    }
  }
  assert.ok(links > 0, "No links were found, so this check needs fixing");
  none(problems, "Broken links:");
});

test("every picture exists, is in git and is spelled the same", () => {
  const PICTURE = /\/img\/[^"'`()<>\\?#&\s]+/g;
  const used = new Map();
  const note = (text, where) => { for (const [picture] of text.matchAll(PICTURE)) if (!picture.includes("$") && !used.has(picture)) used.set(picture, where); };

  // The source has the pictures used by styles and 3D scenes. The built pages have the names put together as they are drawn.
  for (const file of filesIn(join(ROOT, "src")).filter((name) => /\.(tsx?|css)$/.test(name))) {
    note(read("src", file).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, ""), `src/${file}`);
  }
  for (const [page, html] of pages) note(html, `the page ${page}`);

  const problems = new Set();
  for (const [picture, where] of used) {
    if (inGit.has(picture) && existsSync(join(ROOT, "public", picture))) continue;
    const near = [...inGit].find((name) => name.toLowerCase() === picture.toLowerCase());
    const why = inGit.has(picture) ? "has been deleted" : near ? `is named ${near} in git` : existsSync(join(ROOT, "public", picture)) ? "has not been added to git" : "does not exist";
    problems.add(`public${picture} ${why} (used in ${where})`);
  }
  assert.ok(used.size > 0, "No pictures were found, so this check needs fixing");
  none(problems, "Pictures that will not show:");
});

test("the menu and the site have the same pages", () => {
  const card = new Set(rooms.flatMap((room) => room.pages.map((page) => page.href)));
  const problems = new Set();
  for (const address of routes) if (!card.has(address) && !UNLISTED.includes(address)) problems.add(`${address} is a page but is not in the menu. Add it to rooms in src/content/site.ts`);
  for (const address of card) if (!routes.includes(address)) problems.add(`${address} is in the menu but is not a page`);
  none(problems, "Pages that do not match:");
});

test("every event has its own address", () => {
  const seen = new Map();
  const problems = new Set();
  // Categories and events share /events/..., so they must not share a slug either.
  for (const { slug, name } of [...categories, ...events]) {
    if (seen.has(slug)) problems.add(`"${name}" and "${seen.get(slug)}" both use /events/${slug}`);
    seen.set(slug, name);
  }
  none(problems, "Shared addresses:");
});

test("every event time can be read and ends after it starts", () => {
  /** Minutes into the day, or null if the time is not written like "10:30 am". */
  const minutes = (time) => {
    const [, hour, half = "0", part] = /^(\d+)(?::(\d\d))? (am|pm)$/.exec(time) ?? [];
    if (!part || hour < 1 || hour > 12 || half > 59) return null;
    return (Number(hour) % 12) * 60 + Number(half) + (part === "pm" ? 720 : 0);
  };
  const problems = new Set();
  for (const { name, sessions } of events) {
    if (sessions.length === 0) problems.add(`${name} has no day or time`);
    for (const { from, to } of sessions) {
      const start = minutes(from);
      const end = to === "12 am" ? 24 * 60 : minutes(to);
      if (start === null) problems.add(`${name}: "${from}" is not a time like "10:30 am"`);
      if (end === null) problems.add(`${name}: "${to}" is not a time like "10:30 am"`);
      if (start !== null && end !== null && end <= start) problems.add(`${name} runs from ${from} to ${to}`);
    }
  }
  none(problems, "Event times to fix in src/content/events.ts:");
});

test("Entrances.tsx and motion.css list the same pieces", () => {
  const script = read("src/components/Entrances.tsx").match(/const PIECES = "([^"]+)"/)?.[1];
  const styles = read("src/app/motion.css").match(/main:not\(\.calm\) :is\((.+?)\):not\(\[data-seen\]/)?.[1];
  assert.ok(script, "PIECES was not found in Entrances.tsx, so this check needs fixing");
  assert.ok(styles, "The matching list was not found in motion.css, so this check needs fixing");
  const inScript = new Set(script.split(", "));
  const inStyles = new Set(styles.split(", "));
  const problems = new Set();
  for (const piece of inStyles) if (!inScript.has(piece)) problems.add(`${piece} is only in motion.css, so it stays hidden`);
  for (const piece of inScript) if (!inStyles.has(piece)) problems.add(`${piece} is only in Entrances.tsx, so it shows before its entrance`);
  none(problems, "Lists that do not match:");
});
