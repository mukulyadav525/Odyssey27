import type { Metadata } from "next";
import Link from "next/link";
import { DemoButton } from "@/components/Form";
import { Draft, Page, PageHead } from "@/components/Page";
import { Name } from "@/components/Name";
import { live } from "@/content/play";

export const metadata: Metadata = { title: "Live Updates" };

export default function Live() {
  return (
    <Page tint="indigo">
      <PageHead title="live updates" align="left"><div className="live-clock"><span>Sample</span>{live.clock}</div></PageHead>
      <div className="wrap">
        <section className="live-now">
          <img src="/img/past/decks.webp" alt="" />
          <div className="stack"><p className="label">{live.now.where}</p><h2><Name text={live.now.title} /></h2><p>{live.now.text}</p></div>
          <Link className="btn btn-gold" href="/map">Walk me there</Link>
        </section>
        <div className="live-grid">
          <ol className="card cream feed">{live.feed.map((item) => <li key={item.time}><time>{item.time}</time><div><strong>{item.kind}</strong><p>{item.text}</p></div></li>)}</ol>
          <div className="stack">
            <section className="card night crowd"><h2 className="mid">How busy is it?</h2>
              {live.crowd.map((item) => <div key={item.place}><p><strong>{item.place}</strong><span>{item.word}</span></p><i><b style={{ width: `${item.level}%` }} /></i></div>)}
            </section>
            <section className="card gold stack"><h2 className="mid">Don’t keep refreshing</h2><p>Get a ping when your events move, start or fill up.</p><DemoButton className="btn btn-maroon btn-small" what="Alerts are not connected yet.">Turn on alerts</DemoButton></section>
          </div>
        </div>
        <Draft>Sample feed. It goes live when the fest begins.</Draft>
      </div>
    </Page>
  );
}
