import {
  Camera, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace,
  Mesh, NoColorSpace, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, TextureLoader, Vector2, WebGLRenderer, type Texture,
} from "three";

export type HeroScene = { setProgress(value: number): void; dispose(): void };

const FOV = 30;
const TAN = Math.tan((FOV / 2) * (Math.PI / 180));

// How far each layer stands from the camera at the start.
const DEPTH = { sky: 90, haze: 46, roofs: 26, elephants: 13 };

const plainVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const skyFragment = /* glsl */ `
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
`;

const roofsFragment = /* glsl */ `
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
`;

const figureFragment = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uMap; uniform float uNight;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    gl_FragColor = vec4(c.rgb * mix(vec3(1.0), vec3(0.78, 0.70, 0.92), uNight), c.a);
  }
`;

const lanternVertex = /* glsl */ `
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
`;

const lanternFragment = /* glsl */ `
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
`;

const petalVertex = /* glsl */ `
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
`;

const petalFragment = /* glsl */ `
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
`;

function scatter(count: number, near: number, far: number, seed: number) {
  // A small fixed generator, so the sky looks the same on every visit.
  let state = seed;
  const random = () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
  const place = new Float32Array(count * 3), seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    place.set([random() * 2 - 1, random(), near + (far - near) * random()], i * 3);
    seeds.set([random(), random(), random(), random()], i * 4);
  }
  return { place, seeds };
}

function swarm(count: number, near: number, far: number, seed: number, segments: number) {
  const plane = new PlaneGeometry(2, 2, segments, segments);
  const geometry = new InstancedBufferGeometry();
  geometry.index = plane.index;
  geometry.setAttribute("position", plane.attributes.position);
  geometry.setAttribute("uv", plane.attributes.uv);
  const { place, seeds } = scatter(count, near, far, seed);
  geometry.setAttribute("aPlace", new InstancedBufferAttribute(place, 3));
  geometry.setAttribute("aSeed", new InstancedBufferAttribute(seeds, 4));
  geometry.instanceCount = count;
  return geometry;
}

export async function createHeroScene(canvas: HTMLCanvasElement): Promise<HeroScene> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  const loader = new TextureLoader();
  const load = async (url: string) => {
    const texture = await loader.loadAsync(url);
    texture.colorSpace = NoColorSpace;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = 4;
    return texture;
  };
  let textures: Texture[];
  try {
    textures = await Promise.all(["/img/sky.webp", "/img/roofs.webp", "/img/elephant.webp"].map(load));
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  const [skyMap, roofsMap, elephantMap] = textures;

  const time = { value: 0 }, night = { value: 0 }, spread = { value: new Vector2() };
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 200);
  const flat = { depthTest: false, depthWrite: false };
  const layered = { ...flat, transparent: true };

  const add = (material: ShaderMaterial, order: number, geometry: PlaneGeometry | InstancedBufferGeometry = new PlaneGeometry(1, 1)) => {
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  const picture = (fragmentShader: string, map: Texture, extra: Record<string, { value: number }> = {}) =>
    new ShaderMaterial({ vertexShader: plainVertex, fragmentShader, uniforms: { uMap: { value: map }, uTime: time, uNight: night, ...extra }, ...layered });
  const premultiplied = { ...layered, premultipliedAlpha: true, blending: 5 as const, blendSrc: 201 as const, blendDst: 205 as const };

  const sky = add(new ShaderMaterial({ vertexShader: plainVertex, fragmentShader: skyFragment, uniforms: { uMap: { value: skyMap }, uTime: time, uNight: night }, ...flat }), 0);
  const haze = add(picture(roofsFragment, roofsMap, { uHaze: { value: 0.62 } }), 1);
  const lanternUniforms = { uTime: time, uNight: night, uSpread: spread };
  add(new ShaderMaterial({ vertexShader: lanternVertex, fragmentShader: lanternFragment, uniforms: lanternUniforms, ...premultiplied }), 2, swarm(64, 30, 70, 11, 1));
  const roofs = add(picture(roofsFragment, roofsMap, { uHaze: { value: 0 } }), 3);
  add(new ShaderMaterial({ vertexShader: lanternVertex, fragmentShader: lanternFragment, uniforms: lanternUniforms, ...premultiplied }), 4, swarm(9, 19, 25, 29, 1));
  const leftElephant = add(picture(figureFragment, elephantMap), 5);
  const rightElephant = add(picture(figureFragment, elephantMap), 5);
  (leftElephant.material as ShaderMaterial).side = DoubleSide;
  add(new ShaderMaterial({ vertexShader: petalVertex, fragmentShader: petalFragment, uniforms: { uTime: time, uNight: night, uSpread: spread }, side: DoubleSide, ...premultiplied }), 6, swarm(80, 16, 40, 7, 4));

  let target = 0, progress = 0;
  const pointer = new Vector2(), eased = new Vector2();

  const layout = () => {
    const box = canvas.getBoundingClientRect();
    const width = Math.max(1, box.width), height = Math.max(1, box.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    spread.value.set(TAN * camera.aspect, TAN);

    const fit = (depth: number) => ({ high: 2 * depth * TAN, wide: 2 * depth * TAN * camera.aspect });
    const back = fit(DEPTH.sky);
    const skyWidth = Math.max(back.wide, back.high * (16 / 9)) * 1.12;
    sky.scale.set(skyWidth, skyWidth * (9 / 16), 1);
    sky.position.set(0, back.high * 0.02, -DEPTH.sky);

    const roofAspect = 3584 / 958;
    const place = (mesh: Mesh, depth: number, share: number, minHeight: number, foot: number) => {
      const view = fit(depth);
      const w = Math.max(view.wide * share, view.high * minHeight * roofAspect);
      mesh.scale.set(w, w / roofAspect, 1);
      mesh.position.set(0, -view.high / 2 + w / roofAspect / 2 - view.high * foot, -depth);
    };
    place(roofs, DEPTH.roofs, 1.06, 0.4, 0.015);
    place(haze, DEPTH.haze, 1.12, 0.34, -0.07);
    haze.position.x = fit(DEPTH.haze).wide * 0.04;

    const near = fit(DEPTH.elephants);
    const w = Math.min(near.wide * 0.205, near.high * 0.42), h = w * (887 / 1250);
    for (const [mesh, side] of [[leftElephant, -1], [rightElephant, 1]] as const) {
      mesh.scale.set(side * w, h, 1);
      mesh.position.set(side * (near.wide / 2 - w * 0.44), -near.high / 2 + h * 0.52 + near.high * 0.045, -DEPTH.elephants);
    }
  };

  const render = () => {
    const t = progress * progress * (3 - 2 * progress);
    night.value = Math.min(1, Math.max(0, (progress - 0.06) / 0.62));
    camera.position.set(eased.x * 0.42, eased.y * 0.2 + t * 2.1, -t * 6.5);
    renderer.render(scene, camera as Camera);
  };

  let frame = 0, last = 0, visible = true;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const step = Math.min(0.05, (now - last) / 1000);
    last = now;
    time.value += step;
    const ease = 1 - Math.exp(-step * 18);
    progress += (target - progress) * ease;
    eased.lerp(pointer, 1 - Math.exp(-step * 3));
    render();
  };
  const run = () => {
    const should = visible && !document.hidden;
    if (should && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    if (!should && frame) { cancelAnimationFrame(frame); frame = 0; }
  };

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === "mouse") pointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
  };
  const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); });
  const resizer = new ResizeObserver(() => { layout(); render(); });
  layout();
  render();
  watcher.observe(canvas);
  resizer.observe(canvas);
  addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", run);
  run();

  return {
    setProgress(value) { target = value; },
    dispose() {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      resizer.disconnect();
      removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", run);
      scene.traverse((item) => {
        if (item instanceof Mesh) { item.geometry.dispose(); (item.material as ShaderMaterial).dispose(); }
      });
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
    },
  };
}
