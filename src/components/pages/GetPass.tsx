"use client";

import { backend } from "@/lib/fest/backend";
import Link from "next/link";
import qrcode from "qrcode-generator";
import type { FormEvent, ReactElement } from "react";
import { PASS_LABELS, type GuestPass } from "@/app/api/(modules)/v1/passes/passes.types";
import { festivalPass, passAuthMessages } from "@/content/getting-here";
import { usePassAccount } from "@/hooks/use-pass-account";
import { Wordmark } from "@/components/Wordmark";

const SIGN_IN = "/api/v1/auth/google";

function PassCode({ value }: { value: string }): ReactElement {
  const code = qrcode(0, "M");
  code.addData(value);
  code.make();
  const size = code.getModuleCount();
  let art = "";
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      if (code.isDark(row, column)) art += `M${column} ${row}h1v1h-1z`;
    }
  }
  return <svg viewBox={`-4 -4 ${size + 8} ${size + 8}`} role="img" aria-label="Pass QR code" shapeRendering="crispEdges">
    <path d={art} fill="var(--ink)" />
  </svg>;
}

function Ticket({ account }: { account: GuestPass }): ReactElement | null {
  const pass = account.application;
  if (pass?.status !== "approved" || !pass.code) return null;
  return <div className="mypass">
    <div className="mypass-main cream">
      <Wordmark />
      <h2 className="big">{festivalPass.name}</h2>
      <dl>
        <div><dt>Guest</dt><dd>{pass.name}</dd></div>
        <div><dt>Email</dt><dd>{account.email}</dd></div>
        <div><dt>Access</dt><dd>{festivalPass.access}</dd></div>
        <div><dt>Status</dt><dd>{PASS_LABELS.approved}</dd></div>
      </dl>
    </div>
    <div className="mypass-code cream">
      <PassCode value={pass.code} />
      <p>Show this QR code at the gate.</p>
      <details><summary>Show pass code</summary><p className="pass-code-text">{pass.code}</p></details>
    </div>
  </div>;
}

function readField(event: FormEvent<HTMLFormElement>, name: string): string {
  return String(new FormData(event.currentTarget).get(name) ?? "").trim();
}

export function GetPass({ accountPage = false }: { accountPage?: boolean }): ReactElement {
  if (!backend) return <PassAccount accountPage={accountPage} />;
  // Sign-in works on one address only, so the college server's pages send guests there.
  return <div className={accountPage ? "wrap card cream pass-account stack" : "pass-panel stack"}>
    <p>{festivalPass.apply}</p>
    <div><a className="btn btn-maroon" href={`${backend}/${accountPage ? "my-passes" : "passes"}`}>{accountPage ? "Open My pass" : "Get your pass"}</a></div>
  </div>;
}

function PassAccount({ accountPage }: { accountPage: boolean }): ReactElement {
  const { view, busy, error, auth, refresh, apply } = usePassAccount();
  const account = view?.account;
  const message = auth && Object.hasOwn(passAuthMessages, auth)
    ? passAuthMessages[auth as keyof typeof passAuthMessages] : "";
  const showTicket = accountPage && Boolean(account?.application?.code);
  return <>
    {showTicket && account && <Ticket account={account} />}
    <div className={accountPage ? "wrap card cream pass-account stack" : "pass-panel stack"}>
      {error && <p className="field-error" role="alert">{error}</p>}
      {message && <p className="field-error" role="alert">{message}</p>}
      {!view ? <>
        {error ? <button className="btn btn-maroon" onClick={(): void => { void refresh(); }}>Try again</button> : <p role="status">Loading passes…</p>}
      </> : !view.available ? <p>Pass sign-in is unavailable.</p> : !account ? <>
        <p>{festivalPass.apply}</p>
        <div><a className="btn btn-maroon" href={SIGN_IN}>Sign in with Google</a></div>
      </> : <>
        <div className="pass-session">
          <p><span className="label">Signed in as</span><strong>{account.email}</strong></p>
          <form action="/api/v1/auth/logout" method="post">
            <button className="text-link" type="submit">Sign out</button>
          </form>
        </div>
        {account.ended && <p role="status">Passes have ended.</p>}
        {account.application ? <>
          {!showTicket && <div className="pass-outcome" role="status">
            <span className="label">Application status</span>
            <strong className="mid">{PASS_LABELS[account.application.status]}</strong>
          </div>}
          <div className="btns">
            {!accountPage && <Link className="btn btn-maroon" href="/my-passes">Open My pass</Link>}
            <button className={accountPage ? "btn btn-maroon" : "text-link"} onClick={(): void => { void refresh(); }}>
              Refresh status
            </button>
          </div>
        </> : account.open ? <form className="form pass-form" onSubmit={(event): void => {
          event.preventDefault();
          void apply(readField(event, "name"), readField(event, "phone"));
        }} aria-busy={busy}>
          <h2 className="mid wide">Pass application</h2>
          <div className="field">
            <label htmlFor="pass-guest-name">Name for your pass</label>
            <input id="pass-guest-name" name="name" autoComplete="name" required maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor="pass-guest-phone">Phone number</label>
            <input id="pass-guest-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={32} />
          </div>
          <div className="form-end wide">
            <button className="btn btn-maroon" disabled={busy}>{busy ? "Sending…" : "Send application"}</button>
            <p>{festivalPass.review}</p>
          </div>
        </form> : !account.ended && <p>Pass registration is closed.</p>}
      </>}
    </div>
  </>;
}
