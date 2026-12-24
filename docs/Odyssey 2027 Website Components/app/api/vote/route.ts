import { NextResponse } from 'next/server';

// Keep this list in sync with GENRES at the top of components/SangeetVote.tsx
const GENRES = ['bollywood', 'punjabi', 'edm', 'sufi', 'indie'];

// ---- STORE: in-memory demo. Resets on restart and on serverless cold starts.
// For the live fest, swap these functions for a database (Vercel KV, Supabase, Firebase...).
const g = globalThis as any;
const votes: Record<string, string> = g.__odyssey_votes ?? (g.__odyssey_votes = {}); // voterId -> genre
const lastByIp: Record<string, number> = g.__odyssey_vip ?? (g.__odyssey_vip = {});
async function setVote(id: string, genre: string) { votes[id] = genre; }
async function countAll(): Promise<Record<string, number>> {
  const c: Record<string, number> = Object.fromEntries(GENRES.map((x) => [x, 0]));
  for (const genre of Object.values(votes)) if (c[genre] !== undefined) c[genre]++;
  return c;
}
// ----

export async function GET() {
  return NextResponse.json({ counts: await countAll() });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const id = String(body?.id ?? '');
  const genre = String(body?.genre ?? '');
  if (!/^[a-z0-9]{8,64}$/i.test(id) || !GENRES.includes(genre))
    return NextResponse.json({ error: 'bad input' }, { status: 400 });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
  const now = Date.now();
  if (now - (lastByIp[ip] ?? 0) < 1500) return NextResponse.json({ error: 'slow down' }, { status: 429 });
  lastByIp[ip] = now;
  await setVote(id, genre); // same voter id again = changes their guess, never double counts
  return NextResponse.json({ ok: true });
}
