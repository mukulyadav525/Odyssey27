import { redirect } from "next/navigation";
import { getUserSession } from "@/app/api/(modules)/v1/users/users.controllers";
import { isStaffRole } from "@/lib/staff/access";
import type { Metadata } from "next";
import { Panel } from "@/components/staff/Panel";
import "./panel.css";

export const metadata: Metadata = {
  title: "Staff panel",
  robots: { index: false, follow: false },
};

export default async function StaffPage(): Promise<React.JSX.Element> {
  const session = await getUserSession();
  if (!session || !isStaffRole(session.account.role)) redirect("/");
  return <Panel role={session.account.role} email={session.account.email} />;
}
