import type { Metadata } from "next";
import Link from "next/link";
import { Page, PageHead } from "@/components/Page";
import { terms } from "@/content/help";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function Terms() {
  return (
    <Page tint="indigo">
      <PageHead title="terms" flank="elephants" sub="The rules for passes, payments and refunds." />
      <div className="wrap g2 grid">{terms.map((item) => <section key={item.title} className="card cream"><h2 className="big">{item.title}</h2><p><strong className="accent">To be written by the organising team:</strong> {item.text}</p></section>)}</div>
      <div className="wrap btns top-gap"><Link className="btn btn-cream" href="/refunds">Refund policy</Link><Link className="btn btn-line" href="/privacy">Privacy policy</Link></div>
    </Page>
  );
}
