import { ENV } from "@/app/api/(common)/config/env.config";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteForm } from "@/components/Form";
import { Heading } from "@/components/Heading";
import { Page, PageHead } from "@/components/Page";
import { Accordion } from "@/components/pages/festival/Accordion";
import { CampusDirections } from "@/components/pages/visit/CampusDirections";
import { Emergency } from "@/components/pages/festival/Emergency";
import { Word } from "@/components/Word";
import { routes } from "@/content/getting-here";
import { contact, faqs } from "@/content/help";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Contact Us" };

export default function Contact() {
  const road = routes.find((route) => route.from === "road");
  return (
    <Page tint="indigo" long>
      <PageHead title="contact us" flank="elephants" sub="Quick answers first. If yours isn’t here, write to us."><div className="btns"><a className="btn btn-gold" href="#emergency">Emergency contacts</a></div></PageHead>
      <section className="wrap"><Accordion items={[0, 3, 1, 8, 5].map((i) => faqs[i])} look="bars" /><Link className="btn btn-line top-gap" href="/faqs">All questions</Link></section>
      <section className="wrap ticket cream section-gap">
        <div className="ticket-side stack hello">
          <h2 className="heading"><Word text="say hello" still /></h2>
          <p>Questions about events, passes or your visit? Write to us and the organising team will reply.</p>
          <p className="mid"><a href={`mailto:${site.email}`}>{site.email}</a></p>
          <p>{contact.address.map((line) => <span key={line}>{line}<br /></span>)}</p>
          <p className="social">{contact.social.map((item) => item.href ? <a key={item.name} href={item.href} target="_blank" rel="noreferrer">{item.name}</a> : <span key={item.name} title="Link to be added">{item.name}</span>)}</p>
        </div>
        <div className="ticket-main"><SiteForm web3FormsKey={ENV.contactFormKey} id="contact" button="Send message" fields={[
          { name: "name", label: "Your name", placeholder: "Full name", maxLength: 120 }, { name: "email", label: "Email address", type: "email", placeholder: "you@example.com", maxLength: 254 },
          { name: "topic", label: "What is it about?", type: "chips", options: contact.topics }, { name: "message", label: "Message", type: "textarea", placeholder: "Tell us what you need", maxLength: 4000 },
        ]} /></div>
      </section>
      <section className="wrap section">
        <Heading text="find us" className="heading-centre" />
        <div className="find">
          <div className="find-map">
            <iframe className="card" title="Map to IIIT-Delhi" src={`https://www.google.com/maps?q=${encodeURIComponent(site.place)}&z=16&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            <CampusDirections destination={site.place} />
          </div>
          <div className="card maroon stack"><h3 className="heading"><Word text="by road" still /></h3><p>{road?.title}</p><ol className="numbered gold-n">{road?.steps.map((step) => <li key={step}>{step}</li>)}</ol><a className="btn btn-cream" href={site.maps} target="_blank" rel="noreferrer">Open in Google Maps</a></div>
        </div>
        <div className="g2 grid top-gap">{routes.filter((route) => route.from === "airport" || route.from === "station").map((route) => <article key={route.from} className="card cream"><h3 className="heading"><Word text={`the ${route.from}`} still /></h3><p className="label accent">{route.title}</p><p>{route.steps[0]}</p></article>)}</div>
      </section>
      <Emergency />
    </Page>
  );
}
