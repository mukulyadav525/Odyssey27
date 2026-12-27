import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { FaqList } from "@/components/pages/FaqList";

export const metadata: Metadata = { title: "FAQs" };

export default function Faqs() {
  return (
    <Page tint="indigo">
      <PageHead title="faqs" flank="elephants" sub="The questions your aunty will ask, answered before she does." />
      <FaqList />
    </Page>
  );
}
