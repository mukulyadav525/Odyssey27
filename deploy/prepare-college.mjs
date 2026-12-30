// Runs before the college server build: node deploy/prepare-college.mjs
//
// The college server only shows files. This takes out what needs a running
// server (the API and the staff panel, which stay on Netlify) and lists every
// event page to write. It changes the checkout, so run it on a spare copy.
import { appendFile, readdir, rm } from "node:fs/promises";

if (process.env.STATIC_EXPORT !== "1" || !process.env.NEXT_PUBLIC_BACKEND_URL) {
  throw new Error("set STATIC_EXPORT=1 and NEXT_PUBLIC_BACKEND_URL");
}

const routes = (await readdir("src/app/api", { recursive: true })).filter((file) => file.endsWith("route.ts"));
for (const file of routes) await rm(`src/app/api/${file}`);
for (const path of ["src/app/mvp", "src/instrumentation.ts"]) await rm(path, { recursive: true });

await appendFile("src/app/events/[slug]/page.tsx", `
export const dynamicParams = false;

export async function generateStaticParams() {
  return [...categories, ...(await publicSchedule() ?? [])].map(({ slug }) => ({ slug }));
}
`)
