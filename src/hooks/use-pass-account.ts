"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GuestPass, PassCategory, PassType } from "@/app/api/(modules)/v1/passes/passes.types";
import type { ApiResponse } from "@/app/api/(common)/utils/api-response.utils";

type AccountView = { available: boolean; account: GuestPass | null; catalog: PassCategory[] };
type PassAccountState = {
  view: AccountView | null;
  busy: boolean;
  error: string;
  auth: string | null;
  refresh: () => Promise<void>;
  apply: (name: string, phone: string, passes: PassType[]) => Promise<boolean>;
};

async function requestPass<Result>(path: string, init?: RequestInit): Promise<Result> {
  const response = await fetch(`/api/v1/${path}`, { cache: "no-store", ...init });
  if (!response.ok) {
    const problem: ApiResponse = await response.json().catch(() => ({}));
    throw new Error(problem.errors?.[0]?.message ?? problem.message ?? "The passes service is unavailable.");
  }
  return response.json() as Promise<Result>;
}

function post(body: unknown): RequestInit {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export function usePassAccount(): PassAccountState {
  const [view, setView] = useState<AccountView | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [auth, setAuth] = useState<string | null>(null);
  const current = useRef<AbortController | null>(null);
  const applying = useRef(false);
  const attempt = useRef<{ data: string; id: string } | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    setError("");
    try {
      const response = await requestPass<AccountView>("passes", { signal: controller.signal });
      if (!controller.signal.aborted) setView(response);
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "Could not load your pass.");
    }
  }, []);

  useEffect((): (() => void) => {
    const url = new URL(window.location.href);
    setAuth(url.searchParams.get("auth"));
    void refresh();
    return (): void => current.current?.abort();
  }, [refresh]);

  async function apply(name: string, phone: string, passes: PassType[]): Promise<boolean> {
    if (applying.current) return false;
    applying.current = true;
    setBusy(true);
    setError("");
    const data = JSON.stringify({ name, phone, passes });
    if (attempt.current?.data !== data) attempt.current = { data, id: crypto.randomUUID() };
    try {
      await requestPass("passes", post({ name, phone, passes, requestId: attempt.current.id }));
      attempt.current = null;
      await refresh();
      return true;
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not send your application.");
      return false;
    } finally {
      applying.current = false;
      setBusy(false);
    }
  }

  return { view, busy, error, auth, refresh, apply };
}
