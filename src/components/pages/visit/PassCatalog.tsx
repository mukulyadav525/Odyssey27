"use client";

import { useEffect, useState } from "react";
import type { PassCategory } from "@/app/api/(modules)/v1/passes/passes.types";
import { Name } from "@/components/Name";
import { Reveal } from "@/components/Reveal";
import { festivalPass } from "@/content/getting-here";

export function PassCatalog() {
  const [catalog, setCatalog] = useState<PassCategory[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    void fetch("/api/v1/passes/catalog", { signal: request.signal, cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Pass list unavailable");
        return response.json() as Promise<PassCategory[]>;
      })
      .then((categories) => { if (!request.signal.aborted) setCatalog(categories); })
      .catch(() => { if (!request.signal.aborted) setFailed(true); });
    return () => request.abort();
  }, []);

  return (
    <section className="wrap" aria-label="Available passes">
      <div className="pass-catalog-head">
        <h2 className="mid">Choose your passes</h2>
      </div>
      {failed && <p role="alert">Could not load passes. Refresh the page to try again.</p>}
      {!catalog && !failed && <p role="status">Loading passes…</p>}
      {catalog?.length === 0 && <p>No passes are available right now.</p>}
      <div className="passes">
        {catalog?.map((pass, index) => (
          <Reveal key={pass.slug} delay={index % 4 * 65}>
            <article className="pass">
              <div className="pass-art">
                <img src={pass.picture} alt="" loading="lazy" decoding="async" />
              </div>
              <div className="pass-top">
                <p className="pass-day">{pass.days}</p>
                <h3><Name text={pass.name.replaceAll("-", " ")} /></h3>
                <p>{pass.text}</p>
              </div>
              <div className="pass-stub">
                <strong>{festivalPass.price}</strong>
                <a className="btn btn-maroon btn-small" href={pass.registrationUrl}
                  aria-label={`Apply for ${pass.name}`}>Apply</a>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
