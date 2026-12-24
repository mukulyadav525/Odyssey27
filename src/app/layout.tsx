import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/components/Shell";
import "./globals.css";
import "./home.css";
import "./pages.css";
import "./motion.css";

export const metadata: Metadata = {
  title: { default: "Band Baaja Odyssey | IIIT-Delhi, 30 and 31 January 2027", template: "%s | Odyssey’27" },
  description: "IIIT-Delhi’s annual cultural festival returns as the biggest wedding of the season. Two days, over 50 events, 30 and 31 January 2027.",
  icons: { icon: "/img/odyssey-logo.webp" },
};

export const viewport: Viewport = { themeColor: "#2a1650" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
