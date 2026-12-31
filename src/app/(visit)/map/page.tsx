import type { Metadata } from "next";
import { Draft, Page, PageHead } from "@/components/Page";
import { CampusMap } from "@/components/pages/visit/CampusMap";

export const metadata: Metadata = { title: "Campus Map" };

export default function MapPage() {
  return (
    <Page tint="indigo">
      <PageHead title="campus map" sub="Every venue, every stall, one walk. Tap a stop to see what’s on." />
      <CampusMap />
      <div className="wrap"><Draft>Drawn to scale from the campus map, with some building heights estimated. The spots for the Mandap and Halwai Gali are still to be checked. Map data © OpenStreetMap contributors.</Draft></div>
    </Page>
  );
}
