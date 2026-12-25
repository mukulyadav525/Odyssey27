import type { Metadata } from "next";
import qrcode from "qrcode-generator";
import { DemoButton } from "@/components/Form";
import { Page, PageHead } from "@/components/Page";
import { Name } from "@/components/Name";
import { Word } from "@/components/Word";
import { Wordmark } from "@/components/Wordmark";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "My Passes" };

function SampleCode() {
  const code = qrcode(0, "M");
  code.addData("SAMPLE PASS - NOT VALID FOR ENTRY");
  code.make();
  const size = code.getModuleCount();
  let path = "";
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (code.isDark(y, x)) path += `M${x} ${y}h1v1h-1z`;
  return <svg viewBox={`-2 -2 ${size + 4} ${size + 4}`} role="img" aria-label="Sample QR code" shapeRendering="crispEdges"><path d={path} fill="#3c0a03" /></svg>;
}

export default function MyPasses() {
  const details = [["Guest", "Your name"], ["College", "Your college"], ["Dates", site.dates], ["Pass number", "Sample"]];
  return (
    <Page tint="red">
      <PageHead title="my pass" flank="elephants" sub="You are on the guest list. Show this at the gate." />
      <div className="mypass">
        <div className="mypass-main cream">
          <Wordmark />
          <h2><Name text="Shaadi" /></h2>
          <dl>{details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </div>
        <div className="mypass-code cream"><SampleCode /><p><strong>Sample code</strong><br />One entry per code</p></div>
      </div>
      <div className="wrap mypass-actions">
        <DemoButton className="btn btn-cream" what="There is no real pass to save or email yet.">Save to phone</DemoButton>
        <DemoButton className="btn btn-line" what="There is no real pass to refund yet.">Ask for a refund</DemoButton>
      </div>
    </Page>
  );
}
