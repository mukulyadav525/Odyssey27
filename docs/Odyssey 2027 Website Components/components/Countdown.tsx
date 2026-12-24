'use client';
import { useEffect, useState } from 'react';

// Fest start (IST). Edit this one line if the start time changes.
const TARGET = new Date('2027-01-29T10:00:00+05:30').getTime();
const END = new Date('2027-01-30T23:59:00+05:30').getTime();

export default function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const left = now === null ? null : Math.max(0, TARGET - now);
  const s = left === null ? 0 : Math.floor(left / 1000);
  const pad = (n: number) => (left === null ? '--' : String(n).padStart(2, '0'));
  const units: [string, string][] = [
    ['Days', pad(Math.floor(s / 86400))],
    ['Hours', pad(Math.floor((s % 86400) / 3600))],
    ['Min', pad(Math.floor((s % 3600) / 60))],
    ['Sec', pad(s % 60)],
  ];
  const live = now !== null && now >= TARGET && now <= END;
  const over = now !== null && now > END;

  return (
    <section className="od-cd" aria-label="Countdown to Odyssey 2027">
      <p className="od-cd__eyebrow">{live ? 'Right now' : over ? 'Thank you' : 'The baraat arrives in'}</p>
      {live || over ? (
        <h2 className="od-cd__live">{live ? <>Odyssey is <i>live</i></> : 'See you next year'}</h2>
      ) : (
        <>
          <h2 className="od-cd__title">Band Baaja <i>countdown</i></h2>
          <div className="od-cd__row" role="timer" aria-live="off">
            {units.map(([label, v], i) => (
              <div className="od-cd__tile" key={label}>
                <div className="od-cd__arch">{v}</div>
                <div className="od-cd__lbl">{label}</div>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="od-cd__date"><b>29–30 January 2027</b> · IIIT Delhi</p>

      <style jsx global>{`
.od-cd{box-sizing:border-box;--red:#7d0f1e;--red2:#a3162b;--cream:#fde9d6;--peach:#f7cfae;--gold:#f2a516;--ink:#5a0a15;
 position:relative;width:100%;padding:44px 16px 36px;color:var(--cream);text-align:center;
 background:radial-gradient(900px 260px at 50% 0,#b01d33 0,transparent 70%),linear-gradient(180deg,var(--red2),var(--red));
 font-family:'Space Mono',ui-monospace,monospace;overflow:hidden}
.od-cd::before{content:"";position:absolute;inset:0;opacity:.12;pointer-events:none;
 background:radial-gradient(circle at 50% 50%,transparent 0 13px,var(--cream) 14px 15px,transparent 16px) 0 0/56px 56px,radial-gradient(circle at 50% 50%,var(--cream) 2px,transparent 2.6px) 0 0/28px 28px}
.od-cd::after{content:"";position:absolute;left:0;right:0;top:0;height:14px;
 background:radial-gradient(circle at 50% 0,var(--cream) 10px,transparent 10.5px) 0 0/28px 14px repeat-x}
.od-cd > *{position:relative;z-index:1}
.od-cd__eyebrow{font:400 clamp(11px,2.6vw,13px)/1 'Space Mono',monospace;letter-spacing:.32em;text-transform:uppercase;color:var(--peach);margin:0 0 6px}
.od-cd__title{font:400 clamp(30px,7vw,54px)/1.05 'Chetta Vissto','Playfair Display',Georgia,serif;margin:0 0 24px;color:var(--cream)}
.od-cd__title i{font-style:italic;color:var(--gold)}
.od-cd__row{display:flex;justify-content:center;align-items:flex-start;gap:clamp(6px,2vw,22px);max-width:760px;margin:0 auto}
.od-cd__tile{flex:1 1 0;max-width:150px;min-width:0}
.od-cd__arch{background:var(--cream);color:var(--red);border-radius:999px 999px 14px 14px;border:3px solid var(--gold);
 outline:2px solid #fde9d655;outline-offset:3px;padding:clamp(18px,4vw,34px) 4px clamp(10px,2vw,16px);
 font:400 clamp(30px,8.4vw,68px)/1 'Chetta Vissto','Playfair Display',Georgia,serif;font-variant-numeric:tabular-nums;box-shadow:0 10px 24px #3a05103a}
.od-cd__lbl{margin-top:12px;font:400 clamp(15px,3.6vw,20px)/1 'Samarkan','Chetta Vissto','Space Mono',serif;letter-spacing:.04em;color:var(--peach)}
.od-cd__sep{align-self:center;color:var(--gold);font-size:clamp(10px,2.2vw,16px);margin-top:-22px}
.od-cd__date{margin:26px 0 0;font:400 clamp(11px,2.8vw,14px)/1.5 'Space Mono',monospace;letter-spacing:.14em;color:var(--cream)}
.od-cd__date b{color:var(--gold);font-weight:700}
.od-cd__live{font:400 clamp(30px,7vw,56px)/1.1 'Chetta Vissto','Playfair Display',Georgia,serif;margin:6px 0}

      `}</style>
    </section>
  );
}
