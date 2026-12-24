// @ts-nocheck
/* eslint-disable */
'use client';
import { useEffect, useRef } from 'react';

function initLaddoo(root, opts){
  const q=s=>root.querySelector(s);
  const ctl=new AbortController(),sig=ctl.signal;
  const on=(el,ev,fn)=>el.addEventListener(ev,fn,{signal:sig});
  const W=360,H=560,dpr=Math.min(2,window.devicePixelRatio||1);
  const cv=q('[data-cv]'),c=cv.getContext('2d');cv.width=W*dpr;cv.height=H*dpr;c.scale(dpr,dpr);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const idle=q('[data-idle]'),over=q('[data-over]'),hud=q('[data-hud]'),msg=q('[data-msg]'),form=q('[data-form]');
  let phase='idle',g=null,raf=0,lastT=0,targetX=W/2,keys={l:0,r:0},tab='players',board={players:[],colleges:[]},submitted=false;
  const rnd=(a,b)=>a+Math.random()*(b-a);

  function reset(){g={x:W/2,items:[],parts:[],pops:[],score:0,lives:3,combo:0,t:0,spawn:.5,shake:0};targetX=W/2}
  function start(){reset();phase='play';idle.hidden=true;over.hidden=true;hud.hidden=false;submitted=false;msg.textContent='';form.hidden=false;lastT=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
  function end(){phase='over';hud.hidden=true;over.hidden=false;q('[data-final]').textContent=g.score;form.hidden=false;
    q('[data-over-note]').textContent=g.score>0?'Add your name and college to join the board.':'Catch a laddoo or two, then try again.';}

  const TW=()=>Math.max(28,50-g.t*.18);
  function mult(){return g.combo>=10?3:g.combo>=5?2:1}
  function burst(x,y,cols,n){for(let i=0;i<n;i++)g.parts.push({x,y,vx:rnd(-90,90),vy:rnd(-150,-20),l:rnd(.4,.8),col:cols[i%cols.length]})}
  function step(dt){
    g.t+=dt;
    targetX=Math.max(50,Math.min(W-50,targetX+(keys.r-keys.l)*440*dt));
    g.x+=(targetX-g.x)*Math.min(1,dt*14);
    g.spawn-=dt;
    if(g.spawn<=0){g.spawn=Math.max(.2,.72-g.t*.013);
      const sp=Math.min(620,190+g.t*8);
      if(g.t>25&&g.t-(g.lastWall||0)>5&&Math.random()<.14){g.lastWall=g.t;const gap=rnd(90,W-90);
        for(let x=30;x<=W-30;x+=52){if(Math.abs(x-gap)>80)g.items.push({type:'o',x0:x,x:0,y:-24,v:sp,rot:rnd(0,6),seed:0,ph:0,amp:0})}
        g.items.push({type:'l',x0:gap,x:0,y:-24,v:sp,rot:0,seed:rnd(0,100),ph:0,amp:0});g.spawn=Math.max(.7,g.spawn*2.5)}
      else{const r=Math.random(),pO=Math.min(.46,.26+g.t*.004),type=r<pO?'o':r>.97?'g':'l';
        g.items.push({type,x0:rnd(46,W-46),x:0,y:-24,v:sp*(type==='g'?1.25:rnd(.85,1.15)),rot:rnd(0,6.28),seed:Math.random()*100,ph:rnd(0,6.28),amp:(type==='g'||(g.t>20&&(type==='o'||(g.t>35&&Math.random()<.5))))?rnd(18,44):0})}}
    for(const it of g.items){it.y+=it.v*dt;it.rot+=dt*1.5;it.x=Math.max(24,Math.min(W-24,it.x0+Math.sin(g.t*3+it.ph)*it.amp));if(it.type==='g'&&Math.random()<.5)g.parts.push({x:it.x+rnd(-6,6),y:it.y-12,vx:rnd(-15,15),vy:rnd(10,40),l:.5,col:'#ffe27a'});
      if(!it.done&&it.y>H-66&&it.y<H-34&&Math.abs(it.x-g.x)<TW()+10){it.done=true;
        if(it.type==='o'){g.lives--;g.combo=0;g.shake=reduce?0:.25;burst(it.x,it.y,['#c2186f','#7d0f1e','#fde9d6'],14);g.pops.push({x:it.x,y:it.y-20,t:0,s:'-1',col:'#ff9aa8'});if(g.lives<=0){end();return}}
        else{g.combo++;const p=(it.type==='g'?5:1)*mult();g.score+=p;burst(it.x,it.y,['#f2a516','#fde9d6','#e8590c'],10);g.pops.push({x:it.x,y:it.y-20,t:0,s:'+'+p,col:'#ffd27a'})}}
      else if(it.y>H+30){it.done=true;if(it.type!=='o')g.combo=0}}
    g.items=g.items.filter(i=>!i.done&&i.y<=H+30);
    for(const p of g.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt;p.l-=dt}g.parts=g.parts.filter(p=>p.l>0);
    for(const p of g.pops){p.t+=dt;p.y-=40*dt}g.pops=g.pops.filter(p=>p.t<.8);
    g.shake=Math.max(0,g.shake-dt);
    q('[data-score]').textContent=g.score;q('[data-combo]').textContent=mult()>1?('×'+mult()+' combo'):'';
    q('[data-lives]').textContent='🪔'.repeat(0)+'●'.repeat(Math.max(0,g.lives))+'○'.repeat(Math.max(0,3-g.lives));
  }

  function bg(){const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#6a0b18');gr.addColorStop(1,'#25060b');c.fillStyle=gr;c.fillRect(0,0,W,H);
    c.strokeStyle='rgba(253,233,214,.07)';c.lineWidth=1;for(let y=40;y<H;y+=56)for(let x=(y/56%2)*28;x<W+28;x+=56){c.beginPath();c.arc(x,y,14,0,6.283);c.stroke()}
    const cols=['#f2a516','#c2186f','#fde9d6','#e8590c'];c.strokeStyle='#f2a516';c.beginPath();c.moveTo(0,10);c.quadraticCurveTo(W/2,34,W,10);c.stroke();
    for(let i=0;i<9;i++){const x=20+i*40,y=10+Math.sin(i/8*Math.PI)*12;c.fillStyle=cols[i%4];c.beginPath();c.moveTo(x-9,y);c.lineTo(x+9,y);c.lineTo(x,y+20);c.fill()}}
  function laddoo(x,y,r,seed,gold){const gr=c.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);
    if(gold){gr.addColorStop(0,'#fff6c9');gr.addColorStop(.5,'#ffc933');gr.addColorStop(1,'#b8730a');c.shadowColor='#ffd75e';c.shadowBlur=14}
    else{gr.addColorStop(0,'#ffd36b');gr.addColorStop(.55,'#f4a31a');gr.addColorStop(1,'#a85d0a')}
    c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();c.shadowBlur=0;
    c.fillStyle='rgba(120,55,5,.45)';for(let i=0;i<9;i++){const a=(seed*7+i*2.4)%6.283,d=(((seed*13+i*5)%10)/10)*r*.8;c.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d,1.8,1.8)}}
  function golden(x,y,rot,seed){c.save();c.translate(x,y);c.save();c.rotate(rot*1.4);c.fillStyle='rgba(255,236,150,.4)';
    for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(-4,-14);c.lineTo(0,-34);c.lineTo(4,-14);c.fill()}c.restore();
    c.shadowColor='#fff0a8';c.shadowBlur=18;const r=18,gr=c.createRadialGradient(-r*.35,-r*.4,2,0,0,r);gr.addColorStop(0,'#fffef2');gr.addColorStop(.35,'#ffe680');gr.addColorStop(.75,'#d9a21b');gr.addColorStop(1,'#8a5a00');
    c.fillStyle=gr;c.beginPath();c.arc(0,0,r,0,6.283);c.fill();c.shadowBlur=0;c.strokeStyle='#fffbd0';c.lineWidth=1.5;c.beginPath();c.arc(0,0,r-2,.2,Math.PI*.8);c.stroke();
    c.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<3;i++){const a=rot*2+i*2.09+seed,d=r+8+Math.sin(rot*4+i)*3,sx=Math.cos(a)*d,sy=Math.sin(a)*d,s=3+Math.abs(Math.sin(rot*5+i))*2.5;
      c.beginPath();c.moveTo(sx,sy-s);c.lineTo(sx+s*.35,sy-s*.35);c.lineTo(sx+s,sy);c.lineTo(sx+s*.35,sy+s*.35);c.lineTo(sx,sy+s);c.lineTo(sx-s*.35,sy+s*.35);c.lineTo(sx-s,sy);c.lineTo(sx-s*.35,sy-s*.35);c.fill()}c.restore()}
  function onion(x,y,r,rot){c.save();c.translate(x,y);c.rotate(Math.sin(rot)*.25);
    const gr=c.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r);gr.addColorStop(0,'#f1b6d0');gr.addColorStop(.6,'#b0407a');gr.addColorStop(1,'#6b1e4a');
    c.fillStyle=gr;c.beginPath();c.moveTo(0,-r*1.25);c.bezierCurveTo(r*.3,-r*.7,r*1.05,-r*.5,r,r*.1);c.bezierCurveTo(r*.9,r*.9,-r*.9,r*.9,-r,r*.1);c.bezierCurveTo(-r*1.05,-r*.5,-r*.3,-r*.7,0,-r*1.25);c.fill();
    c.strokeStyle='rgba(255,230,240,.35)';c.lineWidth=1;for(const k of[-.5,0,.5]){c.beginPath();c.moveTo(0,-r*1.1);c.quadraticCurveTo(r*k*1.4,0,r*k*.6,r*.85);c.stroke()}c.restore()}
  function tray(x,w){const y=H-48;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x+3,y+12,w,10,0,0,6.283);c.fill();
    const gr=c.createLinearGradient(0,y-8,0,y+14);gr.addColorStop(0,'#ffe08a');gr.addColorStop(1,'#a86a0c');c.fillStyle=gr;c.beginPath();c.ellipse(x,y+4,w,13,0,0,6.283);c.fill();
    c.fillStyle='#7a4a08';c.beginPath();c.ellipse(x,y+1,w-10,8,0,0,6.283);c.fill();c.strokeStyle='#fff1b8';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y+4,w,13,0,Math.PI*1.05,Math.PI*1.95);c.stroke()}
  function draw(){c.save();if(g&&g.shake>0)c.translate(rnd(-4,4),rnd(-4,4));bg();
    if(g){for(const it of g.items){it.type==='o'?onion(it.x,it.y,16,it.rot):it.type==='g'?golden(it.x,it.y,it.rot,it.seed):laddoo(it.x,it.y,15,it.seed,false)}
      tray(g.x,TW()+6);for(const p of g.parts){c.globalAlpha=Math.max(0,p.l*1.6);c.fillStyle=p.col;c.fillRect(p.x,p.y,3,3)}c.globalAlpha=1;
      c.textAlign='center';c.font='700 18px "Space Mono",monospace';for(const p of g.pops){c.globalAlpha=1-p.t/.8;c.fillStyle=p.col;c.fillText(p.s,p.x,p.y)}c.globalAlpha=1}
    else tray(W/2,56);c.restore()}
  function loop(t){const dt=Math.min(.05,(t-lastT)/1000);lastT=t;if(phase==='play')step(dt);draw();if(phase==='play')raf=requestAnimationFrame(loop)}
  draw();

  // input
  const px=e=>{const r=cv.getBoundingClientRect();return(e.clientX-r.left)*W/r.width};
  on(cv,'pointermove',e=>{if(phase==='play')targetX=Math.max(50,Math.min(W-50,px(e)))});
  on(cv,'pointerdown',e=>{if(phase==='play')targetX=Math.max(50,Math.min(W-50,px(e)))});
  on(window,'keydown',e=>{if(phase!=='play')return;if(e.key==='ArrowLeft'){keys.l=1;e.preventDefault()}if(e.key==='ArrowRight'){keys.r=1;e.preventDefault()}});
  on(window,'keyup',e=>{if(e.key==='ArrowLeft')keys.l=0;if(e.key==='ArrowRight')keys.r=0});
  q('[data-play]').addEventListener('click',start,{signal:sig});q('[data-again]').addEventListener('click',start,{signal:sig});

  // board
  function render(){const ol=q('[data-list]');ol.textContent='';const rows=tab==='players'?board.players:board.colleges;
    if(!rows.length){const li=document.createElement('li');li.className='od-lg__empty';li.textContent='No scores yet. Be the first.';ol.appendChild(li);return}
    rows.forEach((r,i)=>{const li=document.createElement('li');const a=document.createElement('span');a.className='od-lg__rk';a.textContent=i+1;
      const b=document.createElement('span');b.className='od-lg__nm';b.textContent=tab==='players'?r.name:r.college;
      if(tab==='players'){const s=document.createElement('small');s.textContent=r.college;b.appendChild(s)}
      const d=document.createElement('span');d.className='od-lg__sc';d.textContent=r.score;li.append(a,b,d);ol.appendChild(li)})}
  async function load(){try{board=await opts.load();}catch(e){}render()}
  q('[data-tabs]').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tab=b.dataset.tab;q('[data-tabs]').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()},{signal:sig});
  on(form,'submit',async e=>{e.preventDefault();if(submitted||!g)return;const name=q('[data-name]').value.trim(),college=q('[data-college]').value.trim();
    if(!name||!college){msg.textContent='Please add your name and college.';return}
    submitted=true;msg.textContent='Saving…';
    try{await opts.submit({name,college,score:g.score});msg.textContent='Saved. Check the board!';form.hidden=true;await load()}
    catch(err){submitted=false;msg.textContent='Could not save. Try again.'}});
  load();
  root.__laddoo={end:()=>{if(g)end()},state:()=>g};
  return()=>{ctl.abort();cancelAnimationFrame(raf)};
}


const api = {
  load: () => fetch('/api/scores').then((r) => r.json()),
  submit: (row) =>
    fetch('/api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(row) }).then((r) => {
      if (!r.ok) throw new Error('bad');
    }),
};

export default function LaddooCatch() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ref.current ? initLaddoo(ref.current, api) : undefined), []);
  return (
    <>
<section ref={ref} className="od-lg" aria-label="Catch the Laddoo game">
<div className="od-lg__head"><p className="od-lg__eye">Play with us</p><h2 className="od-lg__title">Catch the laddoo</h2><p className="od-lg__sub">Catch the laddoos, dodge the onions, and climb the board for your college.</p></div>
<div className="od-lg__grid">
<div className="od-lg__stage"><canvas data-cv width={360} height={560} aria-label="Game area: move left and right to catch laddoos" />
<div className="od-lg__hud" data-hud hidden><span>Score <b data-score>0</b></span><span data-combo></span><span data-lives></span></div>
<div className="od-lg__ov" data-idle><h3>Catch the Laddoo</h3><p>Move your finger, mouse or arrow keys to slide the thali.<br>Laddoo +1 · Golden star laddoo +5 (rare and fast)<br>Onion costs a life (you have 3)<br>Chain catches for ×2 and ×3<br>It speeds up, the thali shrinks, and onion walls appear</p><button className="od-lg__btn" data-play>PLAY</button></div>
<div className="od-lg__ov" data-over hidden><p>Your score</p><div className="od-lg__big" data-final>0</div><p data-over-note></p>
<form data-form><input data-name maxLength="24" placeholder="Your name" autocomplete="off" /><input data-college maxLength="40" list="od-lg-colleges" placeholder="Your college" autocomplete="off" /><datalist id="od-lg-colleges"><option value="IIIT Delhi" /><option value="IIT Delhi" /><option value="DTU" /><option value="NSUT" /><option value="Delhi University" /><option value="Jamia Millia Islamia" /><option value="JNU" /><option value="Ashoka University" /><option value="Other" /></datalist><button className="od-lg__btn" type="submit">SUBMIT SCORE</button></form>
<p className="od-lg__msg" data-msg></p><button className="od-lg__ghost" data-again>Play again</button></div></div>
<div className="od-lg__panel"><p className="od-lg__lab">Leaderboard</p><div className="od-lg__tabs" data-tabs><button data-tab="players" aria-pressed="true">Players</button><button data-tab="colleges" aria-pressed="false">Colleges</button></div>
<ol data-list></ol><p className="od-lg__hint">College score = the top 3 scores from that college added together.</p></div>
</div></section>
      <style jsx global>{`
.od-lg{--red:#7d0f1e;--red2:#a3162b;--cream:#fde9d6;--peach:#f7cfae;--gold:#f2a516;--ink:#5a0a15;box-sizing:border-box;position:relative;width:100%;padding:56px 16px 48px;color:var(--cream);
 background:radial-gradient(900px 300px at 50% 0,#b01d33 0,transparent 70%),linear-gradient(180deg,var(--red2),var(--red));font-family:'Space Mono',ui-monospace,monospace;overflow:hidden}
.od-lg *,.od-lg *::before,.od-lg *::after{box-sizing:border-box}
.od-lg::before{content:"";position:absolute;inset:0;opacity:.1;pointer-events:none;background:radial-gradient(circle,transparent 0 13px,var(--cream) 14px 15px,transparent 16px) 0 0/56px 56px}
.od-lg>*{position:relative;z-index:1}
.od-lg__head{text-align:center;margin:0 auto 28px;max-width:640px}
.od-lg__eye{font:400 12px/1 'Space Mono',monospace;letter-spacing:.3em;text-transform:uppercase;color:var(--peach);margin:0 0 10px}
.od-lg__title{font:400 clamp(34px,7vw,60px)/1.05 'Chetta Vissto','Playfair Display',Georgia,serif;margin:0 0 10px}
.od-lg__sub{font-size:13px;line-height:1.7;color:var(--peach);margin:0}
.od-lg__grid{display:grid;grid-template-columns:minmax(0,360px) minmax(0,1fr);gap:28px;max-width:900px;margin:0 auto;align-items:start;justify-content:center}
.od-lg__stage{position:relative;width:100%;aspect-ratio:360/560;border-radius:999px 999px 22px 22px / 150px 150px 22px 22px;overflow:hidden;border:3px solid var(--gold);outline:2px solid #fde9d655;outline-offset:4px;box-shadow:0 24px 50px #2a05098a;background:#25060b;touch-action:none}
.od-lg__stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:ew-resize}
.od-lg__hud{position:absolute;left:0;right:0;top:56px;display:flex;justify-content:center;gap:18px;font:700 15px 'Space Mono',monospace;pointer-events:none;text-shadow:0 2px 6px #0008}
.od-lg__hud b{color:var(--gold)}
.od-lg__ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:70px 26px 30px;text-align:center;background:linear-gradient(180deg,#25060bd9,#25060bf2)}
.od-lg__ov[hidden],.od-lg__hud[hidden]{display:none}
.od-lg__ov h3{font:400 34px/1.05 'Chetta Vissto','Playfair Display',Georgia,serif;margin:0}
.od-lg__ov p{font-size:12px;line-height:1.7;margin:0;color:var(--peach)}
.od-lg__big{font:400 64px/1 'Chetta Vissto','Playfair Display',Georgia,serif;color:var(--gold)}
.od-lg button,.od-lg input{font:400 13px 'Space Mono',monospace}
.od-lg__btn{background:var(--gold);color:#3a1204;border:0;border-radius:12px;padding:12px 22px;min-height:44px;font-weight:700;letter-spacing:.1em;cursor:pointer}
.od-lg__btn:hover{background:#ffbb38}
.od-lg__ghost{background:transparent;color:var(--cream);border:1.5px solid #fde9d688;border-radius:12px;padding:10px 18px;min-height:44px;cursor:pointer}
.od-lg form{display:flex;flex-direction:column;gap:8px;width:100%}
.od-lg input{width:100%;padding:11px 12px;border-radius:10px;border:1.5px solid #fde9d655;background:#fff8f0;color:var(--ink)}
.od-lg__msg{min-height:16px}
.od-lg__panel{background:var(--cream);color:var(--ink);border-radius:22px;padding:20px}
.od-lg__lab{font:400 22px/1 'Samarkan','Chetta Vissto',serif;margin:0 0 12px;color:var(--red)}
.od-lg__tabs{display:flex;gap:8px;margin-bottom:12px}
.od-lg__tabs button{flex:1;min-height:44px;border-radius:12px;border:1.5px solid #7d0f1e55;background:transparent;color:var(--ink);cursor:pointer}
.od-lg__tabs button[aria-pressed=true]{background:var(--red);color:var(--cream);border-color:var(--red)}
.od-lg ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.od-lg ol li{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:12px;background:#fff6ec;border:1px solid #7d0f1e22}
.od-lg ol li:nth-child(1) .od-lg__rk{background:var(--gold);color:#3a1204}
.od-lg__rk{width:26px;height:26px;border-radius:50%;background:#7d0f1e;color:var(--cream);display:flex;align-items:center;justify-content:center;font-size:12px;flex:none}
.od-lg__nm{flex:1;min-width:0;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.od-lg__nm small{display:block;font-size:11px;color:#7d0f1ecc;overflow:hidden;text-overflow:ellipsis}
.od-lg__sc{font:700 15px 'Space Mono',monospace;color:var(--red)}
.od-lg ol li.od-lg__empty{justify-content:center;font-size:12px;color:#7d0f1ecc}
.od-lg__hint{font-size:11px;line-height:1.6;margin:12px 0 0;color:#7d0f1ecc}
@media(max-width:820px){.od-lg__grid{grid-template-columns:minmax(0,360px)}}

      `}</style>
    </>
  );
}
