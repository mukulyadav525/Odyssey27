import { getUserSession } from "@/app/api/(modules)/v1/users/users.controllers";
import { isStaffRole } from "@/lib/staff/access";
import type { Metadata } from "next";
import { Panel } from "@/components/staff/Panel";
import "./panel.css";

export const metadata: Metadata = {
  title: "Staff panel",
  robots: { index: false, follow: false },
};

export default async function StaffPage({ searchParams }: { searchParams: Promise<{ auth?: string }> }): Promise<React.JSX.Element> {
  const session = await getUserSession();
  if (!session || !isStaffRole(session.account.role)) {
    const { auth } = await searchParams;
    return <main className="odd odd-lock calm" data-theme="dark">
      <section className="odd-editor">
        <header className="odd-header">
          <div className="odd-brand">
            <img src="/img/odyssey-logo.webp" alt="" width="797" height="851" />
            <h1>Odyssey staff panel</h1>
          </div>
        </header>
        <div className="odd-lock-fields">
          {session ? <p role="alert">Your account does not have staff access. Ask an administrator for access.</p>
            : <p>Sign in with your Google account to continue.</p>}
          {auth && <p role="alert">Google sign-in failed. Try again.</p>}
          <form action="/api/v1/auth/google" method="get">
            <input type="hidden" name="next" value="mvp" />
            <button className="odd-primary" type="submit">{session ? "Sign in with another Google account" : "Sign in with Google"}</button>
          </form>
          {session && <form action="/api/v1/auth/logout?next=mvp" method="post"><button type="submit">Sign out</button></form>}
        </div>
      </section>
    </main>;
  }
  return <Panel role={session.account.role} email={session.account.email} />;
}
