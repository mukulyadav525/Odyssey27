import type { Metadata } from "next";
import { CampusMap } from "@/components/CampusMap";

export const metadata: Metadata = { title: "Campus Map" };

export default function MapPage() {
  return <CampusMap />;
}
