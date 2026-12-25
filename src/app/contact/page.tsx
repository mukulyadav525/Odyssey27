import type { Metadata } from "next";
import Link from "next/link";
import { DemoForm } from "@/components/Form";
import { Heading } from "@/components/Heading";
import { Name } from "@/components/Name";
import { Page, PageHead } from "@/components/Page";
import { Accordion } from "@/components/pages/Accordion";
import { Word } from "@/components/Word";
import { routes } from "@/content/getting-here";
import { contact, faqs } from "@/content/help";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Contact Us" };

export default function Contact() {
  const road = routes.find((route) => route.from === "road");
  return (
    <Page tint="indigo">
      <PageHead title="contact us" flank="elephants" />
      <section className="wrap">
        <Heading text="quick answers" />
        <Accordion items={[0, 3, 1, 8, 5].map((i) => faqs[i])} />
        <div className="btns top-gap"><Link className="btn btn-line" href="/faqs">All FAQs</Link><Link className="btn btn-line" href="/emergency">Emergency contacts</Link></div>
      </section>
      <section className="wrap ticket cream top-gap">
        <div className="ticket-side stack hello">
          <h2 className="heading"><Word text="say hello" still /></h2>
          <p>Questions about events, passes or your visit? Write to us and the organising team will reply.</p>
          <p className="mid"><a href={`mailto:${site.email}`}>{site.email}</a></p>
          <p>{contact.address.map((line) => <span key={line}>{line}<br /></span>)}</p>
          <p className="social">{contact.social.map((item) => item.href ? <a key={item.name} href={item.href} target="_blank" rel="noreferrer">{item.name}</a> : <span key={item.name} title="Link to be added">{item.name}</span>)}</p>
        </div>
        <div className="ticket-main"><DemoForm id="contact" button="Send message" fields={[
          { name: "name", label: "Your name", placeholder: "Full name" }, { name: "email", label: "Email address", type: "email", placeholder: "you@example.com" },
          { name: "topic", label: "What is it about?", type: "chips", options: contact.topics }, { name: "message", label: "Message", type: "textarea", placeholder: "Tell us what you need" },
        ]} /></div>
      </section>
      <section className="wrap section">
        <Heading text="find us" />
        <div className="find">
          <iframe src="https://maps.google.com/maps?q=IIIT-Delhi%2C%20Okhla%20Phase%20III%2C%20New%20Delhi&z=16&output=embed" title="IIIT-Delhi on Google Maps" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          <div className="card maroon stack"><h3 className="big">By road</h3><p>{road?.title}</p><ol className="numbered gold-n">{road?.steps.map((step) => <li key={step}>{step}</li>)}</ol><a className="btn btn-cream" href={site.maps} target="_blank" rel="noreferrer">Open in Google Maps</a></div>
        </div>
        <div className="g2 grid top-gap">{routes.filter((route) => route.from === "airport" || route.from === "station").map((route) => <article key={route.from} className="card cream"><h3 className="heading"><Name text={`the ${route.from}`} /></h3><p className="label accent">{route.title}</p><p>{route.steps[0]}</p></article>)}</div>
      </section>
    </Page>
  );
}
