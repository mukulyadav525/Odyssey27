"use client";

import Link from "next/link";
import { useRef } from "react";
import { homeInvitation, wedding } from "@/content/fest";
import { site } from "@/content/site";
import { Word } from "../Word";
import { Wordmark } from "../Wordmark";

export function PassInvite() {
  const card = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="pass-trigger" aria-haspopup="dialog" onClick={() => card.current?.showModal()}>
        <img src="/img/odyssey-logo.webp" alt="" />
        {wedding.pass}
      </button>
      <dialog ref={card} className="pass-invite" aria-label={wedding.passTitle} data-lenis-prevent
        onClick={event => { if (event.target === event.currentTarget) card.current?.close(); }}>
        <article>
          <div className="pass-page">
            <p className="welcome"><Word text={homeInvitation} still /></p>
            <p><strong>{site.dates}</strong><br />{site.place}</p>
            <Link href="/passes" className="btn btn-maroon" onClick={() => card.current?.close()}>{wedding.view}</Link>
          </div>
          <div className="pass-cover" aria-hidden="true">
            <div className="pass-outside"><img src="/img/odyssey-logo.webp" alt="" /></div>
            <div className="pass-inside">
              <div className="pass-mandap" />
              <div className="pass-pop">
                <Wordmark />
                <strong>’27</strong>
              </div>
            </div>
          </div>
        </article>
        <button type="button" className="close-pass" aria-label="Close" onClick={() => card.current?.close()}>×</button>
      </dialog>
    </>
  );
}
