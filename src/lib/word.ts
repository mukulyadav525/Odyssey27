import { glyphs } from "./glyphs";

// How far each letter tucks under the one before it, and the width of a space, in thousandths of an em.
const TUCK: Record<string, number> = { h: -117, b: -89, l: -77, k: -115, y: -34, d: -20, i: -18, g: -33, q: -30 };
const SPACE = 255;

export type SetLetter = { char: string; x: number; d: string };

/** Lays out a lowercase title in the team's lettering. Returns null if a letter was never drawn (j, x, z). */
export function setWord(text: string): { letters: SetLetter[]; width: number } | null {
  const letters: SetLetter[] = [];
  let x = 0;
  let previous = "";
  for (const char of text) {
    if (char === " ") {
      x += SPACE;
      previous = "";
      continue;
    }
    const glyph = glyphs[char];
    if (!glyph) return null;
    if (previous) x += TUCK[char] ?? -14;
    letters.push({ char, x, d: glyph[1] });
    x += glyph[0];
    previous = char;
  }
  return { letters, width: x };
}
