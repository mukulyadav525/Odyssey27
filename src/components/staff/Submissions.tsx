"use client";

import { useEffect, useState, type FormEvent } from "react";
import { foundKinds } from "@/content/help";
import { submissions, type FeedbackReport as RatingReport, type Submission, type SubmissionsModule } from "@/lib/fest/submission-model";
import { FeedbackReport } from "./FeedbackReport";
import { Actions, Field, Select, string, TextArea } from "./fields";

import { EditorForm } from "./EditorForm";

type StaffFetch = (path: string, options?: RequestInit) => Promise<Response>;
type Page = { items: Submission[]; next: number | null; report?: RatingReport };

const modules = Object.keys(submissions) as SubmissionsModule[];
const dateTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
});

const statusLabel = (status: string) => status.charAt(0).toUpperCase() + status.slice(1);

export function Submissions({ request, editGuard }: { request: StaffFetch; editGuard: (dirty: boolean) => void }) {
  const [module, setModule] = useState<SubmissionsModule>(modules[0]);
  const [status, setStatus] = useState("");
  const [since, setSince] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState(false);
  const [cursors, setCursors] = useState<number[]>([]);
  const [version, setVersion] = useState(0);
  const [page, setPage] = useState<Page>();
  const [editor, setEditor] = useState<Submission | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");

  const config = submissions[module];
  const before = cursors.at(-1);
  const next = page?.next;
  useEffect(() => {
    const delay = window.setTimeout(() => {
      setQuery(search.trim());
      setCursors([]);
    }, 250);
    return () => clearTimeout(delay);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (since) params.set("since", since);
    if (before) params.set("before", String(before));
    if (query) params.set("q", query);
    setPage(undefined);
    setError("");
    void request(`${module}?${params}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((result: Page) => { if (!controller.signal.aborted) setPage(result); })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "Could not load records.");
      });
    return () => controller.abort();
  }, [before, module, query, request, since, status, version]);

  function markDirty(value: boolean) {
    setDirty(value);
    editGuard(value);
  }

  function close() {
    setEditor(null);
    setError("");
    markDirty(false);
  }

  function canLeave() {
    return !busy && (!dirty || window.confirm("Discard unsaved changes?"));
  }

  function changeView(change: () => void) {
    if (!canLeave()) return;
    close();
    setSaved(false);
    change();
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || busy) return;
    const data = new FormData(event.currentTarget);
    const record = editor === "new" ? null : editor;
    const payload = {
      ...(module === "found-items" ? Object.fromEntries(Object.keys(config.fields).map((field) => [field, string(data, field)])) : {}),
      status: string(data, "status"),
      updatedAtMs: record?.updatedAtMs,
      ...(module === "lost-reports" ? { foundItemId: Number(string(data, "foundItemId")) || null } : {}),
    };
    setError("");
    setBusy(true);
    try {
      await request(record ? `${module}/${record.id}` : module, {
        method: record ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      close();
      setSaved(true);
      setVersion((current) => current + 1);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save the record.");
    } finally { setBusy(false); }
  }

  return <>
    <nav className="odd-actions odd-nav" aria-label="Submission types">
      {modules.map((item) => <button key={item} type="button" aria-pressed={module === item} disabled={busy}
        onClick={() => { if (item !== module) changeView(() => { setModule(item); setStatus(""); setSearch(""); setQuery(""); setCursors([]); }); }}>
        {submissions[item].label}
      </button>)}
    </nav>
    <div className="odd-fields">
      <Field label={`Search ${config.label.toLowerCase()}`} type="search" maxLength={120} value={search} disabled={busy}
        onChange={(event) => { setSaved(false); setSearch(event.target.value); }} />
      {config.statuses.length > 0 && <Select label="Status" value={status} disabled={busy}
        onChange={(event) => changeView(() => { setStatus(event.target.value); setCursors([]); })}>
        <option value="">All statuses</option>
        {config.statuses.map((value) => <option key={value} value={value}>{statusLabel(value)}</option>)}
      </Select>}
      <Field label="From date (IST)" type="date" value={since} disabled={busy}
        onChange={(event) => changeView(() => { setSince(event.target.value); setCursors([]); })} />
    </div>
    <Actions>
      {module === "found-items" && <button type="button" className="odd-primary" disabled={busy}
        onClick={() => changeView(() => setEditor("new"))}>Add found item</button>}
      <button type="button" disabled={busy} onClick={() => changeView(() => setVersion((current) => current + 1))}>Reload</button>
    </Actions>
    {error && !editor && <p className="odd-status" role="alert">{error}</p>}
    {saved && <p className="odd-status" role="status">Saved.</p>}
    {module === "feedback" && page?.report && <FeedbackReport report={page.report} />}
    {editor && (
      <EditorForm key={editor === "new" ? editor : editor.id} onSubmit={config.statuses.length ? save : undefined}
        title={editor === "new" ? "Add found item" : String(editor.fields[config.title] || "General feedback")}
        saveLabel={config.statuses.length ? "Save changes" : undefined} busy={busy} error={error} close={close} editGuard={markDirty}>
        {editor !== "new" && <p className="odd-caption">#{editor.id} · {dateTime.format(editor.createdAtMs)}</p>}
        {module === "found-items" ? <>
          <div className="odd-fields">
            <Field label="Item" name="title" defaultValue={editor === "new" ? "" : editor.fields.title} maxLength={120} required />
            <Select label="Category" name="category" required defaultValue={editor === "new" ? "" : editor.fields.category}>
              <option value="" disabled>Select a category</option>
              {foundKinds.map((kind) => <option key={kind}>{kind}</option>)}
            </Select>
            <Field label="General location" name="location" defaultValue={editor === "new" ? "" : editor.fields.location} maxLength={120} required />
          </div>
          <TextArea label="Public description" name="description" defaultValue={editor === "new" ? "" : editor.fields.description} maxLength={500} required />
          <TextArea label="Private verification detail" name="verification" defaultValue={editor === "new" ? "" : editor.fields.verification} maxLength={500} required />
        </> : editor !== "new" && <dl className="odd-preview odd-submission-details">
          {Object.entries(config.fields).map(([field, label]) => {
            const value = editor.fields[field];
            if (value === "") return null;
            const workLink = field === "link" && typeof value === "string" && /^https?:\/\//i.test(value);
            return <div key={field}><dt>{label}</dt><dd>
              {field === "email" && <a href={`mailto:${encodeURIComponent(String(value))}`}>{value}</a>}
              {workLink && <a href={String(value)} target="_blank" rel="noreferrer">{value}</a>}
              {field !== "email" && !workLink && value}
            </dd></div>;
          })}
        </dl>}
        {config.statuses.length > 0 && <div className="odd-fields">
          <Select label="Status" name="status" defaultValue={editor === "new" ? config.statuses[0] : editor.status ?? ""}>
            {config.statuses.map((value) => <option key={value} value={value}>{statusLabel(value)}</option>)}
          </Select>
          {module === "lost-reports" && editor !== "new" && <Field label="Found item number" name="foundItemId" type="number" min={1} defaultValue={editor.foundItemId ?? ""} />}
        </div>}
      </EditorForm>
    )}
    {!page && !error && <p role="status">Loading records…</p>}
    {page && !page.items.length && <p role="status">No records to show.</p>}
    <ul className="odd-list">
      {page?.items.map((record) => <li key={record.id}>
        <div>
          <strong>{record.fields[config.title] || "General feedback"}</strong>
          <span>#{record.id} · {dateTime.format(record.createdAtMs)}{record.status && ` · ${statusLabel(record.status)}`}</span>
        </div>
        <button type="button" disabled={busy} onClick={() => changeView(() => setEditor(record))}>{config.statuses.length ? "Review" : "View"}</button>
      </li>)}
    </ul>
    <Actions>
      {cursors.length > 0 && <button type="button" disabled={busy} onClick={() => changeView(() => setCursors(cursors.slice(0, -1)))}>Previous page</button>}
      {next && <button type="button" disabled={busy} onClick={() => changeView(() => setCursors([...cursors, next]))}>Next page</button>}
    </Actions>
  </>;
}
