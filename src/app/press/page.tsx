import type { Metadata } from "next";
import { DemoForm } from "@/components/Form";
import { Heading } from "@/components/Heading";
import { Arch, Page } from "@/components/Page";
import { CopyParagraph, Logos, Swatches } from "@/components/pages/PressKit";
import { Word } from "@/components/Word";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Media & Press" };

export default function Press() {
  return (
    <Page tint="plum">
      <div className="wrap press-top">
        <div className="stack">
          <h1 className="page-title"><Word text="media and press" /></h1>
          <p className="big press-ask">Everything you need to write about us, and a pass to come see it.</p>
          <p>Student journalists, bloggers, photographers and newsrooms are welcome. Ask for a press pass and we’ll get back to you before the fest.</p>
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
        <div className="ticket-main"><DemoForm id="press" button="Request a press pass" note="We reply before the fest." fields={[
          { name: "name", label: "Your name", placeholder: "Full name" }, { name: "publication", label: "Publication", placeholder: "Paper, channel or page" },
          { name: "email", label: "Email address", type: "email", placeholder: "you@example.com" }, { name: "link", label: "A link to your work", placeholder: "Website or profile", optional: true },
        ]} /></div>
      </section>
    </Page>
  );
}
