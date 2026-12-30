import type { NextConfig } from "next";
import { collegeSite } from "./src/lib/fest/backend";

// STATIC_EXPORT=1 writes plain files to out/ for the college server (see deploy/prepare-college.mjs).
const college: NextConfig = {
  output: "export",
  trailingSlash: true,
  // The same code and schedule give the same files, so nothing is published when nothing changed.
  generateBuildId: () => process.env.GITHUB_SHA ?? "local",
};

const backend: NextConfig = {
  headers: async () => [{
    source: "/api/v1/:path((?!control/).*)",
    headers: [
      { key: "Access-Control-Allow-Origin", value: collegeSite },
      { key: "Access-Control-Allow-Headers", value: "Content-Type" },
    ],
  }],
};

const config: NextConfig = {
  reactStrictMode: true,
  ...(process.env.STATIC_EXPORT === "1" ? college : backend),
};

export default config;
