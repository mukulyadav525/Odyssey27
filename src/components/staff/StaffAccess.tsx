"use client";

import { useState, type FormEvent, type ReactElement } from "react";
import { STAFF_ROLES, USER_ROLES } from "@/lib/staff/access";
import type { StaffAuditEntry, UserAccount } from "@/app/api/(modules)/v1/users/users.types";
import { useStaffRecords } from "@/hooks/use-staff-records";
import type { StaffRequest } from "@/hooks/use-pass-admin";
import { Actions, Field, Select, string } from "./fields";

function filter(event: FormEvent<HTMLFormElement>, apply: (query: string) => void): void {
  event.preventDefault();
  const query = new URLSearchParams();
  for (const [name, value] of new FormData(event.currentTarget)) {
    if (typeof value === "string" && value.trim()) query.set(name, value.trim());
  }
  apply(query.toString());
}

function Paging({ before, next, pending, go }: {
  before: number | null; next: number | null; pending: boolean; go: (id: number | null) => void;
}): ReactElement | null {
  if (before === null && next === null) return null;
  return <Actions>
    <button disabled={pending || before === null} onClick={(): void => go(null)}>First page</button>
    <button disabled={pending || next === null} onClick={(): void => go(next)}>Next page</button>
  </Actions>;
}

export function StaffAccess({ request, email }: { request: StaffRequest; email: string }): ReactElement {
  const users = useStaffRecords<UserAccount>(request, "users");
  return <section className="odd-editor">
    <h3>Staff access</h3>
    <p className="odd-caption">Ask each staff member to sign in with Google before assigning their role.</p>
    <form className="odd-fields" onSubmit={(event): void => filter(event, users.filter)}>
      <Field name="search" label="Search email" type="search" maxLength={254} />
      <Actions><button disabled={users.busy}>Search</button></Actions>
    </form>
    {users.error && <p role="alert">{users.error}</p>}
    {users.busy && <p role="status">Loading users…</p>}
    {users.page?.items.length === 0 && <p>No matching users.</p>}
    <ul className="odd-list">
      {users.page?.items.map((user) => <li key={user.id}>
        <div><strong>{user.email}</strong><span>{user.role}</span></div>
        {user.email === email ? <span>Your account</span> : <form key={`${user.id}-${user.role}`} className="odd-actions"
          onSubmit={(event): void => {
            event.preventDefault();
            const role = string(new FormData(event.currentTarget), "role");
            if (role !== user.role) void users.update(`users/${user.id}`, { role, previousRole: user.role });
          }}>
          <Select name="role" label={`Role for ${user.email}`} defaultValue={user.role}>
            {USER_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
          </Select>
          <button type="submit" disabled={users.busy}>Save role</button>
        </form>}
      </li>)}
    </ul>
    <Paging before={users.before} next={users.page?.next ?? null} pending={users.busy} go={users.next} />
  </section>;
}

export function StaffAudit({ request }: { request: StaffRequest }): ReactElement {
  const audit = useStaffRecords<StaffAuditEntry>(request, "audit");
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [cleared, setCleared] = useState(false);

  async function clearAudit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (audit.busy || confirmation !== "CLEAR") return;
    if (await audit.update("audit", { action: "clear", confirmation }, "empty")) {
      setConfirmation(null);
      setCleared(true);
    }
  }

  return <section className="odd-editor">
    <h3>Audit log</h3>
    {confirmation === null ? <Actions>
      <button type="button" className="odd-warning" disabled={audit.busy} onClick={(): void => {
        setCleared(false);
        setConfirmation("");
      }}>Clear audit log…</button>
    </Actions> : <form className="odd-fields" onSubmit={(event): void => { void clearAudit(event); }}>
      <p className="odd-warning">This permanently deletes all audit entries, including entries outside the current filters.</p>
      <Field label="Type CLEAR to confirm" value={confirmation}
        onChange={(event): void => setConfirmation(event.target.value)} autoComplete="off" required />
      <Actions>
        <button className="odd-primary" disabled={audit.busy || confirmation !== "CLEAR"}>Permanently clear</button>
        <button type="button" disabled={audit.busy} onClick={(): void => setConfirmation(null)}>Cancel</button>
      </Actions>
    </form>}
    {cleared && <p role="status">Audit log cleared.</p>}
    <form className="odd-fields" onSubmit={(event): void => { setCleared(false); filter(event, audit.filter); }}>
      <Field name="search" label="Search staff email or action" type="search" maxLength={254} />
      <Select name="role" label="Role at time of action">
        <option value="">All roles</option>
        {STAFF_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
      </Select>
      <Actions><button disabled={audit.busy}>Apply filters</button></Actions>
    </form>
    {audit.error && <p role="alert">{audit.error}</p>}
    {audit.busy && <p role="status">Loading activity…</p>}
    {audit.page?.items.length === 0 && <p>No matching activity.</p>}
    <ul className="odd-list">
      {audit.page?.items.map((entry) => <li key={entry.id}>
        <div>
          <strong>{entry.method} {entry.target}</strong>
          <span>{entry.email} · {entry.role}{entry.detail ? ` · ${entry.detail}` : ""}</span>
        </div>
        <div className="odd-pass-row-actions">
          <span>{entry.outcome}{entry.status === null ? "" : ` · ${entry.status}`}</span>
          <time dateTime={new Date(entry.at).toISOString()}>{new Date(entry.at).toLocaleString()}</time>
        </div>
      </li>)}
    </ul>
    <Paging before={audit.before} next={audit.page?.next ?? null} pending={audit.busy} go={audit.next} />
  </section>;
}
