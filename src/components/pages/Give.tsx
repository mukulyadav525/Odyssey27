"use client";

import { useState } from "react";
import { shagunAmounts } from "@/content/family";
import { NotSent } from "../Form";

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export function Give() {
  const [amount, setAmount] = useState(501);
  const [other, setOther] = useState(false);
  const [told, setTold] = useState(false);
  const pick = (value: number) => { setAmount(value); setOther(false); setTold(false); };
  return (
    <div className="wrap give">
      <div className="shagun-envelope" aria-hidden>
        <span className="note" key={amount}>{amount > 0 ? rupees(amount) : "₹"}</span>
        <div><img src="/img/odyssey-logo.webp" alt="" /><span className="coin">₹1</span></div>
      </div>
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
