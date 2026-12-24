import { wordmark } from "@/lib/wordmark";

export function Wordmark({ className = "", gradient = false, part }: { className?: string; gradient?: boolean; part?: "top" | "bottom" }) {
  return (
    <svg className={className} viewBox="0 0 1136 383" role="img" aria-label="Band Baaja Odyssey" aria-hidden={part === "bottom"}>
      {gradient && (
        <defs>
          <linearGradient id="wm" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset=".45" stopColor="#fff6e4" />
            <stop offset="1" stopColor="#fbd9ac" />
          </linearGradient>
        </defs>
      )}
      <g fill={gradient ? "url(#wm)" : "currentColor"}>
        {part !== "bottom" && <path d={wordmark.top} />}
        {part !== "top" && <path d={wordmark.bottom} />}
      </g>
    </svg>
  );
}
