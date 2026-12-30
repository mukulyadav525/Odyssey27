import type { NextConfig } from "next";
import { collegeSite } from "./src/lib/fest/backend";
import { getSecurityHeaders } from "./src/app/api/(common)/middleware/security-headers.middleware";

// STATIC_EXPORT=1 writes plain files to out/ for the college server (see deploy/prepare-college.mjs).
const college: NextConfig = {
  output: "export",
  trailingSlash: true,
  // The same code and schedule give the same files, so nothing is published when nothing changed.
  generateBuildId: () => process.env.GITHUB_SHA ?? "local",
};

const server: NextConfig = {
  async headers(): Promise<{ source: string; headers: { key: string; value: string }[] }[]> {
    return [
      { source: "/:path*", headers: getSecurityHeaders(false) },
      { source: "/api/:path*", headers: getSecurityHeaders(true).filter(({ key }) => key === "content-security-policy") },
      // The college server's pages read public data and send visitor forms from their own address.
      { source: "/api/v1/:path((?!control/|auth/|passes).*)", headers: [
        { key: "access-control-allow-origin", value: collegeSite },
        { key: "access-control-allow-headers", value: "content-type" },
      ] },
      { source: "/api/v1/artists/:id/photo", headers: [{ key: "cross-origin-resource-policy", value: "cross-origin" }] },
    ];
  },
};

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(process.env.STATIC_EXPORT === "1" ? college : server),
};

export default config;
