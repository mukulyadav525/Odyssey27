import Link from "next/link";
import type { CSSProperties, MouseEventHandler, ReactNode } from "react";
import { setWord } from "@/lib/word";

/**
 * The building blocks every page is made of.
 *
 * `at` is [x, y, width, height] copied straight from the Figma frame, which is 1920 wide.
 * Positions are measured from the element that contains this one, as in Figma.
 * One rem is 16 design pixels and scales with the window, so the whole page keeps its proportions.
 * On phones everything drops into one column in reading order (see the end of globals.css).
 */
export type At = [x: number, y: number, w?: number, h?: number];

type Vars = CSSProperties & Record<`--${string}`, string | number | undefined>;

// "initial" switches a size off, so that it is not picked up from the element around it.
export const place = (at: At, more: Vars = {}): Vars => ({
  "--x": at[0], "--y": at[1], "--w": at[2] ?? "initial", "--h": at[3] ?? "initial", ...more,
});

type BoxProps = {
  at: At;
  bg?: string;
  round?: number;
  className?: string;
  style?: Vars;
  children?: ReactNode;
  as?: "div" | "section" | "article" | "li" | "ul" | "ol" | "form" | "figure" | "aside" | "nav" | "dl";
  /** Fades up the first time it is seen. */
  rise?: boolean;
  label?: string;
  id?: string;
};

export function Box({ at, bg, round, className = "", style, children, as: Tag = "div", rise, label, id }: BoxProps) {
  return (
    <Tag id={id} aria-label={label} data-rise={rise || undefined} data-wide={(at[0] === 0 && at[2] === 1920) || undefined} className={`at ${bg ? "filled" : ""} ${className}`} style={place(at, { background: bg, borderRadius: round ? `${round / 16}rem` : undefined, ...style })}>
      {children}
    </Tag>
  );
}

type TextProps = {
  at: At;
  size: number;
  weight?: number;
  /** Line height in percent, as Figma shows it. */
  line?: number;
  /** Headline setting: tight lines and letters. */
  tight?: boolean;
  /** Letter spacing in percent. */
  track?: number;
  color?: string;
  align?: "center" | "right";
  as?: "p" | "h1" | "h2" | "h3" | "h4" | "span" | "div" | "dt" | "dd" | "legend" | "address" | "time";
  className?: string;
  style?: Vars;
  children: ReactNode;
  rise?: boolean;
  id?: string;
};

export function Text({ at, size, weight, tight, line = tight ? 106 : 138, track = tight ? -2 : undefined, color, align, as: Tag = "p", className = "", style, children, rise, id }: TextProps) {
  return (
    <Tag
      id={id}
      data-rise={rise || undefined}
      className={`at text ${className}`}
      style={place([at[0], at[1], at[2]], {
        "--size": size, fontWeight: weight, lineHeight: line / 100, letterSpacing: track ? `${track / 100}em` : undefined, color, textAlign: align, ...style,
      })}
    >
      {children}
    </Tag>
  );
}

/**
 * A title in the team's Odyssey lettering, drawn as outlines. `size` is the type size.
 * Letters that were never drawn (j, x, z) fall back to DM Sans.
 */
export function Title({ text, at, size, color = "#fff3dc", as: Tag = "h2", className = "", write, rise, children }: {
  text: string; at?: At; size: number; color?: string; as?: "h1" | "h2" | "h3" | "h4" | "span"; className?: string;
  /** Letters write themselves in from the headline down. */
  write?: boolean; rise?: boolean; children?: ReactNode;
}) {
  const set = setWord(text);
  let style: Vars = { color, "--size": size };
  if (at) style = place([at[0], at[1]], style);
  return (
    <Tag data-rise={rise || undefined} data-write={write || undefined} className={`title ${at ? "at" : ""} ${className}`} style={style}>
      <span className="sr">{text}</span>
      {set ? (
        <svg aria-hidden viewBox={`-20 -420 ${set.width + 40} 1300`} style={{ aspectRatio: `${set.width + 40} / 1300`, "--ratio": (set.width + 40) / 1300 } as Vars}>
          {set.letters.map((letter, n) => (
            <g key={n} transform={`translate(${letter.x} 0)`}>
              <path d={letter.d} fillRule="evenodd" style={write ? { animationDelay: `${80 + n * 34}ms` } : undefined} />
            </g>
          ))}
        </svg>
      ) : (
        <span aria-hidden className="title-plain"><span>{text}</span></span>
      )}
      {children}
    </Tag>
  );
}

/** A picture in the jharokha window frame. */
export function Window({ at, src, alt = "", className = "", rise, children }: { at: At; src: string; alt?: string; className?: string; rise?: boolean; children?: ReactNode }) {
  return (
    <div data-rise={rise || undefined} className={`at window ${className}`} style={place(at)}>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
      <img src="/img/arch.webp" alt="" loading="lazy" decoding="async" />
      {children}
    </div>
  );
}

type ButtonProps = {
  at?: At;
  size?: number;
  bg?: string;
  color?: string;
  line?: string;
  weight?: number;
  round?: number;
  href?: string;
  onClick?: MouseEventHandler;
  type?: "button" | "submit";
  className?: string;
  pressed?: boolean;
  label?: string;
  children: ReactNode;
  rise?: boolean;
};

export function Button({ at, size = 24, bg = "#fbe8cf", color = "#5d1004", line, weight = 700, round, href, onClick, type = "button", className = "", pressed, label, children, rise }: ButtonProps) {
  const vars: Vars = { "--size": size, background: bg, color, fontWeight: weight, borderColor: line, borderWidth: line ? (bg === "transparent" ? ".125rem" : ".0625rem") : 0, borderRadius: round ? `${round / 16}rem` : undefined };
  const shared = { className: `button ${at ? "at" : ""} ${className}`, style: at ? place(at, vars) : vars, "aria-label": label, "data-rise": rise || undefined };
  if (href?.startsWith("/")) return <Link href={href} {...shared} onClick={onClick}>{children}</Link>;
  if (href) return <a href={href} {...shared} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{children}</a>;
  return <button type={type} onClick={onClick} aria-pressed={pressed} {...shared}>{children}</button>;
}

/** A plain picture at an exact spot. */
export function Picture({ at, src, alt = "", className = "", style, eager }: { at: At; src: string; alt?: string; className?: string; style?: Vars; eager?: boolean }) {
  return <img className={`at picture ${className}`} style={place(at, style)} src={src} alt={alt} loading={eager ? undefined : "lazy"} decoding="async" draggable={false} />;
}

/** The small dark label for anything that is still a draft, a sample or waiting on the team. */
export function Note({ at, size = 22, children }: { at: At; size?: number; children: ReactNode }) {
  return <Text at={at} size={size} weight={700} color="#fbe8cf" className="note" style={{ "--h": at[3] }}>{children}</Text>;
}

/** The type size at which a lettered title fits in `width`, up to `size`. */
export function fit(text: string, size: number, width: number) {
  const units = setWord(text)?.width ?? text.length * 390;
  return Math.min(size, (width / units) * 1000);
}

/** A photo cropped as in Figma: `crop` is [left, top, width, height] of the part shown, from 0 to 1. */
export function Crop({ at, src, alt = "", crop: [x, y, w, h] }: { at: At; src: string; alt?: string; crop: [number, number, number, number] }) {
  return (
    <span className="at crop" style={place(at)}>
      <img src={src} alt={alt} loading="lazy" decoding="async" style={{ width: `${100 / w}%`, height: `${100 / h}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} />
    </span>
  );
}

/** The outlined button that sits next to a filled one. */
export const OUTLINE = { bg: "transparent", color: "#fbe8cf", line: "#fbe8cf" };

/** The small gold label on a card. */
export function Tag({ at, size, bg = "#f0a93b", color = "#5d1004", className = "", children }: { at: At; size: number; bg?: string; color?: string; className?: string; children: ReactNode }) {
  return <Text as="span" at={at} size={size} weight={700} color={color} className={`tag ${className}`} style={{ "--h": at[3], background: bg }}>{children}</Text>;
}
