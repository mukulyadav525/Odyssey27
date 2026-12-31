import type { NextConfig } from "next";
import { getSecurityHeaders } from "./src/app/api/(common)/middleware/security-headers.middleware";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/live", destination: "/announcements", permanent: false },
      {
        source: "/leaderboard",
        destination: "/campus-ambassador",
        permanent: false,
      },
      {
        source: "/my-registrations",
        destination: "/my-passes",
        permanent: false,
      },
      {
        source: "/emergency",
        destination: "/contact#emergency",
        permanent: false,
      },
      { source: "/terms", destination: "/faqs#terms", permanent: false },
      { source: "/privacy", destination: "/faqs#privacy", permanent: false },
      { source: "/refunds", destination: "/faqs", permanent: false },
      {
        source: "/lost-and-found",
        destination: "/code-of-conduct#lost-and-found",
        permanent: false,
      },
      {
        source: "/feedback",
        destination: "/code-of-conduct#feedback",
        permanent: false,
      },
    ];
  },
  async headers(): Promise<
    { source: string; headers: { key: string; value: string }[] }[]
  > {
    return [
      { source: "/:path*", headers: getSecurityHeaders(false) },
      {
        source: "/vid/aftermovies/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
      {
        source: "/vid/baraat-walk/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
      {
        source: "/api/:path*",
        headers: getSecurityHeaders(true).filter(
          ({ key }) => key === "content-security-policy",
        ),
      },
    ];
  },
};

export default config;
