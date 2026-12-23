"use client";

import { useId, useRef, type ReactNode } from "react";
import { Box, place, Text, type At } from "./design";
import { showerFrom } from "./Motion";
import { NOT_CONNECTED, useTell } from "./Shell";

/**
 * A form that checks its answers but has nowhere to send them yet.
 * When a service is chosen, send the answers from `submit` and change the message.
 */
export function Form({ at, children, done = NOT_CONNECTED, onDone, className, label }: { at: At; children: ReactNode; done?: string; onDone?: (answers: FormData) => void; className?: string; label?: string }) {
  const tell = useTell();
  const form = useRef<HTMLFormElement>(null);
  const submit = () => {
    const fields = [...(form.current?.elements ?? [])].filter((item): item is HTMLInputElement => "checkValidity" in item && "name" in item && Boolean(item.name));
    fields.forEach((field) => field.setAttribute("aria-invalid", String(!field.checkValidity())));
    const first = fields.find((field) => !field.checkValidity());
    if (!first) {
      showerFrom(form.current?.querySelector("[type=submit]"));
      if (form.current) onDone?.(new FormData(form.current));
      return tell(done);
    }
    first.focus();
    const name = first.labels?.[0]?.textContent ?? "";
    tell(first.validity.valueMissing ? `Please fill in: ${name}.` : `Please check: ${name}.`);
  };
  return (
    <form ref={form} className={`at ${className ?? ""}`} aria-label={label} style={place(at)} noValidate onSubmit={(event) => { event.preventDefault(); submit(); }}>
      {children}
    </form>
  );
}

type FieldProps = {
  /** Where the box is. The label sits above it unless `labelAt` says otherwise. */
  at: At;
  label: string;
  name: string;
  type?: "text" | "email" | "tel" | "number" | "date" | "textarea" | "select" | "search";
  placeholder?: string;
  options?: string[];
  optional?: boolean;
  hideLabel?: boolean;
  gap?: number;
  size?: number;
  labelSize?: number;
  labelColor?: string;
  className?: string;
  value?: string;
  onChange?: (value: string) => void;
};

export function Field({ at, label, name, type = "text", placeholder, options, optional, hideLabel, gap = 36, size = 26, labelSize = 22, labelColor = "#5d1004", className = "", value, onChange }: FieldProps) {
  const id = useId();
  const shared = {
    id, name, placeholder, required: !optional, className: "field", value,
    onChange: onChange && ((event: { target: { value: string } }) => onChange(event.target.value)),
    style: { fontSize: `${size / 16}rem` },
  };
  return (
    <Box at={at} className={`field-box ${className}`}>
      {hideLabel ? <label className="sr" htmlFor={id}>{label}</label> : (
        <Text as="div" at={[0, -gap]} size={labelSize} weight={700} line={130} color={labelColor} className="nowrap"><label htmlFor={id}>{label}</label></Text>
      )}
      {type === "textarea" ? <textarea {...shared} /> : type === "select" ? (
        <select {...shared} defaultValue={value === undefined ? "" : undefined}>
          <option value="" disabled>{placeholder}</option>
          {options?.map((option) => <option key={option}>{option}</option>)}
        </select>
      ) : (
        <input {...shared} type={type} min={type === "number" ? 1 : undefined} pattern={type === "tel" ? "\\D*(\\d\\D*){10,12}" : undefined} />
      )}
    </Box>
  );
}
