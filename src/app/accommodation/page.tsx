import type { Metadata } from "next";
import Link from "next/link";
import { SiteForm } from "@/components/Form";
import { Page, PageHead } from "@/components/Page";
import { stay } from "@/content/getting-here";

export const metadata: Metadata = { title: "Accommodation" };

export default function Accommodation() {
  return (
    <Page tint="indigo">
      <PageHead title="your stay" flank="elephants" sub="Coming from outside Delhi? Ask for a place to stay during the fest." />
      <section className="wrap ticket cream">
        <div className="ticket-side">
          <h2 className="big">Before you ask</h2>
          <dl className="before">{stay.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}</dl>
        </div>
        <div className="ticket-main">
          <SiteForm
            id="stay" visitorForm="accommodation-requests" button="Request a stay" note="We will email you if we can offer a room. Your stay is not confirmed until then."
            fields={[
              { name: "name", label: "Your name", placeholder: "Full name" },
              { name: "college", label: "College", placeholder: "Your college" },
              { name: "email", label: "Email address", type: "email", placeholder: "you@example.com" },
              { name: "phone", label: "Phone", type: "tel", placeholder: "10-digit number" },
              { name: "arriving", label: "Arriving", type: "date" },
              { name: "leaving", label: "Leaving", type: "date" },
              { name: "guests", label: "How many guests?", type: "number", placeholder: "1" },
            ]}
          />
        </div>
      </section>
      <div className="wrap top-gap"><Link className="btn btn-line" href="/travel">How to reach the campus</Link></div>
    </Page>
  );
}
