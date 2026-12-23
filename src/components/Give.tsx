"use client";

import { useState } from "react";
import { shagunAmounts } from "@/content/family";
import { Box, Button, Text, place } from "./design";
import { useTell } from "./Shell";

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export function Give() {
  const tell = useTell();
  const [amount, setAmount] = useState(501);
  const [other, setOther] = useState("");
  const giving = other ? Math.floor(Number(other)) : amount;
  return (
    <Box as="section" at={[885, 600, 872, 640]} bg="#fbe8cf" round={54}>
      <Text as="h2" at={[60, 56]} size={36} line={130} weight={700} color="#5d1004" className="nowrap">Choose an amount</Text>
      <Text at={[60, 106]} size={26} line={130} color="#5d1004" className="nowrap">The extra one rupee is for luck.</Text>
      <div role="group" aria-label="Amount">
        {shagunAmounts.map((value, i) => (
          <button key={value} type="button" className="at amount" aria-pressed={!other && value === amount} style={place([60 + (i % 2) * 384, 168 + Math.floor(i / 2) * 126, 368, 108])} onClick={() => { setAmount(value); setOther(""); }}>
            {rupees(value)}
          </button>
        ))}
      </div>
      <Box at={[60, 424, 368, 82]} className="field-other">
        <input className="field" type="number" min={1} step={1} inputMode="numeric" aria-label="Other amount in rupees" placeholder="₹ Other amount" value={other} onChange={(event) => setOther(event.target.value)} />
      </Box>
      <Button at={[444, 424, 223, 81]} size={30} bg="#5d1004" color="#fbe8cf" onClick={() => tell(giving >= 1 ? "Payments are not connected yet, so no money was taken." : "Please enter an amount of at least ₹1.")}>
        Give {rupees(giving >= 1 && giving < 1e7 ? giving : 0)}
      </Button>
      <Text at={[60, 546, 740]} size={24} line={135} color="#5d1004">Where the money goes will be listed here once it is confirmed.</Text>
    </Box>
  );
}
