import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { FaqList } from "@/components/pages/FaqList";
import { Policies } from "@/components/pages/Policies";

export const metadata: Metadata = { title: "FAQs" };

export default function Faqs() {
  return (
    <Page tint="indigo" long>
      <PageHead title="faqs" flank="elephants" sub="The questions your aunty will ask, answered before she does."><div className="btns"><a className="btn btn-line" href="#terms">Terms</a><a className="btn btn-line" href="#privacy">Privacy policy</a><a className="btn btn-line" href="#refunds">Refund policy</a></div></PageHead>
      <FaqList />
      <Policies />
    </Page>
  );
}
