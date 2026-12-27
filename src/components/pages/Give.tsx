"use client";

import { useState, type MouseEvent } from "react";
import { shagunAmounts } from "@/content/family";
import { NotSent } from "../Form";
import { showerFrom } from "../Motion";

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export function Give() {
  const [amount, setAmount] = useState(501);
  const [other, setOther] = useState(false);
  const [told, setTold] = useState(false);
  const [coins, setCoins] = useState(0);
  // A small game: every eleventh coin, a lucky number for shagun, brings confetti.
  const toss = (event: MouseEvent<HTMLButtonElement>) => {
    setCoins(coins + 1);
    if ((coins + 1) % 11 === 0) showerFrom(event.currentTarget);
  };
  const pick = (value: number) => { setAmount(value); setOther(false); setTold(false); };
  return (
    <div className="wrap give">
      <button type="button" className="shagun-envelope" onClick={toss} aria-label={`Drop a lucky coin in the envelope. ${coins} so far, just for fun`}>
        <span className="note" key={amount}>{amount > 0 ? rupees(amount) : "₹"}</span>
        {coins > 0 && <span className="toss" key={coins}>₹1</span>}
        <span className="shagun-front"><i className="stitches" /><img src="/img/emblem.webp" alt="" /><span className="coin">{coins || "₹1"}</span></span>
        <span className="shagun-hint">{coins ? `${coins} lucky ${coins === 1 ? "coin" : "coins"}. Pretend money, real luck.` : "Tap the envelope for a lucky coin"}</span>
      </button>
      <section className="card cream stack">
        <h2 className="big">Choose an amount</h2>
        <p>The extra one rupee is for luck.</p>
        <div className="amounts" role="group" aria-label="Amount">
          {shagunAmounts.map((value) => <button key={value} type="button" aria-pressed={!other && value === amount} onClick={() => pick(value)}>{rupees(value)}</button>)}
          <button type="button" className="other" aria-pressed={other} onClick={() => { setOther(true); setTold(false); }}>Other amount</button>
        </div>
        {other && <label className="label">Amount in rupees<input className="text-input" type="number" min={1} step={1} autoFocus onChange={(event) => { setAmount(Math.max(0, Math.floor(Number(event.target.value)))); setTold(false); }} /></label>}
        <button type="button" className="btn btn-rani" disabled={amount < 1} onClick={() => setTold(true)}>{amount > 0 ? `Give ${rupees(amount)}` : "Enter an amount"}</button>
        <div role="status">{told && <NotSent what="Payments are not connected yet, so no money was taken." />}</div>
        <p className="small">Where the money goes will be listed here once it is confirmed.</p>
      </section>
    </div>
  );
}
