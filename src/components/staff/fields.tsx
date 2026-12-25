"use client";

import { useEffect, useRef, type InputHTMLAttributes, type ReactNode } from "react";

export function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label>{label}<input {...props} /></label>;
}

export function Select({ label, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return <label>{label}<select {...props}>{children}</select></label>;
}

export function TextArea({ label, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return <label>{label}<textarea {...props} /></label>;
}

export function Check({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="odd-check"><input type="checkbox" {...props} />{label}</label>;
}

export function Actions({ children }: { children: ReactNode }) {
  return <div className="odd-actions">{children}</div>;
}

export const string = (data: FormData, key: string) => String(data.get(key) ?? "").trim();
export const checked = (data: FormData, key: string) => data.has(key);
export const number = (data: FormData, key: string) => Number(string(data, key));
export const timeMinutes = (value: string) => {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
};
export const toFestivalInput = (value: number | null | undefined) => value == null ? "" :
  new Date(value + 330 * 60_000).toISOString().slice(0, 16);
export const festivalTimestamp = (value: string) => value ? Date.parse(`${value}+05:30`) : null;


export function EditorHeading({ children }: { children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return <h2 ref={heading} tabIndex={-1}>{children}</h2>;
}
