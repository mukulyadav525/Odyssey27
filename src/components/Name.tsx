/** The name of an event, a pass or a card, in DM Sans. The drawn lettering is kept for page and section titles. */
export function Name({ text }: { text: string }) {
  return <span className="name">{text.charAt(0).toUpperCase() + text.slice(1)}</span>;
}
