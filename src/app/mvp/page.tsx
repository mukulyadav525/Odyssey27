import type { Metadata } from "next";
import { Panel } from "@/components/staff/Panel";
import "./panel.css";

export const metadata: Metadata = {
  title: "ODD",
  robots: { index: false, follow: false },
};

export default function OddPage() {
  return <Panel />;
}
