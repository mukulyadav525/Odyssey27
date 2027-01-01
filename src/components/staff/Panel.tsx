"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { severities, type Announcement, type EventRecord, type StaffArtist, type StaffWorkspace } from "@/lib/fest/model";
import { getStaffSections, type StaffRole, type StaffSection } from "@/lib/staff/access";
import { StaffAccess, StaffAudit } from "./StaffAccess";
import { Actions, Field } from "./fields";
import { ArtistEditor, artistStatus, NoticeEditor, noticeStatus } from "./PublishingEditor";
import { EventEditor, ScheduleEditor } from "./ScheduleEditor";
import { Newsletter } from "./Newsletter";
import { Submissions } from "./Submissions";
import { Passes } from "./Passes";

const base = "/api/v1/control/mvp";
const themeKey = "odd-theme";
async function responseError(response: Response) {
  try {
    const data = await response.json();
    return [data.message, ...(data.errors ?? []).map(({ path, message }: { path: string; message: string }) => path ? `${path}: ${message}` : message)]
      .filter(Boolean).join(" ") || "Request failed.";
  } catch { return "Request failed."; }
}

function mergeRecords<RecordType extends { id: number }>(records: RecordType[], updates: RecordType[]) {
  const merged = new Map(records.map((record) => [record.id, record]));
  for (const update of updates) merged.set(update.id, update);
  return [...merged.values()];
}

function mergeAnnouncements(records: Announcement[], update: Announcement) {
  return mergeRecords(records, [update]).sort((a, b) =>
    severities.indexOf(b.severity) - severities.indexOf(a.severity) || a.sortOrder - b.sortOrder || b.id - a.id);
}

function applySave(workspace: StaffWorkspace, path: string, saved: unknown): StaffWorkspace {
  const [module, , action] = path.split("/");
  if (module === "artists") {
    const artists = mergeRecords(workspace.artists, [saved as StaffArtist])
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
    return { ...workspace, artists };
  }
  if (module === "announcements") {
    return { ...workspace, announcements: mergeAnnouncements(workspace.announcements, saved as Announcement) };
  }
  if (action === "sessions") {
    const { event, announcement } = saved as { event: EventRecord; announcement: Announcement | null };
    return {
      ...workspace, events: mergeRecords(workspace.events, [event]),
      announcements: announcement ? mergeAnnouncements(workspace.announcements, announcement) : workspace.announcements,
    };
  }
  const events = module === "schedule" ? (saved as { events: EventRecord[] }).events : [saved as EventRecord];
  return { ...workspace, events: mergeRecords(workspace.events, events) };
}

function PanelHeading({ children }: { children: ReactNode }) {
  return <header className="odd-header">
    <div className="odd-brand">
      <img src="/img/odyssey-logo.webp" alt="" width="797" height="851" />
      <h1>Odyssey staff panel</h1>
    </div>
    <Actions>{children}</Actions>
  </header>;
}

export function Panel({ role, email }: { role: StaffRole; email: string }): React.JSX.Element {
  const tabs = getStaffSections(role);
  const [workspace, setWorkspace] = useState<StaffWorkspace | null>(null);
  const [tab, setTab] = useState<StaffSection>(tabs[0]);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [editor, setEditor] = useState<{ artist: StaffArtist | null } | { notice: Announcement | null } | { event: EventRecord | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [eventQuery, setEventQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [artistQuery, setArtistQuery] = useState("");
  const [noticeQuery, setNoticeQuery] = useState("");
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(themeKey);
      if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
    } catch {}
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem(themeKey, next); } catch {}
  }

  const themeButton = <button type="button" onClick={toggleTheme}>{theme === "dark" ? "Light mode" : "Dark mode"}</button>;

  useEffect((): (() => void) => {
    const returning = (event: PageTransitionEvent): void => { if (event.persisted) window.location.reload(); };
    addEventListener("pageshow", returning);
    return (): void => removeEventListener("pageshow", returning);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const privateFetch = useCallback(async (path: string, options?: RequestInit): Promise<Response> => {
    const response = await fetch(`${base}/${path}`, { ...options, cache: "no-store" });
    if (response.status === 401) window.location.replace("/mvp");
    const currentRole = response.headers.get("X-Staff-Role");
    if (response.ok && currentRole && currentRole !== role) {
      window.location.reload();
      throw new Error("Your staff role changed.");
    }
    if (!response.ok) throw new Error(await responseError(response));
    return response;
  }, [role]);

  const reload = useCallback(async (signal?: AbortSignal): Promise<void> => {
    setBusy(true);
    setError("");
    try {
      const result = await privateFetch("workspace", { signal });
      const data: StaffWorkspace = await result.json();
      if (!signal?.aborted) setWorkspace(data);
    } catch (failure) {
      if (!signal?.aborted) setError(failure instanceof Error ? failure.message : "Unable to reload.");
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }, [privateFetch]);

  useEffect((): (() => void) => {
    const controller = new AbortController();
    void reload(controller.signal);
    return (): void => controller.abort();
  }, [reload]);

  async function save(path: string, input: unknown, edit = false): Promise<boolean> {
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const form = input instanceof FormData;
      const result = await privateFetch(path, {
        method: edit ? "PATCH" : "POST",
        headers: form ? undefined : { "Content-Type": "application/json" },
        body: form ? input : JSON.stringify(input),
      });
      const saved: unknown = await result.json();
      setWorkspace((previous) => previous && applySave(previous, path, saved));
      setStatus(result.headers.get("X-Cache-Refresh") === "pending" ? "Saved. Schedule cache refresh is pending." : "Saved.");
      return true;
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to save.");
      return false;
    } finally { setBusy(false); }
  }

  const photo = useCallback(async (id: number) => (await privateFetch(`artists/${id}/photo`)).blob(), [privateFetch]);
  const canLeave = () => !busy && (!dirty || window.confirm("Discard unsaved changes?"));
  const close = () => { setEditor(null); setDirty(false); setError(""); };
  const selectTab = (next: StaffSection) => {
    if (next === tab || !canLeave()) return;
    close(); setTab(next); setError(""); setStatus("");
  };

  const events = (workspace?.events ?? []).filter((event) => event.isArchived === showArchived &&
    `${event.name} ${event.club} ${event.category}`.toLowerCase().includes(eventQuery.trim().toLowerCase()));
  const artists = (workspace?.artists ?? []).filter(({ name, role, badge }) =>
    `${name} ${role} ${badge ?? ""}`.toLowerCase().includes(artistQuery.trim().toLowerCase()));
  const notices = (workspace?.announcements ?? []).filter(({ title, message }) =>
    `${title} ${message}`.toLowerCase().includes(noticeQuery.trim().toLowerCase()));
  const festivalTab = tab === "Events" || tab === "Schedule" || tab === "Artists" || tab === "Notices";
  const editorOptions = { busy, error, close, editGuard: setDirty };

  return <main className="odd calm" data-theme={theme}>
    <PanelHeading>
      {themeButton}
      <span>{email} · {role}</span>
      {festivalTab && <button onClick={(): void => { void reload(); }} disabled={busy}>Reload data</button>}
      <form action="/api/v1/auth/logout?next=mvp" method="post" onSubmit={(event): void => {
        if (!canLeave()) event.preventDefault();
      }}><button type="submit">Sign out</button></form>
    </PanelHeading>
    <nav className="odd-actions odd-nav odd-section-nav" aria-label="Staff sections">
      {tabs.map((item) => <button key={item} aria-pressed={item === tab} onClick={() => selectTab(item)}>{item}</button>)}
    </nav>
    {(error || status) && <div className="odd-status">{error ? <p role="alert">{error}</p> : <p role="status">{status}</p>}</div>}
    {festivalTab && !workspace && busy && <p role="status">Loading staff data…</p>}
    {tab === "Staff access" && <StaffAccess request={privateFetch} email={email} />}
    {tab === "Audit log" && <StaffAudit request={privateFetch} />}
    {tab === "Passes" && <Passes request={privateFetch} />}
    {tab === "Newsletter" && <Newsletter request={privateFetch} />}
    {tab === "Submissions" && <Submissions request={privateFetch} editGuard={setDirty} />}
    {tab === "Events" && workspace && <>
      <button className="odd-primary" disabled={busy} onClick={() => { if (canLeave()) { setError(""); setEditor({ event: null }); } }}>Add event</button>
      {editor && "event" in editor && <EventEditor key={editor.event?.id ?? "new"} event={editor.event} save={save} {...editorOptions} />}
      <div className="odd-fields">
        <Field label="Search events" type="search" value={eventQuery} onChange={(event) => setEventQuery(event.target.value)} />
        <label className="odd-check"><input type="checkbox" checked={showArchived} onChange={(event) => setShowArchived(event.target.checked)} />Archived events</label>
      </div>
      {!events.length && <p>No matching events.</p>}
      <ul className="odd-list">{events.map((event) => <li key={event.id}>
        <div><strong>{event.name}</strong><span>{event.category} · {event.club} · {event.sessions.length} sessions</span></div>
        <Actions>
          <button disabled={busy} onClick={() => { if (canLeave()) { setError(""); setEditor({ event }); } }}>Edit</button>
          <button disabled={busy || dirty} onClick={() => {
            if (window.confirm(`${event.isArchived ? "Restore" : "Archive"} ${event.name}?`)) {
              void save(`events/${event.id}`, { isArchived: !event.isArchived, updatedAtMs: event.updatedAtMs }, true);
            }
          }}>{event.isArchived ? "Restore" : "Archive"}</button>
        </Actions>
      </li>)}</ul>
    </>}
    {tab === "Schedule" && workspace && <ScheduleEditor events={workspace.events} save={save} busy={busy} error={error} editGuard={setDirty} clearError={() => setError("")} />}
    {tab === "Artists" && workspace && <>
      <button className="odd-primary" onClick={() => { if (canLeave()) { setError(""); setEditor({ artist: null }); } }}>Add artist</button>
      {editor && "artist" in editor && <ArtistEditor key={editor.artist?.id ?? "new"} artist={editor.artist} save={save} {...editorOptions} photo={photo} />}
      <div className="odd-fields odd-search"><Field label="Search artists" type="search" value={artistQuery} onChange={(event) => setArtistQuery(event.target.value)} /></div>
      {!artists.length && <p>No matching artists.</p>}
      <ul className="odd-list">{artists.map((artist) => <li key={artist.id}>
        <div><strong>{artist.name}</strong><span>{artist.role} · {artistStatus(artist)}</span></div>
        <Actions><button onClick={() => { if (canLeave()) { setError(""); setEditor({ artist }); } }}>Edit</button>
          {artist.isActive && <button disabled={busy || dirty} onClick={() => {
            if (!window.confirm(`Withdraw ${artist.name}?`)) return;
            const form = new FormData(); form.set("artist", JSON.stringify({ isActive: false }));
            void save(`artists/${artist.id}`, form, true);
          }}>Withdraw</button>}
        </Actions>
      </li>)}</ul>
    </>}
    {tab === "Notices" && workspace && <>
      <button className="odd-primary" onClick={() => { if (canLeave()) { setError(""); setEditor({ notice: null }); } }}>New announcement</button>
      {editor && "notice" in editor && <NoticeEditor key={editor.notice?.id ?? "new"} notice={editor.notice} events={role === "marketing" ? workspace.noticeEvents : workspace.events} save={save} {...editorOptions} />}
      <div className="odd-fields odd-search"><Field label="Search announcements" type="search" value={noticeQuery} onChange={(event) => setNoticeQuery(event.target.value)} /></div>
      {!notices.length && <p>No matching announcements.</p>}
      <ul className="odd-list">{notices.map((notice) => <li key={notice.id}>
        <div><strong>{notice.title}</strong><span>{notice.severity} · {noticeStatus(notice)}</span></div>
        <Actions><button onClick={() => { if (canLeave()) { setError(""); setEditor({ notice }); } }}>Edit</button>
          {notice.isActive && <button disabled={busy || dirty} onClick={() => {
            if (window.confirm(`Withdraw ${notice.title}?`)) void save(`announcements/${notice.id}`, { isActive: false }, true);
          }}>Withdraw</button>}
        </Actions>
      </li>)}</ul>
    </>}
  </main>;
}
