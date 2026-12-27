import type { Metadata } from "next";
import Link from "next/link";
import { Draft, Page, PageHead } from "@/components/Page";
import { refunds, refundSteps } from "@/content/help";

export const metadata: Metadata = { title: "Refund Policy" };

export default function Refunds() {
  return (
    <Page tint="red">
      <PageHead title="refunds" flank="elephants" sub="Weddings get called off. Here’s what happens to your money." />
      <div className="wrap g2 grid refund-list">{refunds.map((item, i) => <section key={item.title} className={`card ${["cream", "gold", "gold", "maroon"][i]}`}><h2 className="big">{item.title}</h2><p>{item.text}</p><p className="tag">{item.rule}</p></section>)}</div>
      <section className="wrap card night how-to-ask"><h2 className="big">How to ask</h2><ol>{refundSteps.map((step) => <li key={step}>{step}</li>)}</ol><Link className="btn btn-cream" href="/my-passes">Go to My Passes</Link></section>
      <div className="wrap"><Draft>Draft. The treasurer needs to set the dates and amounts.</Draft></div>
    </Page>
  );
}
