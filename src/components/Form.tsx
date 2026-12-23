"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { site } from "@/content/site";
import { showerFrom } from "./Motion";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "date" | "textarea" | "select" | "chips";
  placeholder?: string;
  options?: string[];
  optional?: boolean;
  wide?: boolean;
};

function problem(field: Field, value: string): string | null {
  if (!value) return field.optional ? null : field.type === "select" || field.type === "chips" ? "Pick one." : "Fill this in.";
  if (field.type === "email" && !/^\S+@\S+\.\S+$/.test(value)) return "Check the email address.";
  if (field.type === "tel" && value.replace(/\D/g, "").length !== 10) return "Use a 10-digit number.";
  return null;
}

/**
 * A form that checks its answers but has nowhere to send them yet.
 * When a backend is chosen, send `answers` from `submit` below and change the message.
 */
export function DemoForm({ fields, button, note, id, children }: { fields: Field[]; button: string; note?: ReactNode; id: string; children?: ReactNode }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const answers = Object.fromEntries([...new FormData(event.currentTarget)].map(([key, value]) => [key, String(value).trim()]));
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
    setDone(true);
    showerFrom((event.nativeEvent as SubmitEvent).submitter);
  };

  return (
    <form className="form" onSubmit={submit} onInput={() => done && setDone(false)} noValidate>
      {fields.map((field) => {
        const key = `${id}-${field.name}`;
        const error = errors[field.name];
        const shared = {
          id: key,
          name: field.name,
          placeholder: field.placeholder,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${key}-error` : undefined,
        };
        return (
          <div key={field.name} className={`field ${field.wide || field.type === "textarea" || field.type === "chips" ? "wide" : ""}`}>
            {field.type === "chips" ? (
              <fieldset>
                <legend>{field.label}</legend>
                <div className="chips">
                  {field.options?.map((option, i) => (
                    <label key={option}><input type="radio" name={field.name} value={option} id={i === 0 ? key : undefined} /><span>{option}</span></label>
                  ))}
                </div>
              </fieldset>
            ) : (
              <>
                <label htmlFor={key}>{field.label}{field.optional && <small> (optional)</small>}</label>
                {field.type === "textarea" ? (
                  <textarea {...shared} rows={4} />
                ) : field.type === "select" ? (
                  <select {...shared} defaultValue="">
                    <option value="" disabled>{field.placeholder}</option>
                    {field.options?.map((option) => <option key={option}>{option}</option>)}
                  </select>
                ) : (
                  <input {...shared} type={field.type ?? "text"} min={field.type === "number" ? 1 : undefined} />
                )}
              </>
            )}
            {error && <p className="field-error" id={`${key}-error`}>{error}</p>}
          </div>
        );
      })}
      {children}
      <div className="form-end wide">
        <button type="submit" className="btn btn-maroon">{button}</button>
        {note && <p>{note}</p>}
      </div>
      <div className="wide" role="status">{done && <NotSent />}</div>
    </form>
  );
}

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
