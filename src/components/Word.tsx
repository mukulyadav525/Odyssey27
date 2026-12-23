import { setWord } from "@/lib/word";

/**
 * A title in the team's Odyssey lettering. It is drawn as outlines, so no font file is needed.
 * Screen readers get the plain text. j, x, z and numbers were never drawn, so a title that needs one is set in DM Sans.
 */
export function Word({ text, className = "", still = false }: { text: string; className?: string; still?: boolean }) {
  let order = 0;
  const parts = text.toLowerCase().split(" ").map(setWord);
  if (parts.includes(null)) return <span className={`word word-plain ${className}`}>{text}</span>;
  return (
    <span className={`word ${still ? "" : "word-in"} ${className}`}>
      <span className="sr">{text}</span>
      {parts.map((set, i) => set && (
          <svg key={i} aria-hidden viewBox={`-20 -420 ${set.width + 40} 1300`} style={{ width: `${(set.width + 40) / 1000}em` }}>
            {set.letters.map((letter, n) => (
              <g key={n} transform={`translate(${letter.x} 0)`}>
                <path d={letter.d} fillRule="evenodd" style={still ? undefined : { animationDelay: `${120 + order++ * 38}ms` }} />
              </g>
            ))}
          </svg>
      ))}
    </span>
  );
}
