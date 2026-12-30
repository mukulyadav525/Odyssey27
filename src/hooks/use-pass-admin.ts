"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ApplicationSummary, PassDashboard, PassHistory, ScanResult } from "@/app/api/(modules)/v1/passes/passes.types";

export type StaffRequest = (path: string, init?: RequestInit) => Promise<Response>;
type Details = ApplicationSummary & { phone: string; history: PassHistory[] };
type Command = { action: string; version: number; [key: string]: string | number | boolean | null };
type PanelState = {
  dashboard: PassDashboard | null; detail: Details | null; loading: boolean; busy: boolean; error: string; message: string; filters: string; before: number | null;
  filter: (next: string) => void; nextPage: (before: number | null) => void; refresh: () => Promise<void>;
  select: (id: number | null) => Promise<void>; save: (path: string, input: Command) => Promise<void>;
  download: () => Promise<void>;
};

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "The passes service is unavailable.";
}

function json(method: string, body: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export function usePassAdmin(request: StaffRequest): PanelState {
  const [dashboard, setDashboard] = useState<PassDashboard | null>(null);
  const [detail, setDetail] = useState<Details | null>(null);
  const [filters, setFilters] = useState("");
  const [before, nextPage] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const refreshControl = useRef<AbortController | null>(null);
  const detailControl = useRef<AbortController | null>(null);
  const selected = useRef<number | null>(null);
  const saving = useRef(false);
  const retry = useRef(new Map<string, string>());

  const refresh = useCallback(async (): Promise<void> => {
    refreshControl.current?.abort();
    const controller = new AbortController();
    refreshControl.current = controller;
    const query = new URLSearchParams(filters);
    if (before) query.set("before", String(before));
    setLoading(true);
    setError("");
    try {
      const response = await request(`passes?${query}`, { signal: controller.signal });
      const value: PassDashboard = await response.json();
      if (!controller.signal.aborted) setDashboard(value);
    } catch (failure) {
      if (!controller.signal.aborted) setError(errorMessage(failure));
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [before, filters, request]);

  useEffect((): (() => void) => {
    void refresh();
    return (): void => refreshControl.current?.abort();
  }, [refresh]);

  useEffect((): (() => void) => (): void => detailControl.current?.abort(), []);

  function filter(next: string): void {
    nextPage(null);
    setFilters(next);
  }

  async function select(id: number | null): Promise<void> {
    detailControl.current?.abort();
    selected.current = id;
    setDetail(null);
    if (id === null) return;
    const controller = new AbortController();
    detailControl.current = controller;
    try {
      const response = await request(`passes/applications/${id}`, { signal: controller.signal });
      const value: Details = await response.json();
      if (!controller.signal.aborted) setDetail(value);
    } catch (failure) {
      if (!controller.signal.aborted) setError(errorMessage(failure));
    }
  }

  async function save(path: string, input: Command): Promise<void> {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    const key = JSON.stringify([path, input]);
    const requestId = retry.current.get(key) ?? crypto.randomUUID();
    retry.current.set(key, requestId);
    try {
      const response = await request(path, json("PATCH", { ...input, requestId }));
      const receipt: { affected?: number } = await response.json();
      retry.current.delete(key);
      setMessage(input.action === "clear" ? "Pass data cleared. Registration is paused."
        : receipt.affected === undefined ? "Saved." : `Review closed. Applications marked not selected: ${receipt.affected}.`);
      if (input.action === "clear") await select(null);
      await refresh();
      if (selected.current !== null) await select(selected.current);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  async function download(): Promise<void> {
    try {
      const response = await request(`passes/export?${filters}`);
      const address = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = address;
      link.download = "odyssey-passes.csv";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout((): void => URL.revokeObjectURL(address), 1000);
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }

  return { dashboard, detail, loading, busy, error, message, filters, before, filter, nextPage, refresh, select, save, download };
}

type Scanner = { busy: boolean; result: ScanResult | null; error: string; verify: (code: string) => Promise<void> };

export function usePassScanner(request: StaffRequest, onCheck: () => Promise<void>): Scanner {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const last = useRef<{ code: string; requestId: string } | null>(null);

  async function verify(code: string): Promise<void> {
    if (pending.current) return;
    setResult(null);
    setError("");
    if (!/^[A-Za-z0-9_-]{43}$/.test(code)) {
      setError("Enter an Odyssey pass code.");
      return;
    }
    pending.current = true;
    setBusy(true);
    if (last.current?.code !== code) last.current = { code, requestId: crypto.randomUUID() };
    try {
      const response = await request("passes/verify", json("POST", last.current));
      const check: ScanResult = await response.json();
      last.current = null;
      setResult(check);
      void onCheck();
    } catch (failure) {
      setError(`Verification unavailable. ${errorMessage(failure)}`);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return { busy, result, error, verify };
}
