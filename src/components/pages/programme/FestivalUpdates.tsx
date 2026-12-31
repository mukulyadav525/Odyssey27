"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import type { Announcement } from "@/lib/fest/model";
import { usePublicFeed } from "@/lib/fest/public-client";
import { Heading } from "@/components/Heading";

function NoticeCard({ notice, compact = false }: { notice: Announcement; compact?: boolean }) {
  const Title = compact ? "h3" : "h2";
  return (
    <article className={`card ${notice.severity === "urgent" ? "maroon" : "cream"} stack`}>
      {notice.severity !== "info" && <span className="label">{notice.severity === "urgent" ? "Urgent" : "Important"}</span>}
      <Title className="mid">{notice.title}</Title>
      <p className="notice-message">{notice.message}</p>
    </article>
  );
}

export function HomeAnnouncements() {
  const viewport = useRef<HTMLDivElement>(null);
  const { items } = usePublicFeed("announcements", viewport);
  const notices = items?.slice(0, 2);
  return (
    <div ref={viewport}>
      {notices?.length ? (
        <section className="h-announcements" aria-label="Announcements">
          <div className="wrap stack">
            <div className="h-announcements-head">
              <Heading text="announcements" />
              <Link className="btn btn-line" href="/announcements">See all announcements</Link>
            </div>
            <div className="h-announcements-list" aria-live="polite">
              {notices.map((notice) => <NoticeCard key={notice.id} notice={notice} compact />)}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

export function FestivalNotices({ eventId, urgentOnly = false }: { eventId?: number; urgentOnly?: boolean }) {
  const { items, error } = usePublicFeed("announcements");
  const notices = items?.filter((item) =>
    (!urgentOnly || item.severity === "urgent") && (eventId === undefined || item.eventId === null || item.eventId === eventId));
  if (urgentOnly && !notices?.length) return null;
  return (
    <section className="wrap stack top-gap" aria-label="Festival notices" aria-live="polite">
      {!items && <p>{error ? "Updates are temporarily unavailable." : "Loading announcements…"}</p>}
      {notices?.length === 0 && <p>No announcements yet.</p>}
      {notices?.map((notice) => <NoticeCard key={notice.id} notice={notice} />)}
    </section>
  );
}

export function ArtistLineup({ compact = false, fallback }: { compact?: boolean; fallback?: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const { items } = usePublicFeed("artists", viewport);
  return (
    <div ref={viewport}>
      {items?.length ? (
        <section className="wrap section stack">
          <Heading text="artist lineup" />
          <div className="g3 grid">
            {(compact ? items.slice(0, 3) : items).map((artist) => (
              <article className="card cream stack" key={artist.id}>
                {artist.photoUrl && <img src={artist.photoUrl} alt={artist.name} loading="lazy" />}
                {artist.badge && <span className="label">{artist.badge}</span>}
                <h3 className="mid">{artist.name}</h3>
                <p>{artist.role}</p>
              </article>
            ))}
          </div>
        </section>
      ) : fallback}
    </div>
  );
}
