import type { NextConfig } from "next";

// STATIC_EXPORT=1 writes plain files to out/ for the college server. Other hosts build as before.
const staticExport = process.env.STATIC_EXPORT === "1";

const config: NextConfig = {
  reactStrictMode: true,
  ...(staticExport && { output: "export", trailingSlash: true }),
};

export default config;
