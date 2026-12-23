import type { Metadata } from "next";
import Link from "next/link";
import { Page, PageHead } from "@/components/Page";
import { Board } from "@/components/pages/Board";
import { pointRules } from "@/content/play";

export const metadata: Metadata = { title: "Leaderboard" };

export default function Leaderboard() {
  return (
    <Page tint="plum">
      <PageHead title="leaderboard" sub="Campus ambassadors, ranked by how many friends they drag to the wedding." />
      <Board />
      <dl className="wrap card night g3 grid top-gap points">{pointRules.map((rule) => <div key={rule.points}><dt>{rule.points} points</dt><dd>{rule.text}</dd></div>)}</dl>
      <div className="wrap top-gap"><Link className="btn btn-cream" href="/campus-ambassador">Become an ambassador</Link></div>
    </Page>
  );
}
