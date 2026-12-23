import { Fragment } from "react";

/** Words that appear one after another, as if typed, once the text around them is seen. */
export function Typed({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>{i > 0 && " "}<span className="typed-word" style={{ "--n": i } as React.CSSProperties}>{word}</span></Fragment>
  ));
}
