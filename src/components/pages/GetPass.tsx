"use client";

import Link from "next/link";
import { passes } from "@/content/getting-here";
import { DemoForm } from "../Form";

export function GetPass() {
  return (
    <DemoForm
      id="pass"
      button="Get this pass"
      note={<>No payment is taken. <Link href="/my-passes">See a sample pass</Link></>}
      fields={[
        { name: "pass", label: "Which pass?", type: "chips", options: passes.map((pass) => pass.name[0].toUpperCase() + pass.name.slice(1)) },
        { name: "name", label: "Your name", placeholder: "As on your photo ID" },
        { name: "college", label: "College", placeholder: "Your college or school" },
        { name: "email", label: "Email address", type: "email", placeholder: "you@example.com" },
        { name: "phone", label: "Phone", type: "tel", placeholder: "10-digit number" },
      ]}
    />
  );
}
