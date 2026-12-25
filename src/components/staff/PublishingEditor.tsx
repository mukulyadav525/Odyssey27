"use client";

import { useEffect, useState, type FormEvent } from "react";
import { severities, type Announcement, type EventRecord, type StaffArtist } from "@/lib/fest/model";
import { Actions, Check, EditorHeading, Field, Select, TextArea, checked, festivalTimestamp, number, string, toFestivalInput } from "./fields";

type Save = (path: string, input: unknown, edit?: boolean) => Promise<boolean>;
const festivalDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export function ArtistEditor({ artist, save, busy, close, photo }: {
  artist: StaffArtist | null; save: Save; busy: boolean; close: () => void; photo: (id: number) => Promise<Blob>;
}) {
  const [preview, setPreview] = useState("");
  const [original, setOriginal] = useState<Blob | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState(artist?.name ?? "");
  const [role, setRole] = useState(artist?.role ?? "");
  const [badge, setBadge] = useState(artist?.badge ?? "");
  const [remove, setRemove] = useState(false);
  const [fileError, setFileError] = useState("");
  const [previewError, setPreviewError] = useState(false);
  useEffect(() => {
    if (!artist?.hasPhoto) return;
    let active = true;
    void photo(artist.id).then((blob) => { if (active) setOriginal(blob); }).catch(() => { if (active) setPreviewError(true); });
    return () => { active = false; };
  }, [artist, photo]);
  useEffect(() => {
    const image = file ?? (remove ? null : original);
    if (!image) { setPreview(""); return; }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, original, remove]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const upload = new FormData();
    upload.set("artist", JSON.stringify({
      name, role, badge: badge.trim() || null,
      revealAtMs: festivalTimestamp(string(form, "revealAt")), sortOrder: number(form, "sortOrder"),
      isActive: checked(form, "active"), removePhoto: remove,
    }));
    if (file) upload.set("photo", file);
    if (await save(artist ? `artists/${artist.id}` : "artists", upload, Boolean(artist))) close();
  }
  return <form className="odd-editor" onSubmit={submit}>
    <EditorHeading>{artist ? `Edit ${artist.name}` : "Add artist"}</EditorHeading>
    <div className="odd-artist-layout">
      <div className="odd-artist-details">
        <div className="odd-fields">
          <Field label="Artist name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={200} />
          <Field label="Role" value={role} onChange={(event) => setRole(event.target.value)} required maxLength={200} />
          <Field label="Badge" value={badge} onChange={(event) => setBadge(event.target.value)} maxLength={200} />
          <Field label="Reveal time (IST)" name="revealAt" type="datetime-local" defaultValue={toFestivalInput(artist?.revealAtMs)} />
          <Field label="Order" name="sortOrder" type="number" min={0} defaultValue={artist?.sortOrder ?? 0} />
          <Check label="Active" name="active" defaultChecked={artist?.isActive ?? true} />
        </div>
        <div className="odd-upload">
          <strong>Artist photo</strong>
          <p className="odd-caption" id="odd-photo-format">JPEG, PNG, or WebP · up to 5 MB</p>
          <Actions>
            <label className="odd-file-button">
              {file || (artist?.hasPhoto && !remove) ? "Replace photo" : "Choose photo"}
              <input type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="odd-photo-format" onChange={(event) => {
                const selected = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (!selected) return;
                if (selected.size > 5_000_000) { setFileError("Choose a photo under 5 MB."); return; }
                setFile(selected);
                setFileError("");
                setRemove(false);
              }} />
            </label>
            {file && <button type="button" onClick={() => { setFile(null); setFileError(""); }}>Clear selection</button>}
            {!file && artist?.hasPhoto && <button type="button" onClick={() => setRemove(!remove)}>{remove ? "Keep current photo" : "Remove photo"}</button>}
          </Actions>
          {file && <p>{file.name}</p>}
          {remove && <p className="odd-caption">Photo will be removed when you save.</p>}
          {fileError && <p role="alert">{fileError}</p>}
        </div>
      </div>
      <article className="odd-preview odd-artist-preview" aria-label="Artist preview">
        <span className="odd-caption">Preview</span>
        {preview && <img src={preview} alt={name || "Artist preview"} />}
        {!preview && previewError && !remove && <span className="odd-caption">Could not load the current photo.</span>}
        {badge && <span>{badge}</span>}
        <strong>{name || "Artist name"}</strong>
        {role && <span>{role}</span>}
      </article>
    </div>
    <Actions><button className="odd-primary" disabled={busy}>Save reveal</button><button type="button" onClick={close}>Cancel</button></Actions>
  </form>;
}

export function NoticeEditor({ notice, events, save, busy, close }: {
  notice: Announcement | null; events: EventRecord[]; save: Save; busy: boolean; close: () => void;
}) {
  const [title, setTitle] = useState(notice?.title ?? "");
  const [message, setMessage] = useState(notice?.message ?? "");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = {
      title, message, severity: string(form, "severity"), eventId: string(form, "eventId") ? number(form, "eventId") : null,
      startsAtMs: festivalTimestamp(string(form, "startsAt")), expiresAtMs: festivalTimestamp(string(form, "expiresAt")),
      sortOrder: number(form, "sortOrder"), isActive: checked(form, "active"),
    };
    if (await save(notice ? `announcements/${notice.id}` : "announcements", body, Boolean(notice))) close();
  }
  return <form className="odd-editor" onSubmit={submit}>
    <EditorHeading>{notice ? "Edit announcement" : "New announcement"}</EditorHeading>
    <Field label="Title" value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={200} />
    <TextArea label="Message" value={message} onChange={(event) => setMessage(event.target.value)} required maxLength={12000} rows={4} />
    <div className="odd-fields">
      <Select label="Severity" name="severity" defaultValue={notice?.severity ?? "info"}>{severities.map((severity) => <option key={severity}>{severity}</option>)}</Select>
      <Select label="Event" name="eventId" defaultValue={notice?.eventId ?? ""}>
        <option value="">Sitewide</option>{events.filter((event) => !event.isArchived || event.id === notice?.eventId).map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}
      </Select>
      <Field label="Starts (IST)" name="startsAt" type="datetime-local" defaultValue={toFestivalInput(notice?.startsAtMs)} />
      <Field label="Expires (IST)" name="expiresAt" type="datetime-local" defaultValue={toFestivalInput(notice?.expiresAtMs)} />
      <Field label="Order" name="sortOrder" type="number" min={0} defaultValue={notice?.sortOrder ?? 0} />
      <Check label="Active" name="active" defaultChecked={notice?.isActive ?? true} />
    </div>
    {!!title && <article className="odd-preview" aria-label="Announcement preview"><strong>{title}</strong><span>{message}</span></article>}
    <Actions><button className="odd-primary" disabled={busy}>Save announcement</button><button type="button" onClick={close}>Cancel</button></Actions>
  </form>;
}

export function artistStatus(artist: StaffArtist) {
  if (!artist.isActive) return "Withdrawn";
  if (artist.revealAtMs && artist.revealAtMs > Date.now()) return `Scheduled · ${festivalDate.format(artist.revealAtMs)}`;
  return "Live";
}

export function noticeStatus(notice: Announcement) {
  if (!notice.isActive) return "Withdrawn";
  if (notice.expiresAtMs && notice.expiresAtMs <= Date.now()) return "Expired";
  if (notice.startsAtMs && notice.startsAtMs > Date.now()) return `Scheduled · ${festivalDate.format(notice.startsAtMs)}`;
  return "Live";
}
