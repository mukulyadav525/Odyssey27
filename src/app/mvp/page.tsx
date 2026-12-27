import type { Metadata } from "next";
import { Panel } from "@/components/staff/Panel";
import "./panel.css";

export const metadata: Metadata = {
  title: "Staff panel",
  robots: { index: false, follow: false },
};

export default function StaffPage() {
  return <Panel />;
}
