import { HiddenShoe } from "@/components/pages/ShoeGame";
import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { DaySchedule } from "@/components/pages/DaySchedule";

export const metadata: Metadata = { title: "Schedule" };

export default function Schedule() {
  return (
    <Page tint="red">
      <PageHead title="schedule" flank="elephants" sub="Two days, one very long wedding." />
      <HiddenShoe />
      <DaySchedule />
    </Page>
  );
}
