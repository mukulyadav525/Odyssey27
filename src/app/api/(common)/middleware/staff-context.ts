import { AsyncLocalStorage } from "node:async_hooks";
import type { StaffRole } from "@/lib/staff/access";

export type StaffActor = { id: number; email: string; role: StaffRole; sessionHash: string };
export type StaffRequest = { actor: StaffActor; method: string; target: string; committed: boolean; detail?: string };

const STAFF_CONTEXT = new AsyncLocalStorage<StaffRequest>();

export function getStaffRequest(): StaffRequest | undefined {
  return STAFF_CONTEXT.getStore();
}

export function withStaffContext<T>(context: StaffRequest, run: () => Promise<T>): Promise<T> {
  return STAFF_CONTEXT.run(context, run);
}
