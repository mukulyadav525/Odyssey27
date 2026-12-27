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
  uniform sampler2D uMap; uniform float uTime, uGold;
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
    vec3 gold = mix(vec3(0.95, 0.60, 0.27), vec3(1.0, 0.90, 0.68), smoothstep(0.12, 0.72, light));
    gold += vec3(0.16, 0.17, 0.14) * exp(-length(away * vec2(1.1, 1.7) - vec2(0.0, 0.45)) * 2.6);
    gl_FragColor = vec4(mix(day, min(gold, 1.0), uGold), 1.0);
  }
`;

const roofsFragment = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uMap; uniform float uGold, uHaze;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    if (c.a < 0.004) discard;
    // Late sun on the walls: warmer and brighter, with the shadows lifted.
    vec3 lit = min(pow(c.rgb, vec3(0.86, 0.90, 1.0)) * vec3(1.10, 0.98, 0.86) + vec3(0.05, 0.02, 0.0), 1.0);
    vec3 colour = mix(c.rgb, lit, uGold);
    colour = mix(colour, mix(vec3(0.86, 0.42, 0.40), vec3(0.98, 0.72, 0.44), uGold), uHaze);
    gl_FragColor = vec4(colour, c.a);
  }
`;

const figureFragment = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uMap; uniform float uGold;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    gl_FragColor = vec4(c.rgb * mix(vec3(1.0), vec3(1.08, 1.0, 0.92), uGold), c.a);
  }
`;

const foilVertex = /* glsl */ `
  attribute vec3 aPlace; attribute vec4 aSeed;
  uniform float uTime, uGold; uniform vec2 uSpread;
  varying vec2 vUv; varying float vLight; varying float vTone; varying float vKind;
  void main() {
    vUv = uv; vTone = aSeed.x; vKind = aSeed.z;
    float t = uTime * (0.55 + aSeed.y * 0.5) + aSeed.z * 60.0;
    // Each piece is flat and tumbles around its own axis.
    vec3 p = position;
    vec3 axis = normalize(vec3(aSeed.x - 0.5, aSeed.w - 0.3, aSeed.y - 0.5) + 0.001);
    float c = cos(t), s = sin(t);
    p = p * c + cross(axis, p) * s + axis * dot(axis, p) * (1.0 - c);
    vec3 n = vec3(0.0, 0.0, 1.0); n = n * c + cross(axis, n) * s + axis * axis.z * (1.0 - c);
    vLight = 0.80 + 0.20 * abs(n.z) + 0.35 * pow(abs(n.y), 6.0);
    // A few pieces at sunset, and a proper shower once the light turns golden.
    float shown = smoothstep(aSeed.w * 0.8 - 0.25, aSeed.w * 0.8, uGold);
    float depth = aPlace.z;
    float fall = fract(aPlace.y - uTime * (0.022 + aSeed.y * 0.018));
    float across = fract(aPlace.x + uTime * 0.008 * (0.6 + aSeed.w));
    float side = across * 2.4 - 1.2;
    // The shower keeps to the sides, so the invitation in the middle stays readable.
    shown *= mix(1.0, smoothstep(0.42, 0.72, abs(side)), uGold);
    vec3 at = vec3(side * depth * uSpread.x + sin(t * 0.7) * 0.35, (fall * 2.5 - 1.25) * depth * uSpread.y, -depth);
    gl_Position = projectionMatrix * viewMatrix * vec4(at + p * (0.15 + aSeed.w * 0.09) * shown, 1.0);
  }
`;

const foilFragment = /* glsl */ `
  varying vec2 vUv; varying float vLight; varying float vTone; varying float vKind;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    // The three shapes drawn in Figma: a foil diamond, a foil strip and a round mirror with a brass rim.
    float diamond = abs(p.x) / 0.62 + abs(p.y) - 0.96;
    float strip = max(abs(p.x) - 0.26, abs(p.y) - 0.92);
    float round = length(p) - 0.62;
    float away = vKind < 0.45 ? diamond : vKind < 0.75 ? strip : round;
    float edge = fwidth(away);
    float alpha = 1.0 - smoothstep(-edge, edge, away);
    if (alpha < 0.01) discard;
    vec3 foil = mix(vec3(0.94, 0.66, 0.23), vec3(1.0, 0.82, 0.48), step(0.36, vTone));
    foil = mix(foil, vec3(0.65, 0.07, 0.23), step(0.58, vTone));
    foil = mix(foil, vec3(1.0, 0.95, 0.86), step(0.88, vTone)) * vLight;
    vec3 glass = mix(vec3(0.86, 0.92, 0.94), vec3(1.0), smoothstep(0.02, -0.02, abs(p.x + p.y * 0.9) - 0.14));
    vec3 mirror = mix(vec3(0.66, 0.34, 0.05), glass, smoothstep(0.03, -0.03, length(p) - 0.44));
    gl_FragColor = vec4((vKind < 0.75 ? foil : mirror) * alpha, alpha);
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

  const time = { value: 0 }, gold = { value: 0 }, spread = { value: new Vector2() };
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
    new ShaderMaterial({ vertexShader: plainVertex, fragmentShader, uniforms: { uMap: { value: map }, uTime: time, uGold: gold, ...extra }, ...layered });
  const premultiplied = { ...layered, premultipliedAlpha: true, blending: 5 as const, blendSrc: 201 as const, blendDst: 205 as const };

  const sky = add(new ShaderMaterial({ vertexShader: plainVertex, fragmentShader: skyFragment, uniforms: { uMap: { value: skyMap }, uTime: time, uGold: gold }, ...flat }), 0);
  const haze = add(picture(roofsFragment, roofsMap, { uHaze: { value: 0.62 } }), 1);
  const roofs = add(picture(roofsFragment, roofsMap, { uHaze: { value: 0 } }), 3);
  const leftElephant = add(picture(figureFragment, elephantMap), 5);
  const rightElephant = add(picture(figureFragment, elephantMap), 5);
  (leftElephant.material as ShaderMaterial).side = DoubleSide;
  add(new ShaderMaterial({ vertexShader: foilVertex, fragmentShader: foilFragment, uniforms: { uTime: time, uGold: gold, uSpread: spread }, side: DoubleSide, ...premultiplied }), 6, swarm(190, 16, 40, 7, 1));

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
    place(haze, DEPTH.haze, 0.86, 0.3, -0.13);
    haze.position.x = fit(DEPTH.haze).wide * 0.05;

    const near = fit(DEPTH.elephants);
    const w = Math.min(near.wide * 0.205, near.high * 0.42), h = w * (887 / 1250);
    for (const [mesh, side] of [[leftElephant, -1], [rightElephant, 1]] as const) {
      mesh.scale.set(side * w, h, 1);
      mesh.position.set(side * (near.wide / 2 - w * 0.44), -near.high / 2 + h * 0.52 + near.high * 0.045, -DEPTH.elephants);
    }
  };

  const render = () => {
    const t = progress * progress * (3 - 2 * progress);
    gold.value = Math.min(1, Math.max(0, (progress - 0.06) / 0.5));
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
