export const PUBLIC_FEED_TTL_MS = 15_000;

export function publicFeedCache<Row>(read: () => Promise<Row[]>): {
  read: () => Promise<{ rows: Row[]; expiresAt: number }>;
  clear: () => void;
} {
  type Snapshot = { rows: Row[]; expiresAt: number };
  let current: Promise<Snapshot> | undefined;
  let expiresAt = 0;

  return {
    read(): Promise<Snapshot> {
      if (current && Date.now() < expiresAt) return current;
      expiresAt = Infinity;
      const expires = Date.now() + PUBLIC_FEED_TTL_MS;
      const pending = read().then((rows) => {
        if (current === pending) expiresAt = expires;
        return { rows, expiresAt: expires };
      }).catch((error: unknown) => {
        if (current === pending) current = undefined;
        throw error;
      });
      current = pending;
      return pending;
    },
    clear(): void { current = undefined; },
  };
}
