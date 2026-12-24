import { NextResponse } from 'next/server';

type Row = { name: string; college: string; score: number; t: number };

// ---- STORE: in-memory demo. Resets on restart and on serverless cold starts.
// For the live fest, swap these three functions for a database (Vercel KV, Supabase, Firebase...).
const g = globalThis as any;
const rows: Row[] = g.__odyssey_scores ?? (g.__odyssey_scores = []);
const lastByIp: Record<string, number> = g.__odyssey_ip ?? (g.__odyssey_ip = {});
async function addRow(r: Row) { rows.push(r); }
async function allRows(): Promise<Row[]> { return rows; }
// ----

const MAX_SCORE = 600; // generous cap; reject impossible scores
const clean = (s: unknown, n: number) => String(s ?? '').replace(/[<>]/g, '').trim().slice(0, n);

export async function GET() {
  const all = await allRows();
  // best score per player (name + college)
  const best = new Map<string, Row>();
  for (const r of all) {
    const k = r.name.toLowerCase() + '|' + r.college.toLowerCase();
    if (!best.has(k) || best.get(k)!.score < r.score) best.set(k, r);
  }
  const players = [...best.values()].sort((a, b) => b.score - a.score).slice(0, 10)
    .map(({ name, college, score }) => ({ name, college, score }));
  // college score = sum of its top 3 players' best scores
  const byCollege = new Map<string, { label: string; scores: number[] }>();
  for (const r of best.values()) {
    const k = r.college.toLowerCase();
    if (!byCollege.has(k)) byCollege.set(k, { label: r.college, scores: [] });
    byCollege.get(k)!.scores.push(r.score);
  }
  const colleges = [...byCollege.values()]
    .map((c) => ({ college: c.label, score: c.scores.sort((a, b) => b - a).slice(0, 3).reduce((x, y) => x + y, 0) }))
    .sort((a, b) => b.score - a.score).slice(0, 10);
  return NextResponse.json({ players, colleges });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = clean(body?.name, 24);
  const college = clean(body?.college, 40);
  const score = Number(body?.score);
  if (!name || !college || !Number.isInteger(score) || score < 0 || score > MAX_SCORE)
    return NextResponse.json({ error: 'bad input' }, { status: 400 });
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
  const now = Date.now();
  if (now - (lastByIp[ip] ?? 0) < 15000) return NextResponse.json({ error: 'slow down' }, { status: 429 });
  lastByIp[ip] = now;
  await addRow({ name, college, score, t: now });
  return NextResponse.json({ ok: true });
}
