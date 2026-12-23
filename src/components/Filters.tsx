"use client";

type Props = { label: string; options: string[]; value: string; onChange: (value: string) => void; className?: string };

export function Filters({ label, options, value, onChange, className = "" }: Props) {
  return (
    <div className={`pills filters ${className}`} role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option} type="button" className="pill" aria-pressed={option === value} onClick={() => onChange(option)}>{option}</button>
      ))}
    </div>
  );
}
