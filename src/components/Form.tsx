"use client";

import { backend } from "@/lib/fest/backend";
import { lazy, Suspense, useRef, useState, type FormEvent, type ReactNode } from "react";
import type HCaptchaInstance from "@hcaptcha/react-hcaptcha";
import { site } from "@/content/site";
import type { VisitorForm } from "@/lib/fest/submission-model";
import { useSeen } from "@/lib/hooks";
import { showerFrom } from "./Motion";

const HCaptcha = lazy(() => import("@hcaptcha/react-hcaptcha"));
const web3FormsSiteKey = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "date" | "textarea" | "select" | "chips" | "ratings";
  placeholder?: string;
  maxLength?: number;
  options?: string[];
  optional?: boolean;
  wide?: boolean;
};

function problem(field: Field, value: string): string | null {
  if (field.maxLength && value.length > field.maxLength) return `Use at most ${field.maxLength} characters.`;
  if (!value) return field.optional ? null : field.type === "select" || field.type === "chips" || field.type === "ratings" ? "Pick one." : "Fill this in.";
  if (field.type === "email" && !/^\S+@\S+\.\S+$/.test(value)) return "Check the email address.";
  if (field.type === "number" && (!/^\d+$/.test(value) || Number(value) < 1)) return "Enter a whole number of at least 1.";
  if (field.type === "tel" && value.replace(/\D/g, "").length !== 10) return "Use a 10-digit number.";
  return null;
}

export function SiteForm({ fields, button, note, id, children, web3FormsKey, visitorForm }: {
  fields: Field[]; button: string; note?: ReactNode; id: string; children?: ReactNode; web3FormsKey?: string; visitorForm?: VisitorForm;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const sendsEmail = web3FormsKey !== undefined;
  const submission = useRef<{ payload: string; requestId: string } | null>(null);
  const captcha = useRef<HCaptchaInstance>(null);
  const captchaToken = useRef("");
  const [captchaSettled, setCaptchaSettled] = useState(false);
  const [captchaArea, captchaNearby] = useSeen<HTMLDivElement>("300px 0px");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    setSendError("");
    const answers = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, String(value).trim()]));
    const found: Record<string, string> = {};
    for (const field of fields) {
      const text = problem(field, answers[field.name] ?? "");
      if (text) found[field.name] = text;
    }
    setErrors(found);
    const first = fields.find((field) => found[field.name]);
    if (first) {
      document.getElementById(`${id}-${first.name}`)?.focus();
      setDone(false);
      return;
    }
    if (visitorForm) {
      setSending(true);
      setDone(false);
      try {
        const payload = JSON.stringify(answers);
        if (submission.current?.payload !== payload) submission.current = { payload, requestId: crypto.randomUUID() };
        const response = await fetch(`${backend}/api/v1/${visitorForm}`, {
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...answers, requestId: submission.current.requestId }),
          signal: AbortSignal.timeout(10000),
        });
        const result = await response.json();
        if (!response.ok) {
          const issues = (result.errors ?? []) as { path: string; message: string }[];
          const fieldIssues = Object.fromEntries(issues.filter(({ path }) => fields.some(({ name }) => name === path))
            .map(({ path, message }) => [path, message]));
          setErrors(fieldIssues);
          const firstIssue = fields.find(({ name }) => fieldIssues[name]);
          if (firstIssue) document.getElementById(`${id}-${firstIssue.name}`)?.focus();
          else setSendError(result.message ?? "Could not send. Try again.");
          return;
        }
        form.reset();
        submission.current = null;
      } catch {
        setSendError("Could not send. Try again.");
        return;
      } finally {
        setSending(false);
      }
    } else if (sendsEmail) {
      if (!web3FormsKey) {
        setSendError("The contact form is unavailable. You can email us directly.");
        return;
      }
      const token = captchaToken.current;
      if (!token) {
        setSendError("Complete the spam check before sending.");
        captchaArea.current?.focus();
        return;
      }
      captchaToken.current = "";
      setSending(true);
      setDone(false);
      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            ...answers,
            access_key: web3FormsKey,
            "h-captcha-response": token,
            subject: `Odyssey Contact · ${answers.topic}`,
          }),
          signal: AbortSignal.timeout(10000),
        });
        const result = await response.json();
        if (!response.ok || result.success !== true) {
          setSendError("Could not send your message. Try again or email us directly.");
          return;
        }
        form.reset();
      } catch {
        setSendError("Could not send your message. Try again or email us directly.");
        return;
      } finally {
        captcha.current?.resetCaptcha();
        setSending(false);
      }
    }
    setDone(true);
    showerFrom(submitter);
  };

  return (
    <form className="form" method={sendsEmail || visitorForm ? "post" : undefined} onSubmit={submit} onInput={() => done && setDone(false)} noValidate>
      {fields.map((field) => {
        const key = `${id}-${field.name}`;
        const error = errors[field.name];
        const radio = field.type === "chips" || field.type === "ratings";
        const shared = {
          id: key,
          name: field.name,
          placeholder: field.placeholder,
          disabled: Boolean(visitorForm && sending),
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${key}-error` : undefined,
        };
        return (
          <div key={field.name} className={`field ${field.wide || field.type === "textarea" || radio ? "wide" : ""}`}>
            {radio ? (
              <fieldset>
                <legend className={field.type === "ratings" ? "big" : undefined}>{field.label}</legend>
                <div className={field.type}>
                  {field.options?.map((option, i) => (
                    <label key={option}>
                      <input type="radio" name={field.name} value={field.type === "ratings" ? i + 1 : option}
                        id={i === 0 ? key : undefined} disabled={shared.disabled} aria-invalid={shared["aria-invalid"]} aria-describedby={shared["aria-describedby"]} />
                      <span>{field.type === "ratings" && <b>{i + 1}</b>}{option}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : (
              <>
                <label htmlFor={key}>{field.label}{field.optional && <small> (optional)</small>}</label>
                {field.type === "textarea" ? (
                  <textarea {...shared} rows={4} maxLength={field.maxLength} />
                ) : field.type === "select" ? (
                  <select {...shared} defaultValue="">
                    <option value="" disabled={!field.optional}>{field.placeholder}</option>
                    {field.options?.map((option) => <option key={option}>{option}</option>)}
                  </select>
                ) : (
                  <input {...shared} type={field.type ?? "text"} maxLength={field.maxLength} min={field.type === "number" ? 1 : undefined} />
                )}
              </>
            )}
            {error && <p className="field-error" id={`${key}-error`}>{error}</p>}
          </div>
        );
      })}
      {web3FormsKey && (
        <div className="wide form-captcha" ref={captchaArea} role="group" aria-label="Spam check" tabIndex={-1}>
          {!captchaSettled && <p role="status">Loading spam check…</p>}
          {captchaNearby && (
            <Suspense fallback={null}>
              <HCaptcha
                ref={captcha}
                sitekey={web3FormsSiteKey}
                size="compact"
                reCaptchaCompat={false}
                onReady={() => setCaptchaSettled(true)}
                onVerify={(token) => { captchaToken.current = token; setSendError(""); }}
                onExpire={() => { captchaToken.current = ""; }}
                onError={() => {
                  captchaToken.current = "";
                  setCaptchaSettled(true);
                  setSendError("The spam check could not load. Reload the page or email us directly.");
                }}
              />
            </Suspense>
          )}
        </div>
      )}
      {children}
      <div className="form-end wide">
        <button type="submit" className="btn btn-maroon" disabled={sending}>{sending ? "Sending…" : button}</button>
        {note && <p>{note}</p>}
      </div>
      {sendError && <p className="wide field-error" role="alert">{sendError}</p>}
      <div className="wide" role="status">
        {done && (sendsEmail ? <p className="not-sent">Message sent.</p> : visitorForm ? <p className="not-sent">Submitted. Thank you.</p> : <NotSent />)}
      </div>
    </form>
  );
}

export { SiteForm as DemoForm };

export function NotSent({ what = "This form is not connected yet, so nothing was sent or saved." }: { what?: string }) {
  return (
    <p className="not-sent">
      <strong>Demo only.</strong> {what} To reach the team now, write to <a href={`mailto:${site.email}`}>{site.email}</a>.
    </p>
  );
}

/** A button for something that needs a service the site does not have yet. */
export function DemoButton({ children, className, what }: { children: ReactNode; className: string; what?: string }) {
  const [told, setTold] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setTold(true)}>{children}</button>
      {told && <NotSent what={what} />}
    </>
  );
}
