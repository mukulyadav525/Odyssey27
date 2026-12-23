import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { Give } from "@/components/pages/Give";
import { Word } from "@/components/Word";
import { giveElse } from "@/content/family";

export const metadata: Metadata = { title: "Shagun" };

export default function Shagun() {
  return (
    <Page tint="red">
      <PageHead title="donate" flank="elephants" sub="Every wedding has a shagun envelope. This one goes to people who need it." />
      <Give />
      <section className="wrap section">
        <h2 className="big">Or give something else</h2>
        <div className="g3 grid else">{giveElse.map((item) => <article key={item.name} className={`card ${item.tone}`}><h3><Word text={item.name} still /></h3><p>{item.text}</p><p className="label">Date to be announced</p></article>)}</div>
      </section>
    </Page>
  );
}
