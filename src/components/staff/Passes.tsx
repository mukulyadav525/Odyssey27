"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactElement } from "react";
import { PASS_LABELS, PASS_STATUSES, passTypesLabel, type PassCategory, type PassDashboard, type PassHistory, type PassReport, type PassStatus } from "@/app/api/(modules)/v1/passes/passes.types";
import { usePassAdmin, type StaffRequest } from "@/hooks/use-pass-admin";
import { site } from "@/content/site";
import { Actions, Check, Field, Select, festivalTimestamp, string, toFestivalInput } from "./fields";
import { PassScanner } from "./PassScanner";

type PassAdmin = ReturnType<typeof usePassAdmin>;
type PassWorkspace = { panel: PassAdmin; dashboard: PassDashboard };

const VIEWS = ["Review queue", "Gate checks", "Registration", "Categories", "Reports"] as const;
type PassView = (typeof VIEWS)[number];

const ACTIONS: Record<PassStatus, readonly ("approve" | "decline" | "reconsider" | "revoke")[]> = {
  pending: ["approve", "decline"], declined: ["approve", "reconsider"], approved: ["revoke"], revoked: ["approve"],
};

const ACTION_LABELS = { approve: "Approve", decline: "Decline", reconsider: "Return to review", revoke: "Revoke" };

function History({ items }: { items: PassHistory[] }): ReactElement {
  return <details><summary>Recent activity</summary>
    {items.length ? <ul>{items.map((item, index) => <li key={`${item.at}-${index}`}>
      {new Date(item.at).toLocaleString()} · {item.actor} · {item.action}{item.applicationId ? ` · Application ${item.applicationId}` : ""}
    </li>)}</ul> : <p>No activity yet.</p>}
  </details>;
}

function PassFilters({ panel, catalog, expanded = false }: { panel: PassAdmin; catalog: PassCategory[]; expanded?: boolean }): ReactElement {
  const query = new URLSearchParams(panel.filters);

  function applyFilters(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const filters = new URLSearchParams();
    for (const [name, value] of new FormData(event.currentTarget)) {
      if (typeof value === "string" && value.trim()) filters.set(name, value.trim());
    }
    panel.filter(filters.toString());
  }

  return <form className="odd-pass-filters" onSubmit={applyFilters} key={panel.filters}>
    <div className="odd-fields">
      <Field label="Search name or email" name="search" type="search" maxLength={150} defaultValue={query.get("search") ?? ""} />
      <Select label="Status" name="status" defaultValue={query.get("status") ?? ""}>
        <option value="">All statuses</option>
        {PASS_STATUSES.map((status) => <option value={status} key={status}>{PASS_LABELS[status]}</option>)}
      </Select>
      <Select label="Pass" name="pass" defaultValue={query.get("pass") ?? ""}>
        <option value="">All passes</option>
        {catalog.map((category) => <option value={category.slug} key={category.slug}>{category.name}</option>)}
      </Select>
    </div>
    <details open={expanded || ["domain", "from", "through"].some((name) => query.has(name))}>
      <summary>More filters</summary>
      <div className="odd-fields">
        <Field label="Email domain" name="domain" maxLength={253} defaultValue={query.get("domain") ?? ""} />
        <Field label="From date (UTC)" name="from" type="date" defaultValue={query.get("from") ?? ""} />
        <Field label="Through date (UTC)" name="through" type="date" defaultValue={query.get("through") ?? ""} />
      </div>
    </details>
    <Actions>
      <button disabled={panel.loading}>Apply filters</button>
      <button type="reset" onClick={(): void => panel.filter("")}>Clear filters</button>
    </Actions>
  </form>;
}

function ApplicationReview({ detail, panel, catalog }: { detail: NonNullable<PassAdmin["detail"]>; panel: PassAdmin; catalog: PassCategory[] }): ReactElement {
  const title = useRef<HTMLHeadingElement>(null);
  const id = detail.id;
  useEffect((): void => {
    title.current?.focus({ preventScroll: true });
  }, [id]);

  return <div className="odd-pass-case">
    <div className="odd-pass-heading">
      <div>
        <h4 ref={title} tabIndex={-1}>Application details</h4>
        <p className="odd-caption">Pass: {passTypesLabel(detail.passes, catalog)} · Phone: {detail.phone}</p>
      </div>
      <button type="button" onClick={(): void => { void panel.select(null); }}>Close details</button>
    </div>
    <Actions>
      {ACTIONS[detail.status].map((action) => <button
        className={action === "approve" ? "odd-primary" : undefined}
        key={action}
        disabled={panel.busy}
        onClick={(): void => {
          if (action === "revoke" && !window.confirm(`Revoke the pass for ${detail.name}?`)) return;
          void panel.save(`passes/applications/${id}`, { action, version: detail.version });
        }}
      >{action === "approve" && detail.status === "revoked" ? "Reapprove" : ACTION_LABELS[action]}</button>)}
    </Actions>
    <form key={detail.version} className="odd-fields" onSubmit={(event): void => {
      event.preventDefault();
      void panel.save(`passes/applications/${id}`, {
        action: "rename", version: detail.version, name: string(new FormData(event.currentTarget), "name"),
      });
    }}>
      <Field label="Name on pass" name="name" defaultValue={detail.name} required maxLength={120} />
      <Actions><button disabled={panel.busy}>Save name</button></Actions>
    </form>
    <History items={detail.history} />
  </div>;
}

function ReviewQueue({ panel, dashboard }: PassWorkspace): ReactElement {
  const { detail } = panel;
  return <section className="odd-editor" aria-labelledby="pass-review-title">
    <div className="odd-pass-heading">
      <div>
        <h3 id="pass-review-title">Review queue</h3>
        <p className="odd-caption">{dashboard.pendingInRound} under review in round {dashboard.settings.round}</p>
      </div>
      <Actions>
        <button disabled={panel.loading} onClick={(): void => panel.filter("status=pending")}>Show pending</button>
        <button disabled={panel.loading} onClick={(): void => { void panel.refresh(); }}>Reload</button>
      </Actions>
    </div>
    <PassFilters panel={panel} catalog={dashboard.catalog} />
    {panel.loading && <p role="status">Loading applications…</p>}
    {!panel.loading && !dashboard.items.length && <p>No applications match the filters.</p>}
    <ul className="odd-list">
      {dashboard.items.map((item) => <li key={item.id} data-selected={detail?.id === item.id}>
        <div><strong>{item.name}</strong><span>{item.email}</span><span>Pass: {passTypesLabel(item.passes, dashboard.catalog)}</span></div>
        <div className="odd-pass-row-actions">
          <span className="odd-pass-row-status">{PASS_LABELS[item.status]}</span>
          <button disabled={panel.busy} aria-expanded={detail?.id === item.id} onClick={(): void => {
            void panel.select(detail?.id === item.id ? null : item.id);
          }}>{detail?.id === item.id ? "Hide" : "Review"}</button>
        </div>
        {detail?.id === item.id && <ApplicationReview detail={detail} panel={panel} catalog={dashboard.catalog} />}
      </li>)}
    </ul>
    {(panel.before !== null || dashboard.next !== null) && <Actions>
      <button disabled={panel.loading || panel.before === null} onClick={(): void => panel.nextPage(null)}>First page</button>
      <button disabled={panel.loading || dashboard.next === null} onClick={(): void => panel.nextPage(dashboard.next)}>Next page</button>
    </Actions>}
  </section>;
}

function ClearPassData({ panel, dashboard }: PassWorkspace): ReactElement {
  const [preview, setPreview] = useState<{ version: number; confirmation: string } | null>(null);
  const version = dashboard.settings.version;
  const disabled = panel.busy || panel.loading;
  const confirming = preview?.version === version ? preview : null;
  return <section className="odd-editor">
    <h3>Clear pass data</h3>
    <p className="odd-warning">Permanently delete guest accounts and sessions, and clear all applications, passes, and past pass activity. This pauses registration. This keeps staff access, capacity, and the end time.</p>
    {!confirming && <Actions>
      <button type="button" className="odd-warning" disabled={disabled} onClick={(): void => setPreview({ version, confirmation: "" })}>
        Clear pass data…
      </button>
    </Actions>}
    {confirming && <form className="odd-fields" onSubmit={(event): void => {
      event.preventDefault();
      if (disabled || confirming.confirmation !== "CLEAR") return;
      void panel.save("passes/settings", { action: "clear", version: confirming.version, confirmation: confirming.confirmation });
    }}>
      <Field
        label="Type CLEAR to confirm"
        value={confirming.confirmation}
        onChange={(event): void => setPreview({ ...confirming, confirmation: event.target.value })}
        autoComplete="off"
        required
      />
      <Actions>
        <button className="odd-primary" disabled={disabled || confirming.confirmation !== "CLEAR"}>Permanently clear</button>
        <button type="button" disabled={panel.busy} onClick={(): void => setPreview(null)}>Cancel</button>
      </Actions>
    </form>}
  </section>;
}

function CategoryForm({ category, panel, version, onCancel }: {
  category?: PassCategory; panel: PassAdmin; version: number; onCancel?: () => void;
}): ReactElement {
  const disabled = panel.busy || panel.loading;
  return <form className="odd-fields" onSubmit={(event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void panel.save("passes/settings", {
      action: category ? "edit category" : "add category", version,
      slug: category?.slug ?? string(data, "slug"), name: string(data, "name"),
      days: string(data, "days"), text: string(data, "text"), registrationUrl: string(data, "registrationUrl"),
    });
  }}>
    <Field label="Pass name" name="name" required maxLength={70} defaultValue={category?.name} />
    {!category && <Field label="Pass ID (e.g. campus-open-mic)" name="slug" required maxLength={64} pattern="[a-z0-9]+(-[a-z0-9]+)*" />}
    <Field label="Day or event" name="days" required maxLength={90} defaultValue={category?.days} />
    <Field label="What this pass includes" name="text" required maxLength={180} defaultValue={category?.text} />
    <Field label="Registration URL" name="registrationUrl" type="url" required maxLength={2048} defaultValue={category?.registrationUrl ?? site.registration} />
    <Actions>
      <button className="odd-primary" disabled={disabled}>{category ? "Save category" : "Add category"}</button>
      {onCancel && <button type="button" disabled={disabled} onClick={onCancel}>Close editor</button>}
    </Actions>
  </form>;
}

function Categories({ dashboard, panel }: PassWorkspace): ReactElement {
  const [editing, setEditing] = useState<string | null>(null);
  const { catalog, settings: { version } } = dashboard;
  const disabled = panel.busy || panel.loading;
  const active = catalog.filter(({ archived }) => !archived);

  return <div className="odd-pass-settings">
    <section className="odd-editor" aria-labelledby="category-editor-title">
      <h3 id="category-editor-title">Pass categories</h3>
      <p className="odd-caption">{active.length} available for applications. Archived categories keep existing tickets and application history.</p>
      <ul className="odd-list">
        {catalog.map((category) => <li key={category.slug} data-selected={editing === category.slug}>
          <div>
            <strong>{category.name}</strong>
            <span>{category.days} · {category.slug}{category.archived ? " · Archived" : ""}</span>
            <span>{category.text}</span>
          </div>
          <Actions>
            <button type="button" disabled={disabled} aria-expanded={editing === category.slug}
              onClick={() => setEditing(editing === category.slug ? null : category.slug)}>Edit</button>
            <button type="button" disabled={disabled} onClick={() => {
              void panel.save("passes/settings", { action: "archive category", version, slug: category.slug, archived: !category.archived });
            }}>{category.archived ? "Restore" : "Archive"}</button>
            {category.archived && !category.builtIn && <button type="button" className="odd-warning" disabled={disabled} onClick={() => {
              if (window.confirm(`Permanently delete the ${category.name} category?`)) {
                void panel.save("passes/settings", { action: "delete category", version, slug: category.slug });
              }
            }}>Delete</button>}
          </Actions>
          {editing === category.slug && <div className="odd-pass-case">
            <CategoryForm category={category} panel={panel} version={version} onCancel={() => setEditing(null)} />
          </div>}
        </li>)}
      </ul>
    </section>
    <section className="odd-editor">
      <h3>Add a category</h3>
      <CategoryForm key={catalog.length} panel={panel} version={version} />
    </section>
  </div>;
}

function Registration({ panel, dashboard }: PassWorkspace): ReactElement {
  const [preview, setPreview] = useState<{ version: number; pending: number; stop: boolean } | null>(null);
  const { settings, report, pendingInRound, ended, restricted } = dashboard;
  const disabled = panel.busy || panel.loading;
  return <div className="odd-pass-settings">
    {!restricted && <>
      <section className="odd-editor">
        <div className="odd-pass-heading">
          <div>
            <h3>Internal registration</h3>
            <p className="odd-caption">These settings do not control external registration.</p>
            <p className="odd-caption">{settings.open && !ended ? "Open" : "Closed"} · Round {settings.round}</p>
          </div>
          <button disabled={disabled || (ended && !settings.open)} onClick={(): void => {
            void panel.save("passes/settings", { action: "registration", version: settings.version, open: !settings.open });
          }}>{settings.open ? "Pause registration" : "Open registration"}</button>
        </div>
        <form key={settings.capacity} className="odd-fields" onSubmit={(event): void => {
          event.preventDefault();
          void panel.save("passes/settings", { action: "capacity", version: settings.version, capacity: Number(string(new FormData(event.currentTarget), "capacity")) });
        }}>
          <Field label="Maximum active passes" name="capacity" type="number" required min={report.active} max={1_000_000} defaultValue={settings.capacity} />
          <Actions><button disabled={disabled}>Save capacity</button></Actions>
        </form>
        <p className="odd-caption">{report.active} active · {report.remaining} places available</p>
      </section>
      <section className="odd-editor">
        <h3>Close review round</h3>
        <p>{pendingInRound} applications under review</p>
        {!preview ? <Actions><button disabled={disabled} onClick={(): void => setPreview({
          version: settings.version, pending: pendingInRound, stop: !settings.open,
        })}>Preview closure</button></Actions> : <form className="odd-editor" onSubmit={(event): void => {
          event.preventDefault();
          void panel.save("passes/settings", { action: "close", version: preview.version, stopRegistration: preview.stop });
        }}>
          <p>Mark {preview.pending} pending applications as Not selected.</p>
          <Check label="Stop accepting new applications" checked={preview.stop} onChange={(event): void => {
            setPreview({ ...preview, stop: event.target.checked });
          }} />
          <Actions>
            <button className="odd-primary" disabled={disabled || preview.version !== settings.version}>Confirm close review</button>
            <button type="button" onClick={(): void => setPreview(null)}>Close preview</button>
          </Actions>
          {preview.version !== settings.version && <p>Applications changed. Open a new preview.</p>}
        </form>}
      </section>
    </>}
    {settings.retainedAt === null && <section className="odd-editor">
      <h3>Pass end time</h3>
      <form key={settings.endsAt ?? "none"} className="odd-fields" onSubmit={(event): void => {
        event.preventDefault();
        const endTime = festivalTimestamp(string(new FormData(event.currentTarget), "endsAt"));
        void panel.save("passes/settings", {
          action: "end time", version: settings.version, endsAt: endTime === null ? null : new Date(endTime).toISOString(),
        });
      }}>
        <Field label="Passes end at (IST)" name="endsAt" type="datetime-local" defaultValue={toFestivalInput(settings.endsAt)} />
        <Actions><button disabled={disabled}>Save end time</button></Actions>
      </form>
      <p className="odd-caption">{ended ? "Passes have ended." : "Leave blank to keep passes open until you set an end time."}</p>
    </section>}
    <ClearPassData panel={panel} dashboard={dashboard} />
  </div>;
}

function Report({ report }: { report: PassReport }): ReactElement {
  const groups: { title: string; counters: [string, number][] }[] = [
    { title: "Applications", counters: PASS_STATUSES.map((status) => [PASS_LABELS[status], report.statuses[status]]) },
    { title: "Passes", counters: [
      ["Issued or restored", report.issued], ["Revoked", report.revocations],
      ["Active passes", report.active], ["Places available", report.remaining],
    ] },
    { title: "Gate checks", counters: [
      ["Verification checks", report.checks], ["Valid checks", report.validChecks], ["Distinct passes verified", report.distinctVerified],
    ] },
  ];
  return <div className="odd-pass-report">
    {groups.map(({ title, counters }) => <section key={title}>
      <h4>{title}</h4>
      <dl>{counters.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </section>)}
  </div>;
}

export function Passes({ request }: { request: StaffRequest }): ReactElement {
  const panel = usePassAdmin(request);
  const [view, setView] = useState<PassView>("Review queue");
  const dashboard = panel.dashboard;
  if (!dashboard) return <section className="odd-editor">
    <h3>Passes</h3>
    {panel.error ? <><p role="alert">{panel.error}</p><button onClick={(): void => { void panel.refresh(); }}>Try again</button></>
      : <p role="status">Loading passes…</p>}
  </section>;

  const archived = dashboard.settings.retainedAt !== null;
  const views: readonly PassView[] = dashboard.restricted ? ["Registration", "Reports"] : VIEWS;
  const current = views.includes(view) ? view : views[0];

  return <div className="odd-pass-panel">
    {views.length > 1 && <nav className="odd-actions odd-nav" aria-label="Passes tasks">
      {views.map((item) => <button key={item} type="button" aria-pressed={current === item} onClick={(): void => setView(item)}>{item}</button>)}
    </nav>}
    {(panel.error || panel.message) && <div className="odd-status">
      {panel.error ? <p role="alert">{panel.error}</p> : <p role="status">{panel.message}</p>}
    </div>}
    {current === "Review queue" && <ReviewQueue panel={panel} dashboard={dashboard} />}
    {current === "Gate checks" && <PassScanner catalog={dashboard.catalog} request={request} onCheck={panel.refresh} />}
    {current === "Registration" && <Registration panel={panel} dashboard={dashboard} />}
    {current === "Categories" && <Categories panel={panel} dashboard={dashboard} />}
    {current === "Reports" && <section className="odd-editor">
      <div className="odd-pass-heading">
        <div>
          <h3>Pass reports</h3>
          <p className="odd-caption">Active passes and places available show festival totals.</p>
        </div>
        {!dashboard.restricted && <button disabled={panel.loading} onClick={(): void => { void panel.download(); }}>Export CSV</button>}
      </div>
      {dashboard.restricted
        ? <p>{archived ? "Festival totals are kept." : "Personal pass data is restricted after the cleanup cutoff."}</p>
        : <PassFilters panel={panel} catalog={dashboard.catalog} expanded />}
      {panel.loading && <p role="status">Updating reports…</p>}
      <Report report={dashboard.report} />
      <History items={dashboard.history} />
    </section>}
  </div>;
}
