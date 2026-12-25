import type { Metadata } from "next";
import Link from "next/link";
import { Heading } from "@/components/Heading";
import { Draft, Page } from "@/components/Page";
import { helplines, whileYouWait } from "@/content/help";

export const metadata: Metadata = { title: "Emergency Contacts" };

const tel = (number: string) => `tel:${number.startsWith("0") ? `+91${number.slice(1)}`.replace(/ /g, "") : number.replace(/ /g, "")}`;

export default function Emergency() {
  return (
    <Page tint="red" className="calm solid-nav">
      <section className="wrap sos">
        <div className="stack"><h1>Someone in danger? Call now.</h1><p className="mid">Police, ambulance and fire. One number, free, all day and night.</p><a className="btn btn-cream" href="tel:112">Call 112</a></div>
        <a href="tel:112" aria-label="Call 112" className="sos-number">112</a>
      </section>
      <section className="wrap card cream strip security">
        <div><h2 className="big">On campus, call security first</h2><p>From a campus phone, dial 592. They know the gates and the shortest way to you.</p></div>
        <a href="tel:+911126907592">+91 11 2690 7592</a>
      </section>
      <div className="wrap g3 grid helplines">{helplines.map((line) => <a key={line.name} href={tel(line.number)} className="card night"><span>{line.name}</span><strong>{line.number}</strong></a>)}</div>
      <section className="wrap section">
        <Heading text="while you wait" />
        <ol className="g3 grid ruled">{whileYouWait.map((step) => <li key={step.title}><h3 className="mid">{step.title}</h3><p>{step.text}</p></li>)}</ol>
        <Link className="btn btn-cream" href="/map">Open the campus map</Link>
        <div className="top-gap"><Draft>Still to add before launch: the first aid point and the fest control room number.</Draft></div>
      </section>
    </Page>
  );
}
