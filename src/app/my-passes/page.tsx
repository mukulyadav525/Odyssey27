import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { GetPass } from "@/components/pages/GetPass";

export const metadata: Metadata = { title: "My Passes", robots: { index: false, follow: false } };

export default function MyPasses(): React.JSX.Element {
  return (
    <Page tint="red">
      <PageHead title="my pass" flank="elephants" sub="Check your application and show your pass at the gate." />
      <GetPass accountPage />
    </Page>
  );
}
