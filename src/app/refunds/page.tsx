import type { Metadata } from "next";
import Link from "next/link";
import { Page, PageHead } from "@/components/Page";
import { refundNotice } from "@/content/help";

export const metadata: Metadata = { title: "Refund Policy" };

export default function Refunds(): React.JSX.Element {
  return <Page tint="red">
    <PageHead title="refunds" flank="elephants" sub={refundNotice} />
    <div className="wrap btns"><Link className="btn btn-cream" href="/passes">See passes</Link></div>
  </Page>;
}
