"use client";

import type { CSSProperties, ReactNode } from "react";
import { useSeen } from "@/lib/hooks";

/** Fades its content up once, the first time it is seen. `delay` is in milliseconds. */
export function Reveal({ children, className = "", delay = 0, style }: { children: ReactNode; className?: string; delay?: number; style?: CSSProperties }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <div ref={ref} className={`reveal ${seen ? "seen" : ""} ${className}`} style={{ ...style, transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
