import { Word } from "@/components/Word";

/** Drawn stand-ins for the merch. Replace with product photos when there are samples. */
export function Product({ id, word }: { id: string; word: string }) {
  if (id === "tee") return (
    <div className="product tee">
      <svg viewBox="0 0 600 610" aria-hidden><path fill="#5d1004" d="M200 10L70 60 0 190 92 262 122 228V604H478V228L508 262 600 190 530 60 400 10C372 56 228 56 200 10Z" /><path fill="#350701" d="M200 10C228 56 372 56 400 10L384 4C356 38 244 38 216 4Z" /></svg>
      <img src="/img/dance.webp" alt="" /><img className="tee-frame" src="/img/arch.webp" alt="" /><Word text={word} still />
    </div>
  );
  if (id === "hoodie") return (
    <div className="product"><svg viewBox="0 0 400 400" aria-hidden><path fill="#f0a93b" d="M130 70L60 110 0 300 58 322 92 236V390H308V236L342 322 400 300 340 110 270 70Z" /><path fill="#d98f25" d="M200 8C146 8 118 44 122 92 142 122 258 122 278 92 282 44 254 8 200 8Z" /><path fill="#7a3f10" d="M200 36c-34 0-50 22-48 48 14 18 82 18 96 0 2-26-14-48-48-48Z" /><path fill="#d98f25" d="M124 290H276L292 356H108Z" /></svg><Word text={word} still /></div>
  );
  if (id === "tote") return (
    <div className="product tote"><svg viewBox="0 0 340 400" aria-hidden><path fill="none" stroke="#8a0f30" strokeWidth="16" d="M104 150V80a66 66 0 0 1 132 0v70" /><path fill="#a6133a" d="M34 122H306L330 396H10Z" /></svg><Word text={word} still /></div>
  );
  if (id === "cap") return (
    <div className="product cap"><svg viewBox="0 0 320 180" aria-hidden><path fill="#fbe8cf" d="M20 140C16 60 66 14 134 14S246 62 246 128L20 140Z" /><path fill="none" stroke="#d9b99b" strokeWidth="4" d="M134 14C112 48 104 94 106 134M134 14c30 34 44 74 46 117" /><path fill="#f0a93b" d="M118 134C170 112 268 108 312 142 304 164 262 160 118 150Z" /><circle cx="134" cy="13" r="8" fill="#f0a93b" /></svg></div>
  );
  if (id === "stickers") return <div className="product stickers">{[...word].map((letter) => <span key={letter}><Word text={letter} still /></span>)}</div>;
  return <div className="product scarf" />;
}
