"use client";

import { useCallback, useEffect, useState } from "react";
import type { StaffPageResult } from "@/app/api/(modules)/v1/users/users.types";
import type { StaffRequest } from "./use-pass-admin";

type StaffRecords<Item> = {
  page: StaffPageResult<Item> | null;
  busy: boolean;
  error: string;
  before: number | null;
  filter: (query: string) => void;
  next: (id: number | null) => void;
  update: (path: string, body: unknown, resultView?: "reload" | "empty") => Promise<boolean>;
};

export function useStaffRecords<Item>(request: StaffRequest, path: string): StaffRecords<Item> {
  const [page, setPage] = useState<StaffPageResult<Item> | null>(null);
  const [query, setQuery] = useState("");
  const [before, next] = useState<number | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect((): (() => void) => {
    const controller = new AbortController();
    const params = new URLSearchParams(query);
    if (before !== null) params.set("before", String(before));

    async function load(): Promise<void> {
      setBusy(true);
      setError("");
      try {
        const response = await request(`${path}?${params}`, { signal: controller.signal });
        const data: StaffPageResult<Item> = await response.json();
        if (!controller.signal.aborted) setPage(data);
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "Could not load records.");
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }

    void load();
    return (): void => controller.abort();
  }, [request, path, query, before, refresh]);

  const update = useCallback(async (
    target: string, body: unknown, resultView: "reload" | "empty" = "reload",
  ): Promise<boolean> => {
    setBusy(true);
    setError("");
    try {
      await request(target, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      if (resultView === "empty") {
        setPage({ items: [], next: null });
        setBusy(false);
      } else {
        setRefresh((version) => version + 1);
      }
      return true;
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save the change.");
      setBusy(false);
      return false;
    }
  }, [request]);

  function filter(value: string): void {
    next(null);
    setQuery(value);
    setRefresh((version) => version + 1);
  }

  return { page, before, busy, error, filter, next, update };
}
