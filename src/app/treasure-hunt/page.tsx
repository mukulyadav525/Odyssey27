import type { Metadata } from "next";
import Link from "next/link";
import { Draft, Page } from "@/components/Page";
import { Hunt } from "@/components/pages/Hunt";
import { Word } from "@/components/Word";

export const metadata: Metadata = { title: "Treasure Hunt" };

export default function TreasureHunt() {
  return (
    <Page tint="indigo">
      <div className="wrap hunt-top">
        <div className="stack">
          <h1 className="page-title"><Word text="treasure hunt" /></h1>
          <p className="hunt-ask">Someone stole the groom’s shoes.</p>
          <p className="page-sub">It’s the oldest game at any Indian wedding, played across the whole campus. Follow six clues, find the shoes, claim the ransom.</p>
          <div className="btns"><a className="btn btn-gold" href="#hunt">Start hunting</a><Link className="btn btn-line" href="/code-of-conduct">Read the rules</Link></div>
        </div>
        <img src="/img/juti.svg" alt="A red and gold wedding shoe" />
      </div>
      <Hunt />
      <div className="wrap btns top-gap"><Link className="btn btn-cream" href="/leaderboard">See the leaderboard</Link><Draft>Sample clues and progress. Prizes to be announced.</Draft></div>
    </Page>
  );
}
