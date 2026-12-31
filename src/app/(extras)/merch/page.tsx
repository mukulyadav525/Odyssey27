import type { Metadata } from "next";
import { DemoButton } from "@/components/Form";
import { Heading } from "@/components/Heading";
import { Draft, Page } from "@/components/Page";
import { Product } from "@/components/pages/extras/Product";
import { Reveal } from "@/components/Reveal";
import { Word } from "@/components/Word";
import { merch } from "@/content/play";

export const metadata: Metadata = { title: "Merchandise" };

export default function Merch() {
  return (
    <Page tint="red" className="merch solid-nav">
      <section className="gold merch-top">
        <div className="wrap">
          <div className="stack">
            <h1 className="page-title"><Word text="merchandise" /></h1>
            <p className="merch-code">Dress code: baraati</p>
            <p>The official Odyssey’27 collection. Drawn by the design team, worn by the whole family.</p>
            <div className="btns"><DemoButton className="btn btn-maroon" what="The shop is not open yet, so nothing was ordered.">Shop the tee</DemoButton><span className="tag cream">Price to be announced</span></div>
          </div>
          <Product id="tee" word="baraati" />
        </div>
      </section>
      <section className="wrap section">
        <Heading text="the collection" />
        <div className="shelf">
          {merch.map((item, i) => (
            <Reveal key={item.id} delay={i * 50} className={`shelf-${item.id}`}>
              <article className={`card ${item.tone}`}><Product id={item.id} word={item.word} /><h3 className="mid">{item.name}</h3><p>{item.text}</p></article>
            </Reveal>
          ))}
        </div>
        <Draft>Proposed range. Products, prices and sizes need the team’s sign-off.</Draft>
      </section>
    </Page>
  );
}
