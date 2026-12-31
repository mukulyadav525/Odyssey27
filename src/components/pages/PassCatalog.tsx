"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PassCategory } from "@/app/api/(modules)/v1/passes/passes.types";
import { Name } from "@/components/Name";
import { Reveal } from "@/components/Reveal";
import { festivalPass, passes } from "@/content/getting-here";

export function PassCatalog() {
  const [catalog, setCatalog] = useState(passes);

  useEffect(() => {
    const request = new AbortController();
    void fetch("/api/v1/passes/catalog", { signal: request.signal })
      .then((response) => response.ok ? response.json() as Promise<PassCategory[]> : null)
      .then((categories) => { if (categories && !request.signal.aborted) setCatalog(categories); })
      .catch(() => {});
    return () => request.abort();
  }, []);

  return (
    <section className="wrap" aria-label="Available passes">
      <div className="pass-catalog-head">
        <h2 className="mid">Choose your passes</h2>
        <Link className="btn btn-line btn-small" href="/my-passes">View My Passes</Link>
      </div>
      {!catalog.length && <p>No passes are available right now.</p>}
      <div className="passes">
        {catalog.map((pass, index) => (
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
                <Link className="btn btn-maroon btn-small" href={`/my-passes?pass=${pass.slug}`}
                  aria-label={`Apply for ${pass.name}`}>Apply</Link>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
