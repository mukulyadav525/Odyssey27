"use client";

import { useState } from "react";
import { useScrollProgress } from "@/lib/hooks";
import { Heading } from "../Heading";
import { PopupCard } from "../PopupCard";

const SCROLL_SHARE_FOR_UNFOLD = .75;
const SPACE_KEPT_FOR_NAV = 96;

export function StepInside() {
  const [unfolded, setUnfolded] = useState(true);
  const section = useScrollProgress<HTMLElement>((progress, element) => {
    const unfoldAmount = Math.min(1, progress / SCROLL_SHARE_FOR_UNFOLD);
    const content = element.querySelector<HTMLElement>(".h-inside-content");
    if (!content) return;
    const fitScale = Math.min(1, (innerHeight - SPACE_KEPT_FOR_NAV) / content.offsetHeight);
    element.style.setProperty("--unfold", String(unfoldAmount));
    element.style.setProperty("--fit", String(fitScale));
    element.classList.add("scrubbed");
    setUnfolded(unfoldAmount === 1);
  });

  return (
    <section ref={section} className="h-inside">
      <div className="h-inside-stage">
        <div className="h-inside-content">
          <div className="wrap h-inside-head">
            <Heading text="step inside" />
            <p>Every page of the wedding, inside one pop-up card. Turn it to find your room.</p>
          </div>
          <PopupCard unfolded={unfolded} />
        </div>
      </div>
    </section>
  );
}
