"use client";

import { useEffect, useRef, useState } from "react";
import { Actions } from "./fields";

export function Newsletter({ request }: { request: (path: string, options?: RequestInit) => Promise<Response> }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [fallback, setFallback] = useState("");
  const pending = useRef<AbortController | null>(null);

  useEffect(() => () => pending.current?.abort(), []);

  async function copyRecipients() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setStatus("");
    setError("");
    setFallback("");
    try {
      const response = await request("newsletter", { signal: controller.signal });
      const { recipients, count } = await response.json() as { recipients: string; count: number };
      if (controller.signal.aborted) return;
      if (!count) {
        setStatus("No subscribers yet.");
        return;
      }
      try {
        await navigator.clipboard.writeText(recipients);
        if (!controller.signal.aborted) setStatus(`Copied ${count} ${count === 1 ? "address" : "addresses"}. Paste into BCC.`);
      } catch {
        if (!controller.signal.aborted) setFallback(recipients);
      }
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "Could not load subscribers.");
    } finally {
      if (pending.current === controller) pending.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  async function copyUnsubscribeLink() {
    const url = new URL("/unsubscribe", window.location.origin).href;
    setStatus("");
    setError("");
    setFallback("");
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Unsubscribe link copied.");
    } catch {
      setFallback(url);
    }
  }

  return <section className="odd-editor">
    <h2>Newsletter</h2>
    <Actions>
      <button type="button" className="odd-primary" disabled={busy} onClick={copyRecipients}>{busy ? "Loading…" : "Copy BCC list"}</button>
      <button type="button" disabled={busy} onClick={copyUnsubscribeLink}>Copy unsubscribe link</button>
    </Actions>
    {error && <p role="alert">{error}</p>}
    <p role="status">{status}</p>
    {fallback && <label>Copy manually
      <textarea readOnly value={fallback} rows={3} onFocus={(event) => event.currentTarget.select()} />
    </label>}
  </section>;
}
