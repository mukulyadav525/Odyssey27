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
      <section className="rani sos">
        <div className="wrap">
          <h1>Someone in danger? Call now.</h1>
          <a href="tel:112" aria-label="Call 112" className="sos-number">112</a>
          <div className="stack"><p>Police, ambulance and fire. One number, free, all day and night.</p><a className="btn btn-gold btn-big" href="tel:112">Call 112</a></div>
        </div>
      </section>
      <section className="wrap card cream strip security">
        <div><h2>On campus, call security first</h2><a href="tel:+911126907592">+91 11 2690 7592</a><p>From a campus phone, dial 592. They know the gates and the shortest way to you.</p></div>
        <a className="btn btn-maroon btn-big" href="tel:+911126907592">Call security</a>
      </section>
      <div className="wrap g3 grid helplines">{helplines.map((line, i) => <section key={line.name} className={`card ${["gold", "indigo", "maroon"][i]}`}><h2>{line.name}</h2><strong>{line.number}</strong><a className={`btn ${i ? "btn-cream" : "btn-maroon"}`} href={tel(line.number)} aria-label={`Call ${line.name}`}>Call</a></section>)}</div>
      <section className="wrap section">
        <Heading text="while you wait" />
        <ol className="g3 grid wait">{whileYouWait.map((step) => <li key={step.title} className="card maroon"><h3 className="mid">{step.title}</h3><p>{step.text}</p></li>)}</ol>
        <div className="btns"><Link className="btn btn-cream" href="/map">Open the campus map</Link><Draft>Still to add before launch: the first aid point and the fest control room number.</Draft></div>
      </section>
    </Page>
  );
}
