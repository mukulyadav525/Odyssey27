import type { Metadata } from "next";
import { Schedule } from "@/components/Schedule";

export const metadata: Metadata = { title: "Schedule" };

export default function SchedulePage() {
  return <Schedule />;
}
