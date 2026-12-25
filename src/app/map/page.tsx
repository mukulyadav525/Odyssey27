import type { Metadata } from "next";
import { Draft, Page, PageHead } from "@/components/Page";
import { CampusMap } from "@/components/pages/CampusMap";

export const metadata: Metadata = { title: "Campus Map" };

export default function MapPage() {
  return (
    <Page tint="indigo">
      <PageHead title="campus map" sub="Every venue, every stall, one walk. Tap a stop to see what’s on." />
      <CampusMap />
      <div className="wrap"><Draft>A sketch, not to scale. The buildings follow the campus map. The spots for Sangeet Stage and Halwai Gali are still to be checked.</Draft></div>
    </Page>
  );
}
