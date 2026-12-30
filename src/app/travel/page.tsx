import type { Metadata } from "next";
import Link from "next/link";
import { Page, PageHead } from "@/components/Page";
import { Reveal } from "@/components/Reveal";
import { Name } from "@/components/Name";
import { routes } from "@/content/getting-here";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Travel Guide" };

export default function Travel() {
  return (
    <Page tint="plum">
      <PageHead title="travel guide" flank="baraat" sub="Where is your baraat coming from?" />
      <div className="wrap routes">
        {routes.map((route) => (
          <Reveal key={route.from}>
            <article className="route">
              <div className={`route-from ${route.tone}`}><p className="label">From</p><h2><Name text={route.from} /></h2><p className="label">to IIIT-Delhi, Okhla</p></div>
              <div className="route-how cream">
                <h3 className="mid">{route.title}</h3>
                {route.steps.length > 1 ? <ol>{route.steps.map((step) => <li key={step}>{step}</li>)}</ol> : <p>{route.steps[0]}</p>}
                {route.from === "metro" && (
                  <figure className="metro-map">
                    <img src="/img/metro-map.webp" width={345} height={231} alt="Map of the way from Govindpuri Metro Station to IIIT-Delhi, along Okhla Phase 3 Road" />
                    <figcaption><dl><dt>From</dt><dd>Govindpuri Metro Station</dd><dt>Distance</dt><dd>950 m</dd><dt>Time</dt><dd>About 5 minutes</dd></dl></figcaption>
                  </figure>
                )}
              </div>
            </article>
          </Reveal>
        ))}
        <section className="card night strip">
          <div><h2 className="big">Going home after Nirvana Night</h2><p>Check the last metro before the finale starts, and share your cab with someone you know. If you’re stuck, find a volunteer.</p></div>
          <div className="btns"><Link className="btn btn-gold" href="/accommodation">Stay the night</Link><Link className="btn btn-line" href="/contact#emergency">Get help</Link></div>
        </section>
        <a className="btn btn-cream" href={site.maps} target="_blank" rel="noreferrer">Open in Google Maps</a>
      </div>
    </Page>
  );
}
