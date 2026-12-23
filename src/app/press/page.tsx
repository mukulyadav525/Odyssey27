import type { Metadata } from "next";
import Link from "next/link";
import { DemoForm } from "@/components/Form";
import { Heading } from "@/components/Heading";
import { Page } from "@/components/Page";
import { CopyParagraph, Logos, Swatches } from "@/components/pages/PressKit";
import { Word } from "@/components/Word";
import { Wordmark } from "@/components/Wordmark";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Media & Press" };

export default function Press() {
  return (
    <Page tint="plum">
      <div className="wrap press-top">
        <div className="stack">
          <h1 className="page-title"><Word text="media and press" /></h1>
          <p className="big">Everything you need to write about us, and a pass to come see it.</p>
          <p>Student journalists, bloggers, photographers and newsrooms are welcome. Ask for a press pass and we’ll get back to you before the fest.</p>
          <a className="btn btn-cream" href="#press-pass">Request a press pass</a>
        </div>
        <div className="lanyard" aria-hidden><i /><div className="cream"><Wordmark /><b>PRESS</b><p>Your name<br />Your publication</p><small>{site.dates}</small></div></div>
      </div>
      <CopyParagraph />
      <section className="wrap section">
        <Heading text="the press kit" />
        <Logos />
        <Swatches />
        <div className="btns top-gap"><Link className="btn btn-cream" href="/gallery">Open the photos</Link><p>Credit: Odyssey, IIIT-Delhi</p></div>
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
