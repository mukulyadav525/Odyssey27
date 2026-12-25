// Runs after the static build: node deploy/direct-links.mjs out
//
// The college web server answers every address that isn't a file with the Home
// page, so opening or refreshing /team/ would show Home. We can't change its
// settings, so the pages sort it out: Home sends the visitor on to
// /team/index.html, which is a file, and that page puts /team/ back in the
// address bar before anything else runs. On a server that already opens
// /team/ correctly, none of this has any effect.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const out = process.argv[2];
if (!out) throw new Error("give the folder of the finished site");

// The script removes itself so React finds the page as it was built.
const tidy = `if(/\\/index\\.html$/.test(p))history.replaceState(null,"",p.slice(0,-10)+l.search+l.hash);`;
const page = `(function(){document.currentScript.remove();var l=location,p=l.pathname;${tidy}})()`;
const home = `(function(){document.currentScript.remove();var l=location,p=l.pathname;if(p!=="/"&&p!=="/index.html"){document.documentElement.style.visibility="hidden";l.replace(/\\/index\\.html$/.test(p)?"/404.html":p.replace(/\\/+$/,"")+"/index.html"+l.search+l.hash);return}${tidy}})()`;

const files = (await readdir(out, { recursive: true })).filter((file) => file === "index.html" || file.endsWith("/index.html"));
if (!files.includes("index.html")) throw new Error(`no index.html in ${out}`);

for (const file of files) {
  const path = join(out, file);
  const html = await readFile(path, "utf8");
  if (!html.includes("<head>")) throw new Error(`no <head> in ${file}`);
  await writeFile(path, html.replace("<head>", () => `<head><script>${file === "index.html" ? home : page}</script>`));
}
console.log(`Direct links added to ${files.length} pages`);
