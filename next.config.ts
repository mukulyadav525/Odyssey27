import type { NextConfig } from "next";
import { getSecurityHeaders } from "./src/app/api/(common)/middleware/security-headers.middleware";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pages that were removed. Old links land on the closest page that is left.
  async redirects() {
    return [
      { source: "/live", destination: "/announcements", permanent: false },
      { source: "/leaderboard", destination: "/campus-ambassador", permanent: false },
      { source: "/my-registrations", destination: "/my-passes", permanent: false },
    ];
  },
  async headers(): Promise<{ source: string; headers: { key: string; value: string }[] }[]> {
    return [
      { source: "/:path*", headers: getSecurityHeaders(false) },
      { source: "/api/:path*", headers: getSecurityHeaders(true).filter(({ key }) => key === "content-security-policy") },
    ];
  },
};

export default config;
