import Link from "next/link";
import { Word } from "@/components/Word";
import { about } from "@/content/fest";

export function AboutIntro() {
  return (
    <div className="wrap about-top">
      <div className="stack">
        <h1 className="page-title"><Word text="about odyssey" /></h1>
        <p className="big">{about.lead}</p>
        <p>{about.body}</p>
        <div className="btns">
          <Link className="btn btn-cream" href="/events">See the events</Link>
          <Link className="btn btn-line" href="/passes">Get a pass</Link>
        </div>
      </div>
      <img src="/img/dancer.webp" alt="Painting of a classical dancer in blue and yellow" />
    </div>
  );
}
