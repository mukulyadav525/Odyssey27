"use client";

import Link from "next/link";
import qrcode from "qrcode-generator";
import { useEffect, useState, type FormEvent, type ReactElement } from "react";
import { PASS_LABELS, passTypesLabel, type GuestPass, type PassType } from "@/app/api/(modules)/v1/passes/passes.types";
import { festivalPass, passAuthMessages, passes } from "@/content/getting-here";
import { usePassAccount } from "@/hooks/use-pass-account";
import { Wordmark } from "@/components/Wordmark";

const SIGN_IN = "/api/v1/auth/google";
const PICKED = "odyssey-picked-pass";

/** The passes ticked in the form. It starts with the one picked on the Passes page, kept for this tab through Google sign-in. */
function usePickedPasses(): [PassType[], (type: PassType) => void] {
  const [picked, setPicked] = useState<PassType[]>([]);
  useEffect((): void => {
    let slug = new URL(window.location.href).searchParams.get("pass");
    try {
      if (slug) window.sessionStorage.setItem(PICKED, slug);
      else slug = window.sessionStorage.getItem(PICKED);
    } catch { /* Without storage, the link still works. */ }
    const pass = passes.find((item) => item.slug === slug);
    if (pass) setPicked([pass.slug]);
  }, []);
  function toggle(type: PassType): void {
    setPicked((now) => now.includes(type) ? now.filter((item) => item !== type) : [...now, type]);
  }
  return [picked, toggle];
}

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
      <h2 className={`big ${pass.passes.length > 1 ? "mypass-many" : ""}`}>{pass.passes.length ? passTypesLabel(pass.passes) : festivalPass.name}</h2>
      <dl>
        <div><dt>Guest</dt><dd>{pass.name}</dd></div>
        <div><dt>Email</dt><dd>{account.email}</dd></div>
        <div><dt>Access</dt>{pass.passes.length
          ? passes.filter(({ slug }) => pass.passes.includes(slug)).map(({ slug, text }) => <dd key={slug}>{text}</dd>)
          : <dd>{festivalPass.access}</dd>}</div>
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
  const { view, busy, error, auth, refresh, apply } = usePassAccount();
  const [picked, togglePass] = usePickedPasses();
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
        {picked.length > 0 && <p>You picked: <strong>{passTypesLabel(picked)}</strong></p>}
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
            {account.application.passes.length > 0 && <span>{passTypesLabel(account.application.passes)}</span>}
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
          void apply(readField(event, "name"), readField(event, "phone"), picked);
        }} aria-busy={busy}>
          <h2 className="mid wide">Pass application</h2>
          <fieldset className="field wide">
            <legend>Your passes</legend>
            <div className="pass-picks">
              {passes.map((pass, index) => <label key={pass.slug}>
                <input type="checkbox" checked={picked.includes(pass.slug)} required={index === 0 && !picked.length}
                  onChange={(): void => togglePass(pass.slug)} />
                <span><strong>{pass.name}</strong> {pass.days}</span>
              </label>)}
            </div>
            <p>Pick every pass you want. You can apply once.</p>
          </fieldset>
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
