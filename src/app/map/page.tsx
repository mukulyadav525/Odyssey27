import type { Metadata } from "next";
import { Draft, Page, PageHead } from "@/components/Page";
import { CampusMap } from "@/components/pages/CampusMap";

export const metadata: Metadata = { title: "Campus Map" };

export default function MapPage() {
  return (
    <Page tint="indigo">
      <PageHead title="campus map" sub="Every venue, every stall, one walk. Tap a stop to see what’s on." />
      <CampusMap />
      <div className="wrap"><Draft>Building positions are a sketch. Check them against the official campus plan before launch.</Draft></div>
    </Page>
  );
}
