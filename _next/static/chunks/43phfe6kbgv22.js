(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,72151,a=>{"use strict";var b=a.i(90072),c=a.i(8560);let d=Math.tan(Math.PI/180*15),e=`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`,f=`
  varying vec2 vUv;
  uniform sampler2D uMap; uniform float uTime, uNight;
  // The sky stops at a warm dusk. Only the lanterns see the whole night.
  const float DUSK = 0.5;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    // Clouds stream slowly outward from the sun. Two copies cross-fade so the loop never shows.
    vec2 sun = vec2(0.5, 0.2);
    vec2 away = vUv - sun;
    float a = fract(uTime / 26.0), b = fract(uTime / 26.0 + 0.5);
    vec3 first = texture2D(uMap, sun + away * (1.0 - a * 0.13)).rgb;
    vec3 second = texture2D(uMap, sun + away * (1.0 - b * 0.13)).rgb;
    vec3 day = mix(first, second, abs(a * 2.0 - 1.0));
    day = mix(day, day * day * 1.12, 0.35);
    float light = dot(day, vec3(0.35, 0.5, 0.15));
    vec3 night = mix(vec3(0.05, 0.03, 0.17), vec3(0.40, 0.25, 0.60), smoothstep(0.18, 0.9, light));
    night += vec3(0.42, 0.16, 0.14) * exp(-length(away * vec2(1.3, 2.6)) * 4.2);
    vec2 cell = vUv * vec2(240.0, 135.0);
    float h = hash(floor(cell));
    float star = step(0.988, h) * smoothstep(0.32, 0.0, length(fract(cell) - 0.5)) * smoothstep(0.42, 0.75, vUv.y);
    night += star * (0.45 + 0.35 * sin(uTime * 1.3 + h * 900.0)) * (1.0 - smoothstep(0.3, 0.62, light));
    gl_FragColor = vec4(mix(day, night, uNight * DUSK), 1.0);
  }
`,g=`
  varying vec2 vUv;
  uniform sampler2D uMap; uniform float uTime, uNight, uHaze;
  // The sky stops at a warm dusk. Only the lanterns see the whole night.
  const float DUSK = 0.5;
  float warm(vec3 c) { return smoothstep(0.10, 0.34, c.r - c.b) * smoothstep(0.45, 0.75, c.r); }
  void main() {
    vec4 c = texture2D(uMap, vUv);
    if (c.a < 0.004) discard;
    vec3 night = c.rgb * vec3(0.50, 0.42, 0.72);
    float lit = warm(c.rgb);
    float flicker = 0.92 + 0.08 * sin(uTime * 2.1 + floor(vUv.x * 60.0) * 7.0);
    night = mix(night, min(c.rgb * 1.3, 1.0) * flicker, lit);
    vec4 soft = texture2D(uMap, vUv, 4.0), wide = texture2D(uMap, vUv, 5.4);
    night += vec3(1.0, 0.52, 0.16) * (warm(soft.rgb) * 0.34 + warm(wide.rgb) * 0.30) * flicker;
    vec3 colour = mix(c.rgb, night, uNight * DUSK);
    colour = mix(colour, mix(vec3(0.86, 0.42, 0.40), vec3(0.24, 0.14, 0.42), uNight * DUSK), uHaze);
    gl_FragColor = vec4(colour, c.a);
  }
`,h=`
  varying vec2 vUv;
  uniform sampler2D uMap; uniform float uNight;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    gl_FragColor = vec4(c.rgb * mix(vec3(1.0), vec3(0.78, 0.70, 0.92), uNight), c.a);
  }
`,i=`
  attribute vec3 aPlace; attribute vec4 aSeed;
  uniform float uTime, uNight; uniform vec2 uSpread;
  varying vec2 vUv; varying float vShow; varying float vSeed;
  void main() {
    vUv = uv; vSeed = aSeed.x;
    float depth = aPlace.z;
    float high = depth * uSpread.y, wide = depth * uSpread.x;
    float climb = fract(aPlace.y + uTime * (0.012 + aSeed.y * 0.010) + uNight * 0.22);
    // Most lanterns keep to the sides, so the words in the middle stay readable.
    float side = sign(aPlace.x) * (0.34 + 0.72 * abs(aPlace.x));
    vec3 at = vec3(side * wide + sin(uTime * 0.25 + aSeed.z * 20.0) * 0.5, mix(-0.75, 1.25, climb) * high, -depth);
    vShow = smoothstep(aSeed.w * 0.7, aSeed.w * 0.7 + 0.3, uNight) * smoothstep(0.0, 0.08, climb) * smoothstep(1.0, 0.85, climb);
    float lean = sin(uTime * 0.6 + aSeed.x * 30.0) * 0.06;
    vec2 corner = mat2(cos(lean), sin(lean), -sin(lean), cos(lean)) * position.xy * (2.1 + aSeed.y * 0.9);
    gl_Position = projectionMatrix * viewMatrix * vec4(at + vec3(corner, 0.0), 1.0);
  }
`,j=`
  varying vec2 vUv; varying float vShow; varying float vSeed;
  uniform float uTime;
  void main() {
    vec2 p = (vUv - 0.5) * 5.0;
    float flicker = 0.93 + 0.07 * sin(uTime * 5.0 + vSeed * 80.0);
    // The paper body: wider at the top, narrow at the flame.
    float y = p.y + 0.05;
    float width = 0.40 + 0.10 * smoothstep(-0.6, 0.3, y) - 0.16 * smoothstep(0.35, 0.68, y);
    float edge = fwidth(p.x) * 1.4;
    float body = smoothstep(edge, -edge, abs(p.x) - width) * smoothstep(edge, -edge, abs(y) - 0.62);
    float rise = clamp((y + 0.62) / 1.24, 0.0, 1.0);
    vec3 paper = mix(vec3(1.0, 0.86, 0.50), vec3(0.93, 0.36, 0.14), smoothstep(0.0, 0.95, rise));
    paper *= 1.0 - 0.22 * smoothstep(0.55, 1.0, abs(p.x) / width);
    paper *= 1.0 - 0.12 * smoothstep(0.03, 0.0, abs(abs(p.x) - width * 0.42));
    float halo = exp(-length(p * vec2(1.0, 0.85)) * 1.75) * 0.62 * smoothstep(2.5, 1.2, length(p));
    float alpha = max(body, halo) * vShow;
    vec3 colour = mix(vec3(1.0, 0.55, 0.20), paper, body) * flicker;
    gl_FragColor = vec4(colour * alpha, alpha * mix(0.35, 1.0, body));
  }
`,k=`
  attribute vec3 aPlace; attribute vec4 aSeed;
  uniform float uTime; uniform vec2 uSpread;
  varying vec2 vUv; varying float vLight; varying float vTone;
  void main() {
    vUv = uv; vTone = aSeed.x;
    float t = uTime * (0.55 + aSeed.y * 0.5) + aSeed.z * 60.0;
    // Cup the petal, then tumble it around its own axis.
    vec3 p = position; p.z = (p.x * p.x * 0.9 + p.y * p.y * 0.35);
    vec3 axis = normalize(vec3(aSeed.x - 0.5, aSeed.w - 0.3, aSeed.y - 0.5) + 0.001);
    float c = cos(t), s = sin(t);
    p = p * c + cross(axis, p) * s + axis * dot(axis, p) * (1.0 - c);
    vec3 n = vec3(0.0, 0.0, 1.0); n = n * c + cross(axis, n) * s + axis * axis.z * (1.0 - c);
    vLight = 0.72 + 0.28 * abs(n.z) + 0.10 * n.y;
    float depth = aPlace.z;
    float fall = fract(aPlace.y - uTime * (0.022 + aSeed.y * 0.018));
    float across = fract(aPlace.x + uTime * 0.008 * (0.6 + aSeed.w));
    vec3 at = vec3((across * 2.4 - 1.2) * depth * uSpread.x + sin(t * 0.7) * 0.35, (fall * 2.5 - 1.25) * depth * uSpread.y, -depth);
    gl_Position = projectionMatrix * viewMatrix * vec4(at + p * (0.17 + aSeed.w * 0.11), 1.0);
  }
`,l=`
  varying vec2 vUv; varying float vLight; varying float vTone;
  uniform float uNight;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float width = 0.62 * sqrt(max(0.0, 1.0 - p.y * p.y)) * (0.82 + 0.28 * p.y);
    float edge = fwidth(p.x) * 1.5;
    float alpha = smoothstep(edge, -edge, abs(p.x) - width);
    if (alpha < 0.01) discard;
    vec3 marigold = mix(vec3(0.98, 0.70, 0.18), vec3(0.95, 0.47, 0.13), step(0.4, vTone));
    vec3 colour = mix(marigold, vec3(0.80, 0.10, 0.27), step(0.68, vTone));
    colour *= vLight * (0.86 + 0.18 * p.y);
    gl_FragColor = vec4(colour * mix(1.0, 0.82, uNight) * alpha, alpha);
  }
`;function m(a,c,d,e,f){let g=new b.CQ(2,2,f,f),h=new b.Kx;h.index=g.index,h.setAttribute("position",g.attributes.position),h.setAttribute("uv",g.attributes.uv);let{place:i,seeds:j}=function(a,b,c,d){let e=d,f=()=>((e=16807*e%0x7fffffff)-1)/0x7ffffffe,g=new Float32Array(3*a),h=new Float32Array(4*a);for(let d=0;d<a;d++)g.set([2*f()-1,f(),b+(c-b)*f()],3*d),h.set([f(),f(),f(),f()],4*d);return{place:g,seeds:h}}(a,c,d,e);return h.setAttribute("aPlace",new b.VZ(i,3)),h.setAttribute("aSeed",new b.VZ(j,4)),h.instanceCount=a,h}a.s(["createHeroScene",0,async function(a){let n,o=new c.f({canvas:a,antialias:!0,alpha:!1,powerPreference:"high-performance"});o.outputColorSpace=b.Rg;let p=new b.H5;try{n=await Promise.all(["/img/sky.webp","/img/roofs.webp","/img/elephant.webp"].map(async a=>{let c=await p.loadAsync(a);return c.colorSpace=b.Ik,c.minFilter=b.Q4,c.magFilter=b.VV,c.anisotropy=4,c}))}catch(a){throw o.dispose(),a}let[q,r,s]=n,t={value:0},u={value:0},v={value:new b.wq},w=new b.P6,x=new b.zm(30,1,.5,200),y={depthTest:!1,depthWrite:!1},z={...y,transparent:!0},A=(a,c,d=new b.CQ(1,1))=>{let e=new b.kE(d,a);return e.renderOrder=c,e.frustumCulled=!1,w.add(e),e},B=(a,c,d={})=>new b.Zg({vertexShader:e,fragmentShader:a,uniforms:{uMap:{value:c},uTime:t,uNight:u,...d},...z}),C={...z,premultipliedAlpha:!0,blending:5,blendSrc:201,blendDst:205},D=A(new b.Zg({vertexShader:e,fragmentShader:f,uniforms:{uMap:{value:q},uTime:t,uNight:u},...y}),0),E=A(B(g,r,{uHaze:{value:.62}}),1),F={uTime:t,uNight:u,uSpread:v};A(new b.Zg({vertexShader:i,fragmentShader:j,uniforms:F,...C}),2,m(64,30,70,11,1));let G=A(B(g,r,{uHaze:{value:0}}),3);A(new b.Zg({vertexShader:i,fragmentShader:j,uniforms:F,...C}),4,m(9,19,25,29,1));let H=A(B(h,s),5),I=A(B(h,s),5);H.material.side=b.Vs,A(new b.Zg({vertexShader:k,fragmentShader:l,uniforms:{uTime:t,uNight:u,uSpread:v},side:b.Vs,...C}),6,m(80,16,40,7,4));let J=0,K=0,L=new b.wq,M=new b.wq,N=()=>{let b=a.getBoundingClientRect(),c=Math.max(1,b.width),e=Math.max(1,b.height);o.setPixelRatio(Math.min(devicePixelRatio,1.75)),o.setSize(c,e,!1),x.aspect=c/e,x.updateProjectionMatrix(),v.value.set(d*x.aspect,d);let f=a=>({high:2*a*d,wide:2*a*d*x.aspect}),g=f(90),h=1.12*Math.max(g.wide,g.high*(16/9));D.scale.set(h,9/16*h,1),D.position.set(0,.02*g.high,-90);let i=3584/958,j=(a,b,c,d,e)=>{let g=f(b),h=Math.max(g.wide*c,g.high*d*i);a.scale.set(h,h/i,1),a.position.set(0,-g.high/2+h/i/2-g.high*e,-b)};j(G,26,1.06,.4,.015),j(E,46,1.12,.34,-.07),E.position.x=.04*f(46).wide;let k=f(13),l=Math.min(.205*k.wide,.42*k.high),m=.7096*l;for(let[a,b]of[[H,-1],[I,1]])a.scale.set(b*l,m,1),a.position.set(b*(k.wide/2-.44*l),-k.high/2+.52*m+.045*k.high,-13)},O=()=>{let a=K*K*(3-2*K);u.value=Math.min(1,Math.max(0,(K-.06)/.62)),x.position.set(.42*M.x,.2*M.y+2.1*a,-(6.5*a)),o.render(w,x)},P=0,Q=0,R=!0,S=a=>{P=requestAnimationFrame(S);let b=Math.min(.05,(a-Q)/1e3);Q=a,t.value+=b;let c=1-Math.exp(-(18*b));K+=(J-K)*c,M.lerp(L,1-Math.exp(-(3*b))),O()},T=()=>{let a=R&&!document.hidden;a&&!P&&(Q=performance.now(),P=requestAnimationFrame(S)),!a&&P&&(cancelAnimationFrame(P),P=0)},U=a=>{"mouse"===a.pointerType&&L.set(a.clientX/innerWidth*2-1,1-a.clientY/innerHeight*2)},V=new IntersectionObserver(([a])=>{R=a.isIntersecting,T()}),W=new ResizeObserver(()=>{N(),O()});return N(),O(),V.observe(a),W.observe(a),addEventListener("pointermove",U,{passive:!0}),document.addEventListener("visibilitychange",T),T(),{setProgress(a){J=a},dispose(){cancelAnimationFrame(P),V.disconnect(),W.disconnect(),removeEventListener("pointermove",U),document.removeEventListener("visibilitychange",T),w.traverse(a=>{a instanceof b.kE&&(a.geometry.dispose(),a.material.dispose())}),n.forEach(a=>a.dispose()),o.dispose()}}}])}]);