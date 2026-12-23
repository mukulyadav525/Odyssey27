import type { Metadata } from "next";
import { DemoForm } from "@/components/Form";
import { Heading } from "@/components/Heading";
import { Page, PageHead } from "@/components/Page";
import { Accordion } from "@/components/pages/Accordion";
import { Word } from "@/components/Word";
import { routes } from "@/content/getting-here";
import { contact, faqs } from "@/content/help";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Contact Us" };

const ROUTE = [["Nehru Place", 60, 60], ["First flyover", 300, 60], ["Govind Puri Metro", 300, 190], ["Fork, keep left", 520, 190], ["IIIT-Delhi main gate", 590, 320]] as const;

export default function Contact() {
  const road = routes.find((route) => route.from === "road");
  return (
    <Page tint="indigo">
      <PageHead title="contact us" flank="elephants" />
      <section className="wrap ticket cream">
        <div className="ticket-side stack hello">
          <h2 className="heading"><Word text="say hello" still /></h2>
          <p>Questions about events, passes or your visit? Write to us and the organising team will reply.</p>
          <p className="mid"><a href={`mailto:${site.email}`}>{site.email}</a></p>
          <p><a href={`tel:${contact.phoneLink}`}>{contact.phone}</a></p>
          <p>{contact.address.map((line) => <span key={line}>{line}<br /></span>)}</p>
          <p>{contact.hours}</p>
          <p className="social">{contact.social.map((item) => item.href ? <a key={item.name} href={item.href} target="_blank" rel="noreferrer">{item.name}</a> : <span key={item.name} title="Link to be added">{item.name}</span>)}</p>
        </div>
        <div className="ticket-main"><DemoForm id="contact" button="Send message" fields={[
          { name: "name", label: "Your name", placeholder: "Full name" }, { name: "email", label: "Email address", type: "email", placeholder: "you@example.com" },
          { name: "topic", label: "What is it about?", type: "chips", options: contact.topics }, { name: "message", label: "Message", type: "textarea", placeholder: "Tell us what you need" },
        ]} /></div>
      </section>
      <section className="wrap section">
        <h2 className="big">Important contacts</h2>
        <p>Institute numbers and emails, for anything that is not about the fest.</p>
        <div className="g3 grid institute">{contact.institute.map((group) => <article key={group.title} className="card night"><h3 className="mid">{group.title}</h3>{group.lines.map(([label, value]) => <p key={value}>{label && <span>{label}</span>}{value.includes("@") ? <a href={`mailto:${value}`}>{value}</a> : label === "Phone" ? <a href={`tel:${value.replace(/ /g, "")}`}>{value}</a> : value}</p>)}</article>)}</div>
      </section>
      <section className="wrap">
        <Heading text="find us" />
        <div className="find">
          <figure className="card cream">
            <svg viewBox="0 0 860 390" role="img" aria-label="Route sketch from Nehru Place to the IIIT-Delhi main gate">
              <path d="M60 60H300V190H520L590 320" />
              {ROUTE.map(([name, x, y], i) => <g key={name}><circle cx={x} cy={y} r="19" className={i === ROUTE.length - 1 ? "end" : ""} />{i > 0 && <text x={x} y={y + 7} textAnchor="middle" className="n">{i}</text>}<text x={x + (i === 0 || i === 2 ? -20 : 32)} y={y + (i === 0 || i === 2 ? 48 : i === 3 ? -20 : 8)}>{name}</text></g>)}
            </svg>
            <figcaption>Route sketch, not to scale</figcaption>
          </figure>
          <div className="card maroon stack"><h3 className="big">By road</h3><p>{road?.title}</p><ol className="numbered gold-n">{road?.steps.map((step) => <li key={step}>{step}</li>)}</ol><a className="btn btn-cream" href={site.maps} target="_blank" rel="noreferrer">Open in Google Maps</a></div>
        </div>
        <div className="g2 grid top-gap">{routes.filter((route) => route.from === "airport" || route.from === "station").map((route) => <article key={route.from} className="card cream"><h3 className="heading"><Word text={`the ${route.from}`} still /></h3><p className="label accent">{route.title}</p><p>{route.steps[0]}</p></article>)}</div>
      </section>
      <section className="wrap section"><Heading text="help" /><Accordion items={[0, 3, 1, 8, 5].map((i) => faqs[i])} /></section>
    </Page>
  );
}
