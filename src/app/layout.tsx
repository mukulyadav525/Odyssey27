import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/components/Shell";
import "./globals.css";
import "./motion.css";
import "./phone.css";

export const metadata: Metadata = {
  title: { default: "Band Baaja Odyssey | IIIT-Delhi, 30 and 31 January 2027", template: "%s | Odyssey’27" },
  description: "IIIT-Delhi’s annual cultural festival returns as the biggest wedding of the season. Two days, over 50 events, 30 and 31 January 2027.",
  icons: { icon: "/img/emblem.webp" },
};

// Classic scrollbars take room away from the page. Telling the styles how much keeps every size exact.
const SCROLLBAR = `(function(d){function s(){d.style.setProperty("--bar",innerWidth-d.clientWidth+"px")}s();addEventListener("resize",s);addEventListener("DOMContentLoaded",s);addEventListener("load",s)})(document.documentElement)`;

export const viewport: Viewport = { themeColor: "#2a1650" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: SCROLLBAR }} /></head>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
