// @ts-nocheck
/* eslint-disable */
'use client';
import { useEffect, useRef } from 'react';

// EDIT THE GENRES HERE (id is stored with each vote, keep ids short and stable)
const GENRES = [
  { id: 'bollywood', label: 'Bollywood', note: 'Filmi favourites' },
  { id: 'punjabi', label: 'Punjabi', note: 'Bhangra and beats' },
  { id: 'edm', label: 'EDM', note: 'Drop the bass' },
  { id: 'sufi', label: 'Sufi', note: 'Qawwali nights' },
  { id: 'indie', label: 'Indie', note: 'Live band' },
];

function initVote(root, opts) {
  const q = (s) => root.querySelector(s);
  const wrap = q('[data-arches]'), totalEl = q('[data-total]'), msg = q('[data-msg]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let counts = {}, mine = null, timer = 0, alive = true, busy = false;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  let vid = store.get('odyssey-sv-id');
  if (!vid) { vid = 'v' + Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('odyssey-sv-id', vid); }
  const saved = store.get('odyssey-sv-pick');
  if (saved && GENRES.some((g) => g.id === saved)) mine = saved;

  const btns = {};
  GENRES.forEach((g) => {
    const b = document.createElement('button');
    b.className = 'od-sv__arch'; b.type = 'button'; b.dataset.id = g.id;
    const fill = document.createElement('span'); fill.className = 'od-sv__fill';
    const tag = document.createElement('span'); tag.className = 'od-sv__tag'; tag.textContent = '✓ Yours';
    const name = document.createElement('span'); name.className = 'od-sv__name'; name.textContent = g.label;
    const pct = document.createElement('span'); pct.className = 'od-sv__pct';
    const cnt = document.createElement('small'); cnt.className = 'od-sv__cnt';
    const right = document.createElement('span'); right.className = 'od-sv__right'; right.append(cnt, pct);
    b.append(fill, name, tag, right); wrap.appendChild(b); btns[g.id] = { b, fill, pct, cnt };
    b.addEventListener('click', () => vote(g.id));
  });

  function render() {
    const total = GENRES.reduce((s, g) => s + (counts[g.id] || 0), 0);
    const max = Math.max(1, ...GENRES.map((g) => counts[g.id] || 0));
    totalEl.textContent = total;
    GENRES.forEach((g) => {
      const n = counts[g.id] || 0, p = total ? Math.round((n / total) * 100) : 0, e = btns[g.id];
      e.b.style.setProperty('--n', String(n)); e.b.style.setProperty('--rel', String(max ? n / max : 0)); e.b.title = g.label + ': ' + n + ' guesses';
      e.pct.textContent = p + '%'; e.cnt.textContent = n;
      e.b.setAttribute('aria-pressed', String(mine === g.id));
      e.b.setAttribute('aria-label', g.label + ', ' + p + ' percent, ' + n + ' guesses' + (mine === g.id ? ', your guess' : ''));
    });
  }
  async function refresh() {
    if (!alive || document.hidden) return;
    try { const r = await opts.load(); if (r && r.counts && !busy) { counts = r.counts; render(); } } catch (e) {}
  }
  async function vote(id) {
    if (busy || mine === id) return;
    busy = true; msg.textContent = '';
    const prev = mine, prevCounts = { ...counts };
    if (prev) counts[prev] = Math.max(0, (counts[prev] || 0) - 1);
    counts[id] = (counts[id] || 0) + 1; mine = id; render();
    try { await opts.submit({ id: vid, genre: id }); store.set('odyssey-sv-pick', id); msg.textContent = prev ? 'Guess changed.' : 'Guess locked in. Check back on the night.'; }
    catch (e) { mine = prev; counts = prevCounts; render(); msg.textContent = 'Could not save your guess. Try again in a moment.'; }
    busy = false; refresh();
  }
  render(); refresh(); timer = setInterval(refresh, 5000);
  return () => { alive = false; clearInterval(timer); };
}


const api = {
  load: () => fetch('/api/vote').then((r) => r.json()),
  submit: (v) =>
    fetch('/api/vote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) }).then((r) => {
      if (!r.ok) throw new Error('bad');
    }),
};

export default function SangeetVote() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ref.current ? initVote(ref.current, api) : undefined), []);
  return (
    <>
<section ref={ref} className="od-sv" aria-label="Guess the opening act">
<div className="od-sv__top"><div><p className="od-sv__eye">Play with us</p><h2 className="od-sv__title">Guess the opening act</h2><p className="od-sv__sub">Which genre opens the reception night? Tap to guess. Longer pill = more votes.</p></div>
<p className="od-sv__meta"><span className="od-sv__live"></span>LIVE · <b data-total>0</b> guesses</p></div>
<div className="od-sv__row" data-arches></div>
<p className="od-sv__msg" data-msg role="status"></p>
</section>
      <style jsx global>{`
.od-sv{--red:#7d0f1e;--red2:#a3162b;--cream:#fde9d6;--peach:#f7cfae;--gold:#f2a516;--ink:#5a0a15;box-sizing:border-box;position:relative;width:100%;padding:30px 16px 24px;color:var(--cream);
 background:radial-gradient(800px 200px at 50% 0,#b01d33 0,transparent 70%),linear-gradient(180deg,var(--red2),var(--red));font-family:'Space Mono',ui-monospace,monospace;overflow:hidden}
.od-sv *,.od-sv *::before,.od-sv *::after{box-sizing:border-box}
.od-sv::before{content:"";position:absolute;inset:0;opacity:.1;pointer-events:none;background:radial-gradient(circle,transparent 0 13px,var(--cream) 14px 15px,transparent 16px) 0 0/56px 56px}
.od-sv>*{position:relative;z-index:1;max-width:980px;margin-left:auto;margin-right:auto}
.od-sv__top{display:flex;justify-content:space-between;align-items:flex-end;gap:12px 24px;flex-wrap:wrap;margin-bottom:16px}
.od-sv__eye{font:400 11px/1 'Space Mono',monospace;letter-spacing:.3em;text-transform:uppercase;color:var(--peach);margin:0 0 6px}
.od-sv__title{font:400 clamp(28px,5vw,42px)/1.05 'Chetta Vissto','Playfair Display',Georgia,serif;margin:0 0 4px}
.od-sv__sub{font-size:12px;line-height:1.5;color:var(--peach);margin:0}
.od-sv__meta{margin:0;font-size:11px;letter-spacing:.14em;color:var(--peach);white-space:nowrap}
.od-sv__meta b{color:var(--gold)}
.od-sv__live{display:inline-block;width:8px;height:8px;border-radius:50%;background:#7dffa0;margin-right:8px;box-shadow:0 0 8px #7dffa0;animation:odsv 1.6s infinite}
@keyframes odsv{50%{opacity:.35}}
.od-sv__row{display:flex;flex-wrap:wrap;gap:10px}
.od-sv__arch{position:relative;flex:var(--n,1) 1 0;min-width:96px;height:48px;padding:0 16px;display:flex;align-items:center;justify-content:space-between;gap:8px;overflow:hidden;cursor:pointer;
 background:var(--cream);color:var(--red);border:2px solid var(--gold);border-radius:999px;font-family:inherit;transition:transform .2s,box-shadow .2s,flex-grow .9s cubic-bezier(.2,.8,.2,1),width .9s cubic-bezier(.2,.8,.2,1)}
.od-sv__arch:hover{transform:translateY(-2px)}
.od-sv__arch:focus-visible{outline:3px solid #fff;outline-offset:2px}
.od-sv__arch[aria-pressed=true]{box-shadow:0 0 0 3px var(--cream);background:var(--gold)}
.od-sv__fill{display:none}
.od-sv__name{position:relative;font:400 20px/1 'Chetta Vissto','Playfair Display',Georgia,serif;color:var(--red);white-space:nowrap}
.od-sv__tag{position:relative;font-size:10px;letter-spacing:.08em;text-transform:uppercase;background:var(--red);color:var(--cream);padding:2px 7px;border-radius:99px;display:none!important}
.od-sv__right{position:relative;display:flex;align-items:baseline;gap:6px;margin-left:auto}
.od-sv__cnt{display:none}
.od-sv__pct{font:700 13px 'Space Mono',monospace;color:var(--red)}
.od-sv__msg{min-height:16px;margin-top:10px;margin-bottom:0;font-size:12px;color:var(--cream)}
@media(max-width:620px){.od-sv__row{flex-direction:column;align-items:flex-start}.od-sv__arch{flex:none;width:max(130px,calc(var(--rel,1)*100%));padding:0 14px}.od-sv__name{font-size:18px}}
@media(prefers-reduced-motion:reduce){.od-sv__fill,.od-sv__arch{transition:none}.od-sv__live{animation:none}}

      `}</style>
    </>
  );
}
