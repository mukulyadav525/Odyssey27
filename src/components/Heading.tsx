"use client";

import { useSeen } from "@/lib/hooks";
import { Word } from "./Word";

/** A section title that writes itself in when it is first seen. */
export function Heading({ text, className = "", level = 2 }: { text: string; className?: string; level?: 2 | 3 }) {
  const [ref, seen] = useSeen<HTMLHeadingElement>();
  const Tag = level === 2 ? "h2" : "h3";
  return (
    <Tag ref={ref} className={`heading ${seen ? "seen" : "unseen"} ${className}`}>
      <Word text={text} />
    </Tag>
  );
}
