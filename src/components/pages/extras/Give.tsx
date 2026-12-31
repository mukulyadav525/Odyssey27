"use client";

import { useState, type MouseEvent } from "react";
import { shagunAmounts } from "@/content/family";
import { NotSent } from "@/components/Form";
import { showerFrom } from "@/components/Motion";
import { Word } from "@/components/Word";

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export function Give() {
  const [amount, setAmount] = useState(501);
  const [other, setOther] = useState("");
  const [told, setTold] = useState(false);
  const [coins, setCoins] = useState(0);
  // A small game: every eleventh coin, a lucky number for shagun, brings petals.
  const toss = (event: MouseEvent<HTMLButtonElement>) => {
    setCoins(coins + 1);
    if ((coins + 1) % 11 === 0) showerFrom(event.currentTarget);
  };
  const pick = (value: number) => { setAmount(value); setOther(""); setTold(false); };
  return (
    <div className="wrap give">
      <button type="button" className="shagun-envelope" onClick={toss} aria-label={`Drop a lucky coin in the envelope. ${coins} so far, just for fun`}>
        <span className="note" key={amount}>{amount > 0 ? rupees(amount) : "₹"}</span>
        {coins > 0 && <span className="toss" key={coins}>₹1</span>}
        <span className="shagun-front">
          <svg viewBox="0 0 720 640" preserveAspectRatio="none" aria-hidden><path fill="#c22a4b" d="M20 0H700L360 270Z" /><path fill="none" stroke="#f0a93b" strokeWidth="3" d="M12 8L360 284 708 8" /></svg>
          <img src="/img/rosette-red.webp" alt="" /><Word text="shagun" still />
          <span className="coin">{coins || "₹1"}</span>
        </span>
        <span className="shagun-hint">{coins ? `${coins} lucky ${coins === 1 ? "coin" : "coins"}. Pretend money, real luck.` : "Tap the envelope for a lucky coin"}</span>
      </button>
      <section className="card cream stack">
        <h2 className="big">Choose an amount</h2>
        <p>The extra one rupee is for luck.</p>
        <div className="amounts" role="group" aria-label="Amount">
          {shagunAmounts.map((value) => <button key={value} type="button" aria-pressed={other === "" && value === amount} onClick={() => pick(value)}>{rupees(value)}</button>)}
          <input className="text-input" type="number" min={1} step={1} value={other} placeholder="₹ Other amount" aria-label="Other amount in rupees" onChange={(event) => { setOther(event.target.value); setAmount(event.target.value ? Math.max(0, Math.floor(Number(event.target.value))) : 501); setTold(false); }} />
          <button type="button" className="btn btn-maroon" disabled={amount < 1} onClick={() => setTold(true)}>{amount > 0 ? `Give ${rupees(amount)}` : "Enter an amount"}</button>
        </div>
        <div role="status">{told && <NotSent what="Payments are not connected yet, so no money was taken." />}</div>
        <p className="small">Where the money goes will be listed here once it is confirmed.</p>
      </section>
    </div>
  );
}
