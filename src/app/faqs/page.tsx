import type { Metadata } from "next";
import Link from "next/link";
import { Draft, Page, PageHead } from "@/components/Page";
import { FaqList } from "@/components/pages/FaqList";

export const metadata: Metadata = { title: "FAQs" };

export default function Faqs() {
  return (
    <Page tint="indigo">
      <PageHead title="questions" sub="The ones your aunty will ask, answered before she does." />
      <FaqList />
      <div className="wrap"><Draft>Some answers depend on pass and entry rules from the team.</Draft></div>
      <section className="wrap card gold strip top-gap"><div><h2 className="big">Still have a question?</h2><p>Write to the team. A real person reads it.</p></div><Link className="btn btn-maroon" href="/contact">Ask us</Link></section>
    </Page>
  );
}
