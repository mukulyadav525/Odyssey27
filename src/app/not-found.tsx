import Link from "next/link";
import { Page, PageHead } from "@/components/Page";
import { PagesButton } from "@/components/Shell";

export default function NotFound() {
  return (
    <Page tint="indigo">
      <PageHead title="lost guest" sub="This page is not on the guest list. Try another door.">
        <div className="btns"><Link className="btn btn-cream" href="/">Go to Home</Link><PagesButton>All pages</PagesButton></div>
      </PageHead>
    </Page>
  );
}
