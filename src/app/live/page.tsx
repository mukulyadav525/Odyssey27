import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { FestivalNotices } from "@/components/pages/FestivalUpdates";

export const metadata: Metadata = { title: "Live Updates" };

export default function Live() {
  return <Page tint="indigo">
    <PageHead title="live updates" align="left" />
    <FestivalNotices />
  </Page>;
}
