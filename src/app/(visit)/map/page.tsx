import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { CampusMap } from "@/components/pages/visit/CampusMap";

export const metadata: Metadata = { title: "Campus Map" };

export default function MapPage() {
  return (
    <Page tint="indigo">
      <PageHead title="campus map" sub="Every venue, every stall, one walk. Tap a stop to see what’s on." />
      <CampusMap />
      <p className="wrap"><small>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a></small></p>
    </Page>
  );
}
