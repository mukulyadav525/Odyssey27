import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/components/Shell";
import "./globals.css";
import "./home.css";
import "./pages.css";
import "./motion.css";

export const metadata: Metadata = {
  title: { default: "Band Baaja Odyssey | IIIT-Delhi", template: "%s | Odyssey’27" },
  description: "IIIT-Delhi’s annual cultural festival returns as the biggest wedding of the season. Two days, over 50 events. Dates revealing soon.",
  icons: { icon: "/img/odyssey-logo.webp" },
};

export const viewport: Viewport = { themeColor: "#2a1650" };

/** Covers the page until its pictures are in, and never for longer than four seconds. */
const WAIT = `(function(c){c.add("waiting");function go(){c.remove("waiting")}addEventListener("load",go);setTimeout(go,4000)})(document.documentElement.classList)`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: WAIT }} />
        <div className="loader" aria-hidden="true"><img src="/img/odyssey-logo.webp" alt="" /><p>The baraat is on its way</p></div>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
