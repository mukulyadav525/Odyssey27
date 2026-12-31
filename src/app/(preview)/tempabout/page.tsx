import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/Page";
import { Heading } from "@/components/Heading";
import { AboutIntro } from "@/components/pages/festival/AboutIntro";
import { BaraatSequence } from "./BaraatSequence";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "The baraat walk",
  robots: { index: false, follow: false },
};

export default function TempAbout() {
  return (
    <Page tint="red">
      <AboutIntro />
      <div className={styles.venueIntro}>
        <Heading text="the venue" />
        <p>Follow the baraat from the welcome gate to the reception.</p>
      </div>
      <BaraatSequence />
      <div className={`wrap ${styles.after}`}>
        <Link href="/map" className="btn btn-cream">Open the campus map</Link>
      </div>
    </Page>
  );
}
