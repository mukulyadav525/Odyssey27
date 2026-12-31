import type { Metadata } from "next";
import { SiteForm } from "@/components/Form";
import { Heading } from "@/components/Heading";
import { Arch, Page } from "@/components/Page";
import { CopyParagraph, Logos, Swatches } from "@/components/pages/festival/PressKit";
import { Word } from "@/components/Word";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Media & Press" };

export default function Press() {
  return (
    <Page tint="plum">
      <div className="wrap press-top">
        <div className="stack">
          <h1 className="page-title"><Word text="media and press" /></h1>
          <p className="big press-ask">Press materials and accreditation requests.</p>
          <p>Student journalists, bloggers, photographers and newsrooms can request a press pass.</p>
          <a className="btn btn-gold" href="#press-pass">Request a press pass</a>
        </div>
        <div className="lanyard" aria-hidden>
          <svg viewBox="0 0 200 320"><path d="M20 0L92 300M180 0L108 300" /><rect x="84" y="292" width="32" height="28" rx="5" /></svg>
          <div className="cream"><b><Word text="press" still /></b><Arch src="/img/roofs.webp" /><p>Your name</p><span>Your publication</span><small>{site.dates}</small></div>
        </div>
      </div>
      <CopyParagraph />
      <section className="wrap section">
        <Heading text="the press kit" />
        <Logos />
        <Swatches />
      </section>
      <section id="press-pass" className="wrap ticket cream">
        <div className="ticket-side stack"><Heading text="press pass" /><p>Tell us who you write or shoot for.</p></div>
        <div className="ticket-main"><SiteForm id="press" visitorForm="press-requests" button="Request a press pass" note="The team will email you with a decision." fields={[
          { name: "name", label: "Your name", placeholder: "Full name", maxLength: 120 }, { name: "publication", label: "Publication", placeholder: "Paper, channel or page", maxLength: 200 },
          { name: "email", label: "Email address", type: "email", placeholder: "you@example.com", maxLength: 254 }, { name: "link", label: "Link to your work", placeholder: "https://", optional: true, maxLength: 2048 },
        ]} /></div>
      </section>
    </Page>
  );
}
