"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { severities, type Announcement, type EventRecord, type StaffArtist, type Workspace } from "@/lib/fest/model";
import { Actions, Field } from "./fields";
import { ArtistEditor, artistStatus, NoticeEditor, noticeStatus } from "./PublishingEditor";
import { ScheduleEditor } from "./ScheduleEditor";

const base = "/api/v1/control/mvp";
const themeKey = "odd-theme";
const tabs = ["Schedule", "Artists", "Notices"] as const;
type Tab = (typeof tabs)[number];

function header(password: string) {
  const bytes = new TextEncoder().encode(`staff:${password}`);
  return `Basic ${btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""))}`;
}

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

function applySave(workspace: Workspace, path: string, saved: unknown): Workspace {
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

export function Panel() {
  const credential = useRef("");
  const operation = useRef(0);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [tab, setTab] = useState<Tab>("Schedule");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [editor, setEditor] = useState<{ artist: StaffArtist | null } | { notice: Announcement | null } | null>(null);
  const [busy, setBusy] = useState(false);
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

  const lock = useCallback(() => {
    operation.current += 1;
    credential.current = "";
    setWorkspace(null);
    setEditor(null);
    setDirty(false);
    setBusy(false);
    setError("");
    setStatus("");
    setTab("Schedule");
  }, []);

  useEffect(() => {
    const leaving = () => lock();
    const returning = (event: PageTransitionEvent) => { if (event.persisted) lock(); };
    addEventListener("pagehide", leaving);
    addEventListener("pageshow", returning);
    return () => {
      removeEventListener("pagehide", leaving);
      removeEventListener("pageshow", returning);
    };
  }, [lock]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const password = String(new FormData(form).get("password") ?? "");
    const current = ++operation.current;
    setBusy(true);
    setError("");
    try {
      const result = await fetch(`${base}/workspace`, { headers: { Authorization: header(password) }, cache: "no-store" });
      if (!result.ok) throw new Error(await responseError(result));
      const data = await result.json();
      if (current !== operation.current) return;
      credential.current = password;
      form.reset();
      setWorkspace(data);
    } catch (failure) {
      if (current === operation.current) setError(failure instanceof Error ? failure.message : "Unable to unlock.");
    } finally { if (current === operation.current) setBusy(false); }
  }

  const privateFetch = useCallback(async (path: string, options?: RequestInit) => {
    const response = await fetch(`${base}/${path}`, {
      ...options, cache: "no-store", headers: { ...options?.headers, Authorization: header(credential.current) },
    });
    if (response.status === 401) lock();
    if (!response.ok) throw new Error(await responseError(response));
    return response;
  }, [lock]);

  async function reload() {
    const current = operation.current;
    setBusy(true);
    setError("");
    try {
      const result = await privateFetch("workspace");
      const data = await result.json();
      if (current === operation.current) setWorkspace(data);
    } catch (failure) {
      if (current === operation.current) setError(failure instanceof Error ? failure.message : "Unable to reload.");
    } finally { if (current === operation.current) setBusy(false); }
  }

  async function save(path: string, input: unknown, edit = false) {
    const current = operation.current;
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
      if (current !== operation.current) return false;
      setWorkspace((previous) => previous && applySave(previous, path, saved));
      setStatus(result.headers.get("X-Cache-Refresh") === "pending" ? "Saved. Schedule cache refresh is pending." : "Saved.");
      return true;
    } catch (failure) {
      if (current === operation.current) setError(failure instanceof Error ? failure.message : "Unable to save.");
      return false;
    } finally { if (current === operation.current) setBusy(false); }
  }

  const photo = useCallback(async (id: number) => (await privateFetch(`artists/${id}/photo`)).blob(), [privateFetch]);
  const canLeave = () => !dirty || window.confirm("Discard unsaved changes?");
  const close = () => { setEditor(null); setDirty(false); };
  const selectTab = (next: Tab) => {
    if (next === tab || !canLeave()) return;
    close(); setTab(next); setError(""); setStatus("");
  };

  if (!workspace) {
    return <main className="odd odd-lock calm" data-theme={theme}>
      <form className="odd-editor" onSubmit={unlock}>
        <header className="odd-header"><h1>ODD</h1>{themeButton}</header>
        <Field label="Staff password" name="password" type="password" autoComplete="off" required maxLength={256} autoFocus />
        {error && <p role="alert">{error}</p>}
        <button className="odd-primary" disabled={busy}>{busy ? "Checking…" : "Unlock"}</button>
      </form>
    </main>;
  }

  return <main className="odd calm" data-theme={theme}>
    <header className="odd-header">
      <h1>ODD</h1>
      <Actions>{themeButton}<button onClick={reload} disabled={busy}>Reload data</button><button onClick={() => { if (canLeave()) lock(); }}>Lock</button></Actions>
    </header>
    <nav className="odd-actions odd-nav" aria-label="Staff sections">
      {tabs.map((item) => <button key={item} aria-pressed={item === tab} onClick={() => selectTab(item)}>{item}</button>)}
    </nav>
    {(error || status) && <div className="odd-status">{error ? <p role="alert">{error}</p> : <p role="status">{status}</p>}</div>}
    {tab === "Schedule" && <ScheduleEditor events={workspace.events} save={save} busy={busy} editGuard={setDirty} />}
    {tab === "Artists" && <>
      <button className="odd-primary" onClick={() => { if (canLeave()) { setEditor({ artist: null }); setDirty(true); } }}>Add artist</button>
      {editor && "artist" in editor && <ArtistEditor key={editor.artist?.id ?? "new"} artist={editor.artist} save={save} busy={busy} close={close} photo={photo} />}
      <ul className="odd-list">{workspace.artists.map((artist) => <li key={artist.id}>
        <div><strong>{artist.name}</strong><span>{artist.role} · {artistStatus(artist)}</span></div>
        <Actions><button onClick={() => { if (canLeave()) { setEditor({ artist }); setDirty(true); } }}>Edit</button>
          {artist.isActive && <button disabled={busy || dirty} onClick={() => {
            if (!window.confirm(`Withdraw ${artist.name}?`)) return;
            const form = new FormData(); form.set("artist", JSON.stringify({ isActive: false }));
            void save(`artists/${artist.id}`, form, true);
          }}>Withdraw</button>}
        </Actions>
      </li>)}</ul>
    </>}
    {tab === "Notices" && <>
      <button className="odd-primary" onClick={() => { if (canLeave()) { setEditor({ notice: null }); setDirty(true); } }}>New announcement</button>
      {editor && "notice" in editor && <NoticeEditor key={editor.notice?.id ?? "new"} notice={editor.notice} events={workspace.events} save={save} busy={busy} close={close} />}
      <ul className="odd-list">{workspace.announcements.map((notice) => <li key={notice.id}>
        <div><strong>{notice.title}</strong><span>{notice.severity} · {noticeStatus(notice)}</span></div>
        <Actions><button onClick={() => { if (canLeave()) { setEditor({ notice }); setDirty(true); } }}>Edit</button>
          {notice.isActive && <button disabled={busy || dirty} onClick={() => {
            if (window.confirm(`Withdraw ${notice.title}?`)) void save(`announcements/${notice.id}`, { isActive: false }, true);
          }}>Withdraw</button>}
        </Actions>
      </li>)}</ul>
    </>}
  </main>;
}
