import type { Metadata } from "next";
import Link from "next/link";
import { Draft, Page, PageHead } from "@/components/Page";
import { refunds, refundSteps } from "@/content/help";

export const metadata: Metadata = { title: "Refund Policy" };

export default function Refunds() {
  return (
    <Page tint="red">
      <PageHead title="refunds" flank="baraat" sub="Weddings get called off. Here’s what happens to your money." />
      <div className="wrap refund-list">{refunds.map((item) => <section key={item.title} className="cream"><h2 className="big">{item.title}</h2><p>{item.text}</p><p className="tag">{item.rule}</p></section>)}</div>
      <section className="wrap card maroon strip top-gap"><div><h2 className="big">How to ask</h2><ol className="numbered gold-n">{refundSteps.map((step) => <li key={step}>{step}</li>)}</ol></div><Link className="btn btn-gold" href="/my-passes">Go to My Passes</Link></section>
      <div className="wrap"><Draft>Draft. The treasurer needs to set the dates and amounts.</Draft></div>
    </Page>
  );
}
