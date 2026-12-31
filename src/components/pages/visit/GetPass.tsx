"use client";

import qrcode from "qrcode-generator";
import { useEffect, useState, type FormEvent, type ReactElement } from "react";
import { PASS_LABELS, passTypesLabel, type GuestPass, type PassCategory, type PassType } from "@/app/api/(modules)/v1/passes/passes.types";
import { festivalPass, passAuthMessages } from "@/content/getting-here";
import { usePassAccount } from "@/hooks/use-pass-account";
import { Wordmark } from "@/components/Wordmark";

const SIGN_IN = "/api/v1/auth/google";
const PICKED = "odyssey-picked-pass";

function usePickedPasses(): [PassType[], (type: PassType) => void, () => void] {
  const [picked, setPicked] = useState<PassType[]>([]);
  useEffect((): void => {
    let slug = new URL(window.location.href).searchParams.get("pass");
    try {
      if (slug) window.sessionStorage.setItem(PICKED, slug);
      else slug = window.sessionStorage.getItem(PICKED);
    } catch {}
    if (slug) setPicked([slug]);
  }, []);
  function toggle(type: PassType): void {
    setPicked((now) => now.includes(type) ? now.filter((item) => item !== type) : [...now, type]);
  }
  function clear() {
    setPicked([]);
    try { window.sessionStorage.removeItem(PICKED); } catch {}
  }
  return [picked, toggle, clear];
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

function Ticket({ pass, email, catalog }: {
  pass: GuestPass["applications"][number];
  email: string;
  catalog: PassCategory[];
}): ReactElement | null {
  if (pass.status !== "approved" || !pass.code) return null;
  return <div className="mypass">
    <div className="mypass-main cream">
      <Wordmark />
      <h2 className={`big ${pass.passes.length > 1 ? "mypass-many" : ""}`}>{pass.passes.length ? passTypesLabel(pass.passes, catalog) : festivalPass.name}</h2>
      <dl>
        <div><dt>Guest</dt><dd>{pass.name}</dd></div>
        <div><dt>Email</dt><dd>{email}</dd></div>
        <div><dt>Access</dt>{pass.passes.length
          ? catalog.filter(({ slug }) => pass.passes.includes(slug)).map(({ slug, text }) => <dd key={slug}>{text}</dd>)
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

export function GetPass(): ReactElement {
  const { view, busy, error, auth, refresh, apply } = usePassAccount();
  const [picked, togglePass, clearPicked] = usePickedPasses();
  const account = view?.account;
  const catalog = view?.catalog ?? [];
  const priorPasses = new Set(account?.applications.flatMap(({ passes }) => passes));
  const available = catalog.filter((pass) => !pass.archived);
  const remaining = available.filter((pass) => !priorPasses.has(pass.slug));
  const selected = remaining.filter((pass) => picked.includes(pass.slug)).map((pass) => pass.slug);
  const message = auth && Object.hasOwn(passAuthMessages, auth)
    ? passAuthMessages[auth as keyof typeof passAuthMessages] : "";

  return <>
    {account && account.applications.some(({ code }) => code) && <div className="pass-tickets">
      {account.applications.map((pass) => <Ticket key={pass.id} pass={pass} email={account.email} catalog={catalog} />)}
    </div>}
    <div className="wrap card cream pass-account stack">
      {error && <p className="field-error" role="alert">{error}</p>}
      {message && <p className="field-error" role="alert">{message}</p>}
      {!view ? (
        error ? <button className="btn btn-maroon" onClick={() => { void refresh(); }}>Try again</button> : <p role="status">Loading passes…</p>
      ) : !view.available ? <p>Pass sign-in is unavailable.</p> : !account ? <>
        {selected.length > 0 && <p>You picked <strong>{passTypesLabel(selected, catalog)}</strong>.</p>}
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
        {account.applications.length > 0 && <section className="pass-applications">
          <div className="pass-session">
            <h2 className="mid">Your applications</h2>
            <button className="text-link" type="button" onClick={() => { void refresh(); }}>Refresh status</button>
          </div>
          <ul>
            {account.applications.map((pass) => <li className="pass-outcome" key={pass.id}>
              <strong>{pass.passes.length ? passTypesLabel(pass.passes, catalog) : festivalPass.name}</strong>
              <span data-status={pass.status}>{PASS_LABELS[pass.status]}</span>
            </li>)}
          </ul>
        </section>}
        {account.open && remaining.length > 0 && <form className="form pass-form" onSubmit={async (event) => {
          event.preventDefault();
          if (await apply(readField(event, "name"), readField(event, "phone"), selected)) clearPicked();
        }} aria-busy={busy}>
          <h2 className="mid wide">{account.applications.length ? "Apply for another pass" : "Apply for a pass"}</h2>
          <fieldset className="field wide" disabled={busy}>
            <legend>Available passes</legend>
            <div className="pass-picks">
              {remaining.map((pass) => <label key={pass.slug}>
                <input type="checkbox" checked={selected.includes(pass.slug)}
                  onChange={() => togglePass(pass.slug)} />
                <span><strong>{pass.name}</strong><small>{pass.days}</small></span>
              </label>)}
            </div>
          </fieldset>
          <div className="field">
            <label htmlFor="pass-guest-name">Name for your pass</label>
            <input id="pass-guest-name" name="name" defaultValue={account.applications[0]?.name} autoComplete="name" required maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor="pass-guest-phone">Phone number</label>
            <input id="pass-guest-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={32} />
          </div>
          <div className="form-end wide">
            <button className="btn btn-maroon" disabled={busy || !selected.length}>{busy ? "Sending…" : "Send application"}</button>
            <p>{festivalPass.review}</p>
          </div>
        </form>}
        {!account.open && !account.ended && <p>Pass registration is closed.</p>}
        {account.open && !remaining.length && <p>{available.length ? "You have applied for all available passes." : "No categories are open for applications."}</p>}
      </>}
    </div>
  </>;
}
