import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { Booth } from "@/components/pages/media/Booth";

export const metadata: Metadata = { title: "Digital Photo Booth" };

export default function PhotoBooth() {
  return (
    <Page tint="plum">
      <PageHead title="photo booth" sub="Dress up, look up, hold it." />
      <Booth />
    </Page>
  );
}
