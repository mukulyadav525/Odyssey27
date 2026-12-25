/** The name of an event, a pass or a person's booking. Names are always set in DM Sans, so a list reads as one voice. */
export function Name({ text }: { text: string }) {
  return <span className="word name"><span>{text[0].toUpperCase() + text.slice(1)}</span></span>;
}
