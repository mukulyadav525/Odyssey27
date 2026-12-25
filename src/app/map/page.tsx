import type { Metadata } from "next";
import { Draft, Page, PageHead } from "@/components/Page";
import { CampusMap } from "@/components/pages/CampusMap";

export const metadata: Metadata = { title: "Campus Map" };

export default function MapPage() {
  return (
    <Page tint="indigo">
      <PageHead title="campus map" sub="Every venue, every stall, one walk. Tap a stop to see what’s on." />
      <CampusMap />
      <div className="wrap"><Draft>The order of the buildings follows the team’s campus map. Sizes and distances are a sketch.</Draft></div>
    </Page>
  );
}
