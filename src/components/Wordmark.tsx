import { wordmark } from "@/lib/wordmark";

export function Wordmark({ className = "", gradient = false }: { className?: string; gradient?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 1136 383" role="img" aria-label="Band Baaja Odyssey">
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
        <path className="wm-top" d={wordmark.top} />
        <path className="wm-bottom" d={wordmark.bottom} />
      </g>
    </svg>
  );
}
