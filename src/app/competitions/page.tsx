import type { Metadata } from "next";
import { Competitions } from "@/components/Competitions";

export const metadata: Metadata = { title: "Competitions" };

export default function CompetitionsPage() {
  return <Competitions />;
}
