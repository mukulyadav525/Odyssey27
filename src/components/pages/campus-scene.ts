import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight, InstancedMesh,
  Matrix4, Mesh, MeshLambertMaterial, MeshBasicMaterial, NearestFilter, PCFShadowMap, PerspectiveCamera, RepeatWrapping,
  Scene, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector3, WebGLRenderer, type BufferGeometry, type Material,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { buildings, stops } from "@/content/getting-here";

export type CampusScene = { select(id: string): void; walk(id: string): void; zoom(by: number): void; turn(): void; reset(): void; dispose(): void };

const ROAD_Z = 4.5;
const HOME = new Vector3(41, 37, 41);

function windowTexture(wall: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = wall;
  pen.fillRect(0, 0, 128, 128);
  // Four windows by four floors. A few are dark, so the block looks lived in.
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    pen.fillStyle = (x * 7 + y * 5) % 9 === 0 ? "#3b2768" : "#ffc466";
    pen.fillRect(x * 32 + 9, y * 32 + 8, 14, 17);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = NearestFilter;
  texture.anisotropy = 8;
  return texture;
}

export function createCampusScene(canvas: HTMLCanvasElement, tags: HTMLElement, still: boolean): CampusScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 1, 200);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.09, enablePan: false, enableZoom: false, minPolarAngle: 0.5, maxPolarAngle: 1.25, minDistance: 24, maxDistance: 80 });
  canvas.style.touchAction = "pan-y";

  scene.add(new HemisphereLight(0xffe6d2, 0x4a2a80, 1.9));
  const sun = new DirectionalLight(0xffc890, 2.6);
  sun.position.set(-12, 22, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 60 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const garbage: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(item: T) => { garbage.push(item); return item; };
  const paint = (colour: string) => keep(new MeshLambertMaterial({ color: colour }));
  const shade = { gold: paint("#f0a93b"), rani: paint("#a6133a"), maroon: paint("#6d1509"), cream: paint("#fbe8cf"), night: paint("#2a1650"), green: paint("#3f7a62"), leaf: paint("#2f6b58"), trunk: paint("#6b3f34") };
  const add = (geometry: BufferGeometry, material: Material | Material[], x: number, y: number, z: number, parent: Group | Scene = scene) => {
    const mesh = new Mesh(keep(geometry), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);

  // Ground, lawns and the road
  add(box(31, 1.4, 31), [paint("#4a2d7e"), paint("#4a2d7e"), paint("#7a57b8"), shade.night, paint("#3b2268"), paint("#3b2268")], 0, -0.7, 0);
  add(box(9, 0.08, 8), shade.green, -10, 0.04, 10.4);
  add(box(8, 0.08, 6), shade.green, 9.2, 0.04, -10.6);
  add(box(31, 0.1, 2.6), shade.cream, 0, 0.05, ROAD_Z);
  add(box(1.1, 0.1, 17), shade.cream, -6.35, 0.05, -5.2);
  add(box(1.1, 0.1, 17), shade.cream, 9.55, 0.05, -5.2);
  add(box(1.6, 0.1, 3), shade.cream, 11.7, 0.05, 7.2);
  add(box(1.4, 0.1, 6), shade.cream, 1.2, 0.05, 8);

  // Buildings
  const walls = [windowTexture("#7d62c4"), windowTexture("#c76a86"), windowTexture("#8f79d6")].map(keep);
  const roofs = [paint("#a996ee"), paint("#e79aa6"), paint("#b9a8f4")];
  buildings.forEach(([, x, z, w, d, h], i) => {
    const kind = [0, 0, 1, 2, 1, 1, 2, 0, 2][i % 9];
    const geometry = box(w, h, d);
    const uv = geometry.attributes.uv, normal = geometry.attributes.normal;
    for (let v = 0; v < uv.count; v++) {
      const across = Math.abs(normal.getX(v)) > 0.5 ? d : w;
      uv.setXY(v, uv.getX(v) * Math.max(1, Math.round(across / 2.2)), uv.getY(v) * Math.max(0.5, Math.round(h / 1.1) / 2));
    }
    const side = keep(new MeshLambertMaterial({ map: walls[kind], emissiveMap: walls[kind], emissive: new Color("#5a4048") }));
    add(geometry, [side, side, roofs[kind], shade.night, side, side], x, h / 2, z);
    add(box(w + 0.2, 0.16, d + 0.2), roofs[kind], x, h + 0.05, z);
    add(box(w * 0.24, 0.45, d * 0.26), roofs[kind], x - w * 0.2, h + 0.3, z - d * 0.15);
  });

  // The Mandap: stage, pillars, canopy and a crowd
  const mandap = new Group();
  mandap.position.set(-12.4, 0, 9.6);
  mandap.rotation.y = Math.PI / 2;
  scene.add(mandap);
  add(box(5.4, 0.7, 2.6), shade.maroon, 0, 0.35, 0, mandap);
  add(box(5, 2.7, 0.2), shade.rani, 0, 2, -1.1, mandap);
  for (const x of [-2.4, 2.4]) for (const z of [-1, 1]) add(new CylinderGeometry(0.12, 0.12, 2.8, 10), shade.gold, x, 2.1, z, mandap);
  add(box(5.6, 0.22, 2.8), shade.gold, 0, 3.55, 0, mandap);
  add(new ConeGeometry(2.1, 1.3, 4).rotateY(Math.PI / 4).scale(1.55, 1, 0.8), shade.rani, 0, 4.3, 0, mandap);

  // The OAT, stepped like a bowl
  const oat = new Group();
  oat.position.set(-2.6, 0, 10.8);
  scene.add(oat);
  [3, 2.45, 1.9].forEach((r, i) => {
    const step = add(new TorusGeometry(r, 0.28, 4, 40, Math.PI * 1.35).rotateX(-Math.PI / 2).rotateY(-Math.PI * 0.42), i % 2 ? shade.gold : shade.cream, 0, 0.75 - i * 0.24, 0, oat);
    step.scale.y = 1.4;
  });
  add(new CylinderGeometry(1.35, 1.35, 0.3, 40), shade.rani, 0, 0.15, 0, oat);

  // Halwai Gali: a double row of stalls
  const tops = [shade.rani, shade.gold, shade.cream, shade.maroon];
  for (let i = 0; i < 8; i++) {
    const x = 2.7 + (i % 4) * 1.45, z = 7.7 + Math.floor(i / 4) * 2.3;
    add(box(1.05, 0.7, 0.9), shade.cream, x, 0.35, z);
    add(new ConeGeometry(0.92, 0.6, 4).rotateY(Math.PI / 4), tops[i % 4], x, 1.35, z);
    add(box(0.06, 0.6, 0.06), shade.trunk, x - 0.45, 0.9, z + 0.4);
    add(box(0.06, 0.6, 0.06), shade.trunk, x + 0.45, 0.9, z + 0.4);
  }

  // Swagat Dwaar
  for (const z of [ROAD_Z - 1.7, ROAD_Z + 1.7]) {
    add(box(0.8, 3.3, 0.8), shade.gold, -13.2, 1.65, z);
    add(new SphereGeometry(0.46, 20, 14), shade.rani, -13.2, 3.55, z);
  }
  add(box(0.7, 0.65, 4.2), shade.rani, -13.2, 3.1, ROAD_Z);
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    add(new SphereGeometry(0.17, 10, 8), i % 2 ? shade.gold : keep(new MeshLambertMaterial({ color: "#e0701f" })), -12.7, 2.65 - Math.sin(t * Math.PI) * 0.55, ROAD_Z - 1.3 + t * 2.6);
  }

  // Trees, bulbs over the road and people
  const matrix = new Matrix4();
  const treesAt = [[-14, 1.5], [-14, -1.8], [-10, 2.2], [-3.4, 2], [0.2, 2.2], [4.2, 6.6], [6.8, 2], [10.8, 2], [13.8, -6], [12.6, -9], [9.6, -13.9], [6.8, -13.6], [-1.6, -7], [-1.4, -12.8], [-14, 14], [-6.3, 13.9], [0.9, 13.9], [4.9, 13.7], [14, 14], [8.9, 7], [-8.4, -13.8], [-14.2, -13.9], [12.9, 2], [-14, 7.4]];
  const crowns = new InstancedMesh(keep(new SphereGeometry(0.62, 10, 8)), shade.leaf, treesAt.length);
  const trunks = new InstancedMesh(keep(new CylinderGeometry(0.09, 0.12, 0.7, 6)), shade.trunk, treesAt.length);
  treesAt.forEach(([x, z], i) => {
    const size = 0.85 + ((i * 37) % 10) / 22;
    crowns.setMatrixAt(i, matrix.makeScale(size, size * 1.25, size).setPosition(x, 1.15 * size, z));
    trunks.setMatrixAt(i, matrix.identity().setPosition(x, 0.35, z));
  });
  crowns.castShadow = trunks.castShadow = true;
  scene.add(crowns, trunks);

  const bulbs = new InstancedMesh(keep(new SphereGeometry(0.075, 8, 6)), keep(new MeshBasicMaterial({ color: "#ffdf94" })), 120);
  for (let i = 0; i < 120; i++) {
    const t = (i % 60) / 59, dip = Math.abs(Math.sin(t * Math.PI * 6)) * 0.55;
    bulbs.setMatrixAt(i, matrix.identity().setPosition(-14 + t * 27, 2.5 - dip, ROAD_Z + (i < 60 ? -1.45 : 1.45)));
  }
  scene.add(bulbs);

  const CROWD = 150, WALKERS = 34;
  const people = new InstancedMesh(keep(new CylinderGeometry(0.09, 0.15, 0.55, 8)), keep(new MeshLambertMaterial()), CROWD + WALKERS);
  const clothes = ["#f0a93b", "#a6133a", "#fbe8cf", "#e0701f", "#2a7f8f", "#d98a94"].map((colour) => new Color(colour));
  for (let i = 0; i < CROWD + WALKERS; i++) {
    people.setColorAt(i, clothes[(i * 5 + (i >> 2)) % clothes.length]);
    if (i < CROWD) {
      const a = (i * 0.61803) % 1, b = (i * 0.75488) % 1;
      people.setMatrixAt(i, matrix.identity().setPosition(-10.5 + a * 4.7, 0.35, 7.1 + b * 5.2));
    }
  }
  people.castShadow = true;
  people.frustumCulled = false;
  scene.add(people);
  const movePeople = (time: number) => {
    for (let i = 0; i < WALKERS; i++) {
      const way = i % 2 ? 1 : -1, pace = 0.5 + ((i * 13) % 7) / 16;
      const x = (((i * 1.87 + time * pace) % 28) + 28) % 28 - 14;
      people.setMatrixAt(CROWD + i, matrix.identity().setPosition(way * x, 0.4 + Math.abs(Math.sin(time * 6 * pace + i)) * 0.05, ROAD_Z + way * (0.25 + ((i * 7) % 8) / 11)));
    }
    people.instanceMatrix.needsUpdate = true;
  };

  // The marker over the chosen stop, and the walked path
  const marker = add(new TorusGeometry(1, 0.09, 8, 48).rotateX(Math.PI / 2), keep(new MeshBasicMaterial({ color: "#ffd27a" })), 0, 0.3, 0);
  marker.castShadow = false;
  const DOTS = 46;
  const dots = new InstancedMesh(keep(new SphereGeometry(0.17, 10, 8)), keep(new MeshBasicMaterial({ color: "#a6133a" })), DOTS);
  dots.count = 0;
  dots.frustumCulled = false;
  scene.add(dots);
  let path: CatmullRomCurve3 | null = null, walked = 0;

  const labels = stops.map((stop) => ({ stop, tag: tags.querySelector<HTMLElement>(`[data-stop="${stop.id}"]`), at: new Vector3(stop.at[0], ({ halwai: 2.2, sangeet: 1.7, lectures: 3.6, academic: 4.2, rnd: 5.2 } as Record<string, number>)[stop.id] ?? 4.9, stop.at[1]) }));
  const wanted = HOME.clone();
  let moving = false, frame = 0, last = 0, time = 0, visible = true;
  camera.position.copy(HOME);
  controls.target.set(0, -2.6, 0);
  controls.addEventListener("start", () => { moving = false; });

  const point = new Vector3();
  const place = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    for (const { tag, at } of labels) {
      if (!tag) continue;
      point.copy(at).project(camera);
      tag.style.transform = `translate(-50%, -100%) translate(${((point.x + 1) / 2) * w}px, ${((1 - point.y) / 2) * h}px)`;
    }
  };
  const draw = (now: number) => {
    const step = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!still) { time += step; movePeople(time); marker.scale.setScalar(1.5 + Math.sin(time * 2.4) * 0.08); }
    if (moving) {
      // Ease along an arc, so the map turns instead of the camera cutting through it.
      const ease = still ? 1 : 1 - Math.exp(-step * 5);
      const length = camera.position.length() + (wanted.length() - camera.position.length()) * ease;
      camera.position.lerp(wanted, ease).setLength(length);
      if (camera.position.distanceTo(wanted) < 0.05) moving = false;
    }
    if (path && walked < 1) {
      walked = still ? 1 : Math.min(1, walked + step / 2.2);
      dots.count = Math.round(walked * DOTS);
    }
    controls.update();
    renderer.render(scene, camera);
    place();
  };
  const tick = (now: number) => { frame = requestAnimationFrame(tick); draw(now); };
  const run = () => {
    const should = visible && !document.hidden;
    if (should && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    if (!should && frame) { cancelAnimationFrame(frame); frame = 0; }
  };
  const resize = () => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    camera.fov = camera.aspect < 1 ? 42 : 24;
    camera.updateProjectionMatrix();
    draw(performance.now());
  };
  movePeople(0);
  const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); });
  const resizer = new ResizeObserver(resize);
  watcher.observe(canvas);
  resizer.observe(canvas);
  document.addEventListener("visibilitychange", run);

  const go = (to: Vector3) => { wanted.copy(to); moving = true; };
  const find = (id: string) => stops.find((stop) => stop.id === id) ?? stops[0];
  return {
    select(id) {
      const [x, z] = find(id).at;
      marker.position.set(x, 0.3, z);
      marker.scale.setScalar(1.5);
      path = null;
      dots.count = 0;
    },
    walk(id) {
      const [x, z] = find(id).at;
      path = new CatmullRomCurve3([new Vector3(-15, 0.3, ROAD_Z), new Vector3((x - 15) / 2, 0.3, ROAD_Z), new Vector3(x - (x > -12 ? 0.6 : 0), 0.3, ROAD_Z), new Vector3(x, 0.3, z)], false, "catmullrom", 0.12);
      path.getSpacedPoints(DOTS - 1).forEach((at, i) => dots.setMatrixAt(i, matrix.identity().setPosition(at)));
      dots.instanceMatrix.needsUpdate = true;
      walked = 0;
      go(HOME);
    },
    zoom(by) { go((moving ? wanted : camera.position).clone().multiplyScalar(by).clampLength(28, 76)); },
    turn() { go((moving ? wanted : camera.position).clone().applyAxisAngle(new Vector3(0, 1, 0), Math.PI / 4)); },
    reset() { go(HOME); },
    dispose() {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      resizer.disconnect();
      document.removeEventListener("visibilitychange", run);
      controls.dispose();
      garbage.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}
