// @ts-nocheck
/* eslint-disable */
'use client';
import { useEffect, useRef } from 'react';

function initRangoli(root){
  const q=s=>root.querySelector(s);
  const S=1000,C=500,RINGS=7,R0=C*0.9/RINGS;
  const floor=q('[data-floor]'),art=q('[data-art]'),fx=q('[data-fx]');
  const fc=floor.getContext('2d'),ac=art.getContext('2d'),xc=fx.getContext('2d');
  const ctl=new AbortController(),sig=ctl.signal;
  const on=(el,ev,fn)=>el.addEventListener(ev,fn,{signal:sig});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st={t:'pour',color:'#f5a30a',N:8,mirror:true,size:9,guides:true,shape:'leaf'};
  let flames=[],stack=[],pts=[],down=false,last=null,raf=0;

  function group(sel,key,cb){const g=q(sel);on(g,'click',e=>{const b=e.target.closest('button');if(!b)return;
    g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));cb(b.dataset[key])})}
  group('[data-tools]','t',v=>st.t=v);
  group('[data-sw]','c',v=>st.color=v);
  group('[data-fold]','n',v=>{st.N=+v;buildPts()});
  group('[data-shape]','s',v=>st.shape=v);
  on(q('[data-size]'),'input',e=>st.size=+e.target.value);
  on(q('[data-guides]'),'click',e=>{st.guides=!st.guides;e.currentTarget.setAttribute('aria-pressed',String(st.guides));drawFx()});
  on(q('[data-mirror]'),'click',e=>{st.mirror=!st.mirror;e.currentTarget.setAttribute('aria-pressed',String(st.mirror))});

  // dark maroon floor
  (function(){const g=fc.createRadialGradient(C,C,60,C,C,720);g.addColorStop(0,'#4a1822');g.addColorStop(1,'#1d0509');fc.fillStyle=g;fc.fillRect(0,0,S,S);
    for(let i=0;i<24000;i++){const a=Math.random()*.1;fc.fillStyle=Math.random()<.5?`rgba(255,235,220,${a})`:`rgba(0,0,0,${a*2})`;fc.fillRect(Math.random()*S,Math.random()*S,Math.random()*2.2,Math.random()*2.2)}
    fc.strokeStyle='rgba(0,0,0,.35)';fc.lineWidth=2;for(let k=1;k<5;k++){fc.beginPath();fc.moveTo(k*S/5,0);fc.lineTo(k*S/5,S);fc.moveTo(0,k*S/5);fc.lineTo(S,k*S/5);fc.stroke()}})();

  function buildPts(){pts=[];for(let k=1;k<=RINGS;k++){const n=st.N*(k>3?2:1),off=(k%2)*Math.PI/n;for(let j=0;j<n;j++){const a=off+2*Math.PI*j/n;pts.push([C+Math.cos(a)*R0*k,C+Math.sin(a)*R0*k])}}pts.push([C,C]);drawFx()}
  function snap(x,y){let b=null,d=1e9;for(const p of pts){const dd=(p[0]-x)**2+(p[1]-y)**2;if(dd<d){d=dd;b=p}}return d<45*45?b:[x,y]}
  function sym(x,y,fn){const dx=x-C,dy=y-C,base=Math.atan2(dy,dx);
    for(const m of st.mirror?[1,-1]:[1])for(let i=0;i<st.N;i++){const a=2*Math.PI*i/st.N,py=dy*m,c=Math.cos(a),s=Math.sin(a);fn(C+dx*c-py*s,C+dx*s+py*c,m*base+a)}}
  function mix(hex,t){const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,k=t>0?255:0,u=Math.abs(t);return`rgb(${r+(k-r)*u|0},${g+(k-g)*u|0},${b+(k-b)*u|0})`}

  function pour(x,y){const sh=[st.color,mix(st.color,.25),mix(st.color,-.2),st.color];
    for(let k=0;k<11;k++){const r=Math.sqrt(Math.random())*st.size,t=Math.random()*6.283,ox=x+Math.cos(t)*r,oy=y+Math.sin(t)*r,s=1+Math.random()*1.6;
      ac.fillStyle=sh[k%4];ac.globalAlpha=.75+Math.random()*.25;sym(ox,oy,(X,Y)=>ac.fillRect(X,Y,s,s))}ac.globalAlpha=1}
  function petal(x,y){const L=st.size*3;sym(x,y,(X,Y,rot)=>{ac.save();ac.translate(X,Y);ac.rotate(rot);
    const g=ac.createLinearGradient(0,0,L,0);g.addColorStop(0,mix(st.color,-.25));g.addColorStop(1,mix(st.color,.2));ac.fillStyle=g;ac.beginPath();
    if(st.shape==='round')ac.ellipse(L/2,0,L/2,L*.34,0,0,6.283);
    else{ac.moveTo(0,0);ac.bezierCurveTo(L*.25,-L*.5,L*.85,-L*.4,L,0);ac.bezierCurveTo(L*.85,L*.4,L*.25,L*.5,0,0)}
    ac.fill();ac.strokeStyle='rgba(255,255,255,.28)';ac.lineWidth=1;ac.beginPath();ac.moveTo(L*.1,0);ac.lineTo(L*.8,0);ac.stroke();ac.restore()})}
  function bead(x,y){const r=st.size*.6;sym(x,y,(X,Y)=>{const g=ac.createRadialGradient(X-r*.3,Y-r*.3,r*.1,X,Y,r);g.addColorStop(0,mix(st.color,.55));g.addColorStop(.5,st.color);g.addColorStop(1,mix(st.color,-.35));ac.fillStyle=g;ac.beginPath();ac.arc(X,Y,r,0,6.283);ac.fill()})}
  function diya(x,y){sym(x,y,(X,Y,rot)=>{ac.save();ac.translate(X,Y);ac.rotate(rot+Math.PI/2);
    ac.fillStyle='rgba(0,0,0,.35)';ac.beginPath();ac.ellipse(2,5,14,8,0,0,6.283);ac.fill();
    const g=ac.createLinearGradient(0,-8,0,8);g.addColorStop(0,'#d98a4a');g.addColorStop(1,'#7a3c14');ac.fillStyle=g;
    ac.beginPath();ac.moveTo(-14,-3);ac.quadraticCurveTo(0,14,14,-3);ac.quadraticCurveTo(0,-8,-14,-3);ac.fill();
    ac.fillStyle='#3b1c08';ac.beginPath();ac.ellipse(0,-3,10,3.2,0,0,6.283);ac.fill();ac.restore();flames.push([X,Y])})}

  function push(){stack.push({img:ac.getImageData(0,0,S,S),f:flames.length});if(stack.length>25)stack.shift()}
  on(q('[data-undo]'),'click',()=>{const s=stack.pop();if(!s)return;ac.putImageData(s.img,0,0);flames.length=s.f;drawFx()});
  on(q('[data-clear]'),'click',()=>{push();ac.clearRect(0,0,S,S);flames=[];drawFx()});

  const pos=e=>{const r=fx.getBoundingClientRect();return[(e.clientX-r.left)*S/r.width,(e.clientY-r.top)*S/r.height]};
  on(fx,'pointerdown',e=>{fx.setPointerCapture(e.pointerId);const p=pos(e);push();
    if(st.t==='pour'){down=true;last=p;pour(p[0],p[1])}
    else{const s=snap(p[0],p[1]);({petal,bead,diya})[st.t](s[0],s[1]);drawFx()}});
  on(fx,'pointermove',e=>{if(!down)return;const p=pos(e),d=Math.hypot(p[0]-last[0],p[1]-last[1]),n=Math.max(1,d/3|0);
    for(let i=1;i<=n;i++)pour(last[0]+(p[0]-last[0])*i/n,last[1]+(p[1]-last[1])*i/n);last=p});
  on(fx,'pointerup',()=>down=false);on(fx,'pointercancel',()=>down=false);

  function flameAt(c,X,Y,t,sc=1){const f=reduce?1:1+Math.sin(t*7+X*.13)*.08+Math.sin(t*13+Y*.2)*.05;
    c.globalCompositeOperation='lighter';const R=46*f*sc,g=c.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(255,190,80,.5)');g.addColorStop(1,'rgba(255,120,20,0)');c.fillStyle=g;c.beginPath();c.arc(X,Y,R,0,6.283);c.fill();
    c.globalCompositeOperation='source-over';c.fillStyle='#ffb62e';c.beginPath();c.ellipse(X,Y-6*sc,3.4*sc,7.5*f*sc,0,0,6.283);c.fill();c.fillStyle='#fff3c4';c.beginPath();c.ellipse(X,Y-4*sc,1.6*sc,4*f*sc,0,0,6.283);c.fill()}
  function drawFx(t=0){xc.clearRect(0,0,S,S);
    if(st.guides){xc.fillStyle='rgba(255,235,220,.3)';for(const p of pts){xc.beginPath();xc.arc(p[0],p[1],2.4,0,6.283);xc.fill()}
      xc.strokeStyle='rgba(255,235,220,.08)';for(let k=1;k<=RINGS;k++){xc.beginPath();xc.arc(C,C,R0*k,0,6.283);xc.stroke()}}
    for(const f of flames)flameAt(xc,f[0],f[1],t)}
  (function loop(t){if(flames.length&&!reduce)drawFx(t/1000);raf=requestAnimationFrame(loop)})(0);
  buildPts();

  // save as card
  const dlg=q('[data-dlg]'),out=q('[data-out]'),dl=q('[data-dl]');
  on(q('[data-save]'),'click',()=>{const W=1080,H=1350,o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d');
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#a3162b');g.addColorStop(1,'#6a0b18');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.strokeStyle='#fde9d6';c.lineWidth=3;c.strokeRect(24,24,W-48,H-48);c.strokeStyle='#f2a51688';c.lineWidth=2;c.strokeRect(38,38,W-76,H-76);
    c.textAlign='center';c.fillStyle='#f7cfae';c.font='400 22px "Space Mono",monospace';c.fillText('B A N D   B A A J A',W/2,104);
    c.fillStyle='#fde9d6';c.font='400 84px "Chetta Vissto","Playfair Display",Georgia,serif';c.fillText('Odyssey 2027',W/2,190);
    const x=70,y=225,s=940,m=110,w=S-2*m;c.save();c.beginPath();c.roundRect(x,y,s,s,24);c.clip();
    c.drawImage(floor,m,m,w,w,x,y,s,s);c.drawImage(art,m,m,w,w,x,y,s,s);const k=s/w;for(const f of flames)flameAt(c,x+(f[0]-m)*k,y+(f[1]-m)*k,0,k);c.restore();
    const nm=q('[data-name]').value.trim();c.fillStyle='#fde9d6';c.font='400 50px "Chetta Vissto","Playfair Display",Georgia,serif';c.fillText(nm?('Rangoli by '+nm):'Rangoli at the threshold',W/2,1236);
    c.fillStyle='#f2a516';c.font='400 21px "Space Mono",monospace';c.fillText('29–30 JAN 2027  ·  IIIT DELHI  ·  @iiitdodyssey',W/2,1286);
    const url=o.toDataURL('image/png');out.src=url;dl.href=url;dlg.showModal()});
  on(q('[data-close]'),'click',()=>dlg.close());
  return()=>{ctl.abort();cancelAnimationFrame(raf)};
}


export default function RangoliFloor() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ref.current ? initRangoli(ref.current) : undefined), []);
  return (
    <>
<section ref={ref} className="od-rg" aria-label="Rangoli maker">
<div className="od-rg__head"><p className="od-rg__eye">Play with us</p><h2 className="od-rg__title">Lay your rangoli</h2>
<p className="od-rg__sub">Pour colour, set petals and beads on the guide dots, light a diya. Everything mirrors around the centre. Save your card and tag @iiitdodyssey.</p></div>
<div className="od-rg__grid">
<div className="od-rg__stage"><canvas data-floor width={1000} height={1000} /><canvas data-art width={1000} height={1000} /><canvas data-fx width={1000} height={1000} /></div>
<div className="od-rg__panel">
<div><p className="od-rg__lab">Tool</p><div className="od-rg__row" data-tools><button data-t="pour" aria-pressed="true">Pour powder</button><button data-t="petal" aria-pressed="false">Petal</button><button data-t="bead" aria-pressed="false">Bead</button><button data-t="diya" aria-pressed="false">Diya</button></div></div>
<div><p className="od-rg__lab">Petal shape</p><div className="od-rg__row" data-shape><button data-s="leaf" aria-pressed="true">Leaf</button><button data-s="round" aria-pressed="false">Round</button></div></div>
<div><p className="od-rg__lab">Pigment</p><div className="od-rg__row" data-sw><button className="od-rg__sw" data-c="#f5a30a" style={{background:"#f5a30a"}} aria-label="Marigold" title="Marigold" aria-pressed="true"></button><button className="od-rg__sw" data-c="#e8590c" style={{background:"#e8590c"}} aria-label="Saffron" title="Saffron" aria-pressed="false"></button><button className="od-rg__sw" data-c="#c2186f" style={{background:"#c2186f"}} aria-label="Magenta" title="Magenta" aria-pressed="false"></button><button className="od-rg__sw" data-c="#4a35b8" style={{background:"#4a35b8"}} aria-label="Indigo" title="Indigo" aria-pressed="false"></button><button className="od-rg__sw" data-c="#2e9150" style={{background:"#2e9150"}} aria-label="Leaf" title="Leaf" aria-pressed="false"></button><button className="od-rg__sw" data-c="#f7f0de" style={{background:"#f7f0de"}} aria-label="Chalk" title="Chalk" aria-pressed="false"></button><button className="od-rg__sw" data-c="#ec6f98" style={{background:"#ec6f98"}} aria-label="Rose" title="Rose" aria-pressed="false"></button><button className="od-rg__sw" data-c="#1ba5a5" style={{background:"#1ba5a5"}} aria-label="Teal" title="Teal" aria-pressed="false"></button></div></div>
<div><p className="od-rg__lab">Mirror folds</p><div className="od-rg__row" data-fold><button data-n="6" aria-pressed="false">6</button><button data-n="8" aria-pressed="true">8</button><button data-n="12" aria-pressed="false">12</button><button data-n="16" aria-pressed="false">16</button></div></div>
<div><p className="od-rg__lab">Size</p><input type="range" data-size min={4} max={22} defaultValue={9} aria-label="Brush size" /></div>
<div className="od-rg__row"><button data-guides aria-pressed="true">Guide dots</button><button data-mirror aria-pressed="true">Mirror</button><button data-undo>Undo</button><button data-clear>Clear</button></div>
<div><p className="od-rg__lab">Your card</p><input type="text" data-name maxLength={28} placeholder="Your name" /><div style={{height:10}}></div><button className="od-rg__save" data-save>SAVE AS CARD</button></div>
<p className="od-rg__hint">Petals, beads and diyas snap to the guide dots. Powder is free-hand.</p>
</div></div>
<dialog data-dlg><img data-out alt="Your rangoli card" /><a className="od-rg__dl" data-dl download="odyssey-rangoli.png" href="#">DOWNLOAD</a><button data-close style={{width:"100%"}}>Close</button><p className="od-rg__hint" style={{marginTop:8}}>If download does not start, press and hold the card to save it.</p></dialog>
</section>
      <style jsx global>{`
.od-rg{--red:#7d0f1e;--red2:#a3162b;--cream:#fde9d6;--peach:#f7cfae;--gold:#f2a516;--ink:#5a0a15;box-sizing:border-box;position:relative;width:100%;padding:56px 16px 48px;color:var(--cream);
 background:radial-gradient(900px 300px at 50% 0,#b01d33 0,transparent 70%),linear-gradient(180deg,var(--red2),var(--red));font-family:'Space Mono',ui-monospace,monospace;overflow:hidden}
.od-rg *,.od-rg *::before,.od-rg *::after{box-sizing:border-box}
.od-rg::before{content:"";position:absolute;inset:0;opacity:.1;pointer-events:none;background:radial-gradient(circle,transparent 0 13px,var(--cream) 14px 15px,transparent 16px) 0 0/56px 56px}
.od-rg>*{position:relative;z-index:1}
.od-rg__head{text-align:center;margin:0 auto 28px;max-width:640px}
.od-rg__eye{font:400 12px/1 'Space Mono',monospace;letter-spacing:.3em;text-transform:uppercase;color:var(--peach);margin:0 0 10px}
.od-rg__title{font:400 clamp(34px,7vw,60px)/1.05 'Chetta Vissto','Playfair Display',Georgia,serif;margin:0 0 10px}
.od-rg__sub{font-size:13px;line-height:1.7;color:var(--peach);margin:0}
.od-rg__grid{display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:24px;max-width:1100px;margin:0 auto;align-items:start}
.od-rg__stage{position:relative;aspect-ratio:1;border-radius:22px;overflow:hidden;border:3px solid var(--gold);outline:2px solid #fde9d655;outline-offset:4px;box-shadow:0 24px 50px #2a05098a;touch-action:none;background:#1d0509}
.od-rg__stage canvas{position:absolute;inset:0;width:100%;height:100%}
.od-rg__stage [data-fx]{cursor:crosshair}
.od-rg__panel{background:var(--cream);color:var(--ink);border-radius:22px;padding:20px;display:flex;flex-direction:column;gap:16px}
.od-rg__lab{font:400 18px/1 'Samarkan','Chetta Vissto',serif;margin:0 0 8px;color:var(--red)}
.od-rg__row{display:flex;gap:8px;flex-wrap:wrap}
.od-rg button{font:400 12px 'Space Mono',monospace;color:var(--ink);background:transparent;border:1.5px solid #7d0f1e55;border-radius:12px;padding:10px 12px;min-height:44px;cursor:pointer;transition:.2s}
.od-rg button:hover{background:#7d0f1e14}
.od-rg button[aria-pressed=true]{background:var(--red);color:var(--cream);border-color:var(--red)}
.od-rg [data-tools] button{flex:1 1 42%}
.od-rg .od-rg__sw{width:42px;height:42px;border-radius:50%;padding:0;border:2px solid #0003}
.od-rg .od-rg__sw[aria-pressed=true]{outline:3px solid var(--red);outline-offset:2px;background-clip:padding-box}
.od-rg input[type=range]{width:100%;accent-color:var(--red)}
.od-rg input[type=text]{width:100%;padding:12px;border-radius:12px;border:1.5px solid #7d0f1e55;background:#fff8f0;font:400 13px 'Space Mono',monospace;color:var(--ink)}
.od-rg .od-rg__save,.od-rg .od-rg__dl{background:var(--gold);color:#3a1204;border-color:var(--gold);font-weight:700;letter-spacing:.08em;width:100%;text-align:center}
.od-rg .od-rg__save:hover{background:#ffbb38}
.od-rg__hint{font-size:11px;line-height:1.6;margin:0;color:#7d0f1ecc}
.od-rg dialog{border:0;border-radius:18px;background:var(--cream);color:var(--ink);padding:16px;max-width:min(94vw,500px)}
.od-rg dialog::backdrop{background:#000a}
.od-rg dialog img{width:100%;border-radius:10px;display:block;margin-bottom:12px}
.od-rg dialog a{display:block;text-decoration:none;padding:12px;border-radius:12px;margin-bottom:8px;font:700 12px 'Space Mono',monospace}
@media(max-width:860px){.od-rg__grid{grid-template-columns:1fr}}

      `}</style>
    </>
  );
}
