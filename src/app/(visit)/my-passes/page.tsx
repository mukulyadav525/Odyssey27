import { redirect } from "next/navigation";

/*
import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { GetPass } from "@/components/pages/visit/GetPass";

export const metadata: Metadata = { title: "My Passes", robots: { index: false, follow: false } };

export default function MyPasses(): React.JSX.Element {
  return (
    <Page tint="red">
      <PageHead title="my passes" flank="elephants" sub="Check your applications and show your QR code at the gate." />
      <GetPass />
    </Page>
  );
}
*/

export default function MyPasses(): never {
  redirect("/passes");
}
