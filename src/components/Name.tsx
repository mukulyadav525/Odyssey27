import { setWord } from "@/lib/word";
import { Word } from "./Word";

/** The name of an event, a pass or a place, in the Odyssey lettering. A name with a letter that was never drawn is set in DM Sans. */
export function Name({ text }: { text: string }) {
  if (text.toLowerCase().split(" ").every(setWord)) return <Word text={text} still />;
  return <span className="word name"><span>{text[0].toUpperCase() + text.slice(1)}</span></span>;
}
