import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { FeedbackForm } from "@/components/pages/FeedbackForm";

export const metadata: Metadata = { title: "Feedback" };

export default function Feedback() {
  return (
    <Page tint="plum">
      <PageHead title="feedback" flank="elephants" sub="Tell us what to keep and what to fix for next year." />
      <div className="wrap"><FeedbackForm /></div>
    </Page>
  );
}
