"use client";

import { useEffect, useState, type RefObject } from "react";
import { backend } from "./backend";
import type { Announcement, MapSession, PublicArtist } from "./model";

import type { PublicFoundItem } from "./submission-model";

type PublicData = { artists: PublicArtist[]; announcements: Announcement[]; map: MapSession[]; "found-items": PublicFoundItem[] };
type Feed = keyof PublicData;
const requests = new Map<Feed, { promise: Promise<unknown>; until: number }>();

function loadFeed<Key extends Feed>(feed: Key): Promise<PublicData[Key]> {
  const previous = requests.get(feed);
  if (previous && Date.now() < previous.until) return previous.promise as Promise<PublicData[Key]>;
  const url = backend + (feed === "map" ? "/api/v1/schedule?view=map" : `/api/v1/${feed}`);
  const started = Date.now();
  const entry = { promise: Promise.resolve<unknown>(null), until: Infinity };
  entry.promise = fetch(url, { signal: AbortSignal.timeout(8000) }).then(async (response) => {
    if (!response.ok) throw new Error();
    const data = await response.json();
    entry.until = started + 5000;
    return data[feed];
  }).catch((error: unknown) => {
    if (requests.get(feed) === entry) requests.delete(feed);
    throw error;
  });
  requests.set(feed, entry);
  return entry.promise as Promise<PublicData[Key]>;
}

export function usePublicFeed<Key extends Feed>(feed: Key, target?: RefObject<HTMLElement | null>) {
  const [items, setItems] = useState<PublicData[Key]>();
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    let nearby = !target || !("IntersectionObserver" in window);
    let timer: ReturnType<typeof setTimeout> | undefined;

    function update() {
      clearTimeout(timer);
      if (!nearby || document.visibilityState !== "visible") return;
      void loadFeed(feed).then((data) => {
        if (mounted) { setItems(data); setError(false); }
      }).catch(() => { if (mounted) setError(true); });
      if (feed !== "map") timer = setTimeout(update, 30_000);
    }

    const element = target?.current;
    const observer = element && !nearby ? new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      update();
    }, { rootMargin: "400px 0px" }) : null;
    if (element) observer?.observe(element);
    update();
    addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      mounted = false;
      clearTimeout(timer);
      observer?.disconnect();
      removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [feed, target]);

  return { items, error };
}
