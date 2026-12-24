import { HiddenShoe } from "@/components/pages/ShoeGame";
import type { Metadata } from "next";
import Link from "next/link";
import { Page, PageHead } from "@/components/Page";
import { Book } from "@/components/pages/Book";

export const metadata: Metadata = { title: "Guestbook" };

export default function Guestbook() {
  return (
    <Page tint="red">
      <PageHead title="guestbook" flank="elephants" sub="Every wedding has one. Write something the couple will find years later." />
      <HiddenShoe />
      <Book />
      <div className="wrap top-gap"><Link className="btn btn-cream" href="/photo-booth">Add a photo</Link></div>
    </Page>
  );
}
