"use client";

import JooteChurana, { HiddenPotli } from "./JooteChurana";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { hidingPlaces, wedding } from "@/content/fest";
import { prefersStill } from "@/lib/hooks";

type Hunt = {
  count: number;
  hiddenOn: string | null;
  lastFound: string | null;
  walking: boolean;
};

const storageKey = "odyssey-joote-v1";
const total = 5;
const walkDuration = 1300;
const seen = new Set<string>();
const listeners = new Set<() => void>();
let hunt: Hunt | undefined;

function readCount() {
  try {
    const count = Number(localStorage.getItem(storageKey));
    return Number.isInteger(count) && count >= 0 && count <= total ? count : 0;
  } catch {
    return 0;
  }
}

function getHunt(): Hunt {
  return hunt ??= { count: readCount(), hiddenOn: null, lastFound: null, walking: false };
}

function updateHunt(next: Hunt) {
  hunt = next;
  listeners.forEach(listener => listener());
}

function syncCount(event: StorageEvent) {
  if (event.key !== storageKey) return;
  const current = getHunt();
  const count = readCount();
  if (count <= current.count) return;
  updateHunt({ ...current, count, hiddenOn: count === total ? null : current.hiddenOn });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", syncCount);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", syncCount);
  };
}

function useHunt() {
  return useSyncExternalStore<Hunt | null>(subscribe, getHunt, () => null);
}

function startRound() {
  const current = getHunt();
  if (current.hiddenOn || current.count === total) return false;
  const places = hidingPlaces.filter(place => !seen.has(place.path));
  const place = places[Math.floor(Math.random() * places.length)];
  if (!place) return false;
  updateHunt({ ...current, hiddenOn: place.path, lastFound: null, walking: false });
  return true;
}

function collect(path: string) {
  const current = getHunt();
  if (current.hiddenOn !== path || current.count === total) return;
  const count = Math.min(total, Math.max(current.count, readCount()) + 1);
  const walking = !prefersStill();

  seen.add(path);
  try {
    localStorage.setItem(storageKey, String(count));
  } catch {
    // Keep the current count in memory if storage is unavailable.
  }
  updateHunt({ count, hiddenOn: null, lastFound: path, walking });

  if (walking) {
    window.setTimeout(() => {
      const latest = getHunt();
      if (latest.lastFound === path && latest.walking) {
        updateHunt({ ...latest, walking: false });
      }
    }, walkDuration);
  }
}

export function ShoeGame() {
  const hunt = useHunt();

  return (
    <div id="joote" className="shoe-game">
      <div className="shoe-scene">
        {hunt && <JooteChurana
          key={hunt.count}
          size="100%"
          initialStolen={!!hunt.hiddenOn}
          locked={!!hunt.hiddenOn || hunt.count === total}
          onSteal={startRound}
        />}
      </div>
      <div className="shoe-note">
        <h2>{wedding.game}</h2>
        <div role="status">
          {hunt && <p>
            {hunt.count === total ? wedding.complete : hunt.hiddenOn ? wedding.hidden : hunt.count ? wedding.keepLooking : wedding.huntIntro}
            {" "}<strong>{hunt.count}/{total}</strong>
          </p>}
        </div>
      </div>
    </div>
  );
}

export function HiddenShoe() {
  const path = usePathname();
  const hunt = useHunt();
  const index = hidingPlaces.findIndex(place => place.path === path);
  const found = hunt?.lastFound === path;
  if (index < 0 || !hunt || (!found && hunt.hiddenOn !== path)) return null;

  const walking = found && hunt.walking;
  const showPotli = !found || walking;
  return (
    <div
      className="shoe-find"
      data-tucked={showPotli ? index % 2 ? "left" : "right" : undefined}
      data-walking={walking || undefined}
      style={walking ? { animationDuration: `${walkDuration}ms` } : undefined}
      role="status"
    >
      {showPotli ? (
        <button type="button" disabled={walking} aria-label={wedding.find} onClick={() => collect(path)}>
          <HiddenPotli walking={walking} />
        </button>
      ) : (
        <Link href="/#joote">{wedding.found} {hunt.count}/{total} · {hidingPlaces[index].message} {wedding.resume}</Link>
      )}
    </div>
  );
}
