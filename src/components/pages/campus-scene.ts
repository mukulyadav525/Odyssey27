import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DirectionalLight, Group,
  HemisphereLight, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, MOUSE, NearestFilter, PCFShadowMap,
  PerspectiveCamera, RepeatWrapping, Scene, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3, WebGLRenderer, type Material,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { buildings, gates, greens, ground, mainRoad, mainStage, newGateRoad, parking, paths, places, ringRoad, roads, theatre, type Point } from "@/content/campus-plan";
import { stops } from "@/content/getting-here";
import { block, distanceTo, Flat, inside, mix, offset, router, sector, wallUv } from "./campus-shapes";

export type CampusScene = { select(id: string): void; fly(id: string): void; walk(id: string): void; zoom(by: number): void; turn(): void; reset(): void; dispose(): void };

/** One storey, in map units. */
const FLOOR = 0.4;
/** The way the camera looks from at the start: the long side of the campus on a wide screen, its south end on a tall one. */
const WIDE = new Vector3(-0.72, 0.86, -0.12), TALL = new Vector3(-0.42, 1.1, 0.8);
const UP = new Vector3(0, 1, 0);

function windowTexture(wall: string, sill: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = wall;
  pen.fillRect(0, 0, 256, 256);
  // Eight windows by eight floors. Some are dark, so the block looks lived in.
  for (let y = 0; y < 8; y++) {
    pen.fillStyle = sill;
    pen.fillRect(0, y * 32 + 28, 256, 4);
    for (let x = 0; x < 8; x++) {
      pen.fillStyle = (x * 7 + y * 5 + x * y) % 5 < 2 ? "#3b2768" : (x + y) % 3 ? "#ffc466" : "#ffdc9c";
      pen.fillRect(x * 32 + 8, y * 32 + 7, 16, 16);
    }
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
  // Nothing that casts a shadow moves, so the shadows are drawn once.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 2, 420);
  // The wheel scrolls the page, so only a pinch zooms. This has to be set before the controls see the touch.
  const byTouch = (event: PointerEvent) => { controls.enableZoom = event.pointerType === "touch"; };
  canvas.addEventListener("pointerdown", byTouch);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.09, enableZoom: false, screenSpacePanning: false, minPolarAngle: 0.15, maxPolarAngle: 1.3, minDistance: 16, maxDistance: 260 });
  controls.mouseButtons = { LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.PAN, RIGHT: MOUSE.PAN };
  canvas.style.touchAction = "pan-y";

  scene.add(new HemisphereLight(0xffe6d2, 0x4a2a80, 1.9));
  const sun = new DirectionalLight(0xffc890, 2.7);
  sun.position.set(-34, 40, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 34, bottom: -34, near: 1, far: 110 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const garbage: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(item: T) => { garbage.push(item); return item; };
  const paint = (colour: string) => keep(new MeshLambertMaterial({ color: colour }));
  const shade = {
    gold: paint("#f0a93b"), rani: paint("#a6133a"), maroon: paint("#6d1509"), cream: paint("#fbe8cf"), night: paint("#2a1650"), marigold: paint("#e0701f"),
    land: paint("#7a57b8"), edge: paint("#4a2d7e"), kerb: paint("#5b3c98"), path: paint("#d9b7c4"), tar: paint("#54398c"),
    lawn: paint("#3f7a62"), field: paint("#4c9070"), court: paint("#b0533f"), line: paint("#f3ead8"), trunk: paint("#6b3f34"),
  };
  const add = (geometry: BufferGeometry, material: Material | Material[], x = 0, y = 0, z = 0, parent: Group | Scene = scene) => {
    const mesh = new Mesh(keep(geometry), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);
  /** Something painted on the ground: no shadow of its own. */
  const lay = (flat: Flat, material: Material) => { add(flat.geometry(), material).castShadow = false; };
  const group = (x: number, z: number, turn: number) => {
    const item = new Group();
    item.position.set(x, 0, z);
    item.rotation.y = turn;
    scene.add(item);
    return item;
  };

  // The ground, with the two ways in from outside as strips of their own
  add(block(ground, -1.4, 0), [shade.edge, shade.land]);
  for (const way of [mainRoad, newGateRoad]) add(block(strip(way, 1.7), -1.4, -0.01), [shade.edge, shade.land]);

  // Roads, footpaths and parking
  const allRoads = [...roads, mainRoad, newGateRoad];
  const kerb = new Flat(0.03), road = new Flat(0.05), path = new Flat(0.045), tar = new Flat(0.035);
  for (const way of allRoads) { kerb.way(way, 1.02); road.way(way, 0.82); }
  for (const way of paths) path.way(way, 0.36);
  tar.area(parking);
  lay(kerb, shade.kerb); lay(road, shade.cream); lay(path, shade.path); lay(tar, shade.tar);

  // Lawns, the grounds and their markings
  const lawn = new Flat(0.04), field = new Flat(0.04), court = new Flat(0.04), line = new Flat(0.06);
  for (const area of [greens.research, greens.academic, greens.faculty]) lawn.area(area);
  for (const area of [greens.football, greens.cricket]) field.area(area);
  for (const area of [greens.basketball, greens.tennis]) court.area(area);
  const along = new Vector2(0.284, -0.959), across = new Vector2(0.959, 0.284);
  const pitch = (u: number, v: number): Point => [4.12 + across.x * u + along.x * v, -11.75 + across.y * u + along.y * v];
  const rectangle = (at: (u: number, v: number) => Point, u0: number, v0: number, u1: number, v1: number) => line.way([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1), at(u0, v0)], 0.07);
  const ring = (at: (u: number, v: number) => Point, u: number, v: number, r: number, from = 0, to = 360) =>
    line.way(Array.from({ length: 25 }, (_, i) => { const a = MathUtils.degToRad(from + ((to - from) * i) / 24); return at(u + Math.cos(a) * r, v + Math.sin(a) * r); }), 0.07);
  rectangle(pitch, -2, -3.4, 2, 3.4);
  line.way([pitch(-2, 0), pitch(2, 0)], 0.07);
  ring(pitch, 0, 0, 0.7);
  rectangle(pitch, -0.95, -3.4, 0.95, -2.5);
  rectangle(pitch, -0.95, 2.5, 0.95, 3.4);
  // The courts are four-cornered, so their lines are placed by how far across and along they run.
  const on = (corners: Point[]) => (u: number, v: number): Point => mix(mix(corners[0], corners[1], u), mix(corners[3], corners[2], u), v);
  const tennis = on(greens.tennis), hoops = on(greens.basketball);
  for (const u of [0.08, 0.55]) {
    rectangle(tennis, u, 0.12, u + 0.37, 0.88);
    rectangle(tennis, u + 0.05, 0.3, u + 0.32, 0.7);
    line.way([tennis(u + 0.185, 0.3), tennis(u + 0.185, 0.7)], 0.05);
  }
  rectangle(hoops, 0.1, 0.07, 0.9, 0.93);
  line.way([hoops(0.1, 0.5), hoops(0.9, 0.5)], 0.06);
  for (const v of [0.07, 0.78]) rectangle(hoops, 0.36, v, 0.64, v + 0.15);
  const wicket = new Flat(0.055);
  wicket.way([[13.3, -23.5], [14.4, -22.8]], 0.28);
  lay(wicket, shade.path);
  ring((u, v) => [u, v], 13.85, -23.15, 1.35);
  for (let u = 0.05; u < 1; u += 0.0817) for (const [from, to] of [[0.03, 0.3], [0.7, 0.97]]) line.way([on(parking)(u, from), on(parking)(u, to)], 0.05);
  lay(lawn, shade.lawn); lay(field, shade.field); lay(court, shade.court); lay(line, shade.line);
  const goal = (v: number) => {
    const [x, z] = pitch(0, v), posts = group(x, z, Math.atan2(along.x, along.y));
    for (const side of [-0.4, 0.4]) add(box(0.05, 0.3, 0.05), shade.cream, side, 0.15, 0, posts);
    add(box(0.85, 0.05, 0.05), shade.cream, 0, 0.3, 0, posts);
  };
  goal(-3.4); goal(3.4);
  for (const v of [0.05, 0.95]) {
    const [x, z] = hoops(0.5, v);
    add(box(0.05, 0.42, 0.05), shade.night, x, 0.21, z);
    add(box(0.26, 0.17, 0.26), shade.cream, x, 0.44, z);
  }
  for (const u of [0.265, 0.735]) {
    const a = tennis(u - 0.2, 0.5), b = tennis(u + 0.2, 0.5);
    add(box(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.12, 0.03), shade.cream, (a[0] + b[0]) / 2, 0.1, (a[1] + b[1]) / 2).rotation.y = Math.atan2(a[1] - b[1], b[0] - a[0]);
  }

  // Buildings, on their real footprints
  const walls = [windowTexture("#7d62c4", "#9a82dc"), windowTexture("#c76a86", "#e08ea0"), windowTexture("#8f79d6", "#b3a0ee")].map((map) => keep(new MeshLambertMaterial({ map: keep(map), emissiveMap: map, emissive: new Color("#5a4048") })));
  const roofs = [paint("#a996ee"), paint("#e79aa6"), paint("#b9a8f4")], decks = [paint("#8a74d0"), paint("#cb7c8c"), paint("#9c89dc")];
  buildings.forEach(({ outline, floors, tone }) => {
    const height = floors * FLOOR;
    add(wallUv(block(outline, 0, height), 8 * 0.42, 8 * FLOOR), [walls[tone], roofs[tone]]);
    // A coping round the roof, a sunken deck, and the lift room and water tanks
    add(block(offset(outline, 0.06), height, height + 0.09), roofs[tone]);
    const deck = new Flat(height + 0.1);
    deck.area(offset(outline, -0.09));
    lay(deck, decks[tone]);
    const spots: Point[] = [];
    const xs = outline.map(([x]) => x), zs = outline.map(([, z]) => z);
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.2) for (let z = Math.min(...zs); z < Math.max(...zs); z += 0.2) {
      if (spots.length < 5 && inside([x, z], outline) && distanceTo([x, z], outline, true) > 0.42 && spots.every((at) => Math.hypot(at[0] - x, at[1] - z) > 2.2)) spots.push([x, z]);
    }
    spots.forEach(([x, z], i) => {
      if (i % 2) add(new CylinderGeometry(0.16, 0.16, 0.3, 12), shade.night, x, height + 0.25, z);
      else add(box(0.55, 0.38, 0.55), roofs[tone], x, height + 0.28, z);
    });
  });

  // The Mandap: stage, screen, pillars and canopy, facing the football ground
  const [left, right] = mainStage;
  const mandap = group((left[0] + right[0]) / 2, (left[1] + right[1]) / 2, Math.atan2(-(right[1] - left[1]), right[0] - left[0]));
  add(box(3.7, 0.35, 1.5), shade.maroon, 0, 0.18, 0, mandap);
  add(box(3.3, 1.35, 0.1), shade.rani, 0, 1, -0.6, mandap);
  add(new CylinderGeometry(0.42, 0.42, 0.06, 32).rotateX(Math.PI / 2), shade.gold, 0, 1.05, -0.53, mandap);
  for (const x of [-1.65, 1.65]) for (const z of [-0.6, 0.6]) add(new CylinderGeometry(0.07, 0.07, 1.45, 10), shade.gold, x, 1.05, z, mandap);
  add(box(3.8, 0.12, 1.6), shade.gold, 0, 1.8, 0, mandap);
  add(new ConeGeometry(1.4, 0.7, 4).rotateY(Math.PI / 4).scale(1.55, 1, 0.72), shade.rani, 0, 2.18, 0, mandap);
  for (const x of [-2.05, 2.05]) add(box(0.28, 1.1, 0.28), shade.night, x, 0.55, 0.45, mandap);

  // The open-air theatre: a fan of a stage, then five rows of steps that climb away from it
  const { focus, from, to } = theatre;
  add(block(sector(focus, 0.5, 2.1, from - 4, to + 4), 0, 0.22), [shade.rani, shade.maroon]);
  add(block(sector(focus, 2.1, 2.6, from, to), 0, 0.1), shade.gold);
  for (let i = 0; i < 5; i++) add(block(sector(focus, 3.5 + i * 0.28, 3.79 + i * 0.28, from, to), 0, 0.14 + i * 0.13), i % 2 ? shade.gold : shade.cream);
  const arch = group(focus[0] + 0.06, focus[1] + 0.55, Math.atan2(Math.cos(MathUtils.degToRad((from + to) / 2)), Math.sin(MathUtils.degToRad((from + to) / 2))));
  for (const x of [-0.75, 0.75]) add(new CylinderGeometry(0.05, 0.05, 0.95, 8), shade.gold, x, 0.5, 0, arch);
  add(box(1.6, 0.62, 0.06), shade.rani, 0, 0.7, 0, arch);
  add(box(1.75, 0.08, 0.14), shade.gold, 0, 1.02, 0, arch);

  // Halwai Gali: two rows of stalls beside the academic block
  const tops = [shade.rani, shade.gold, shade.cream, shade.maroon, shade.marigold];
  const stalls: Point[] = [[-2.15, 16.45], [-1.4, 16.45], [-0.65, 16.45], [-2.15, 17.65], [-1.4, 17.65], [-0.65, 17.65], [0.1, 17.65], [0.85, 17.65]];
  stalls.forEach(([x, z], i) => {
    add(box(0.5, 0.26, 0.42), shade.cream, x, 0.13, z);
    for (const side of [-0.24, 0.24]) add(box(0.03, 0.55, 0.03), shade.trunk, x + side, 0.28, z);
    add(new ConeGeometry(0.46, 0.3, 4).rotateY(Math.PI / 4), tops[i % 5], x, 0.68, z);
  });

  // Swagat Dwaar on the main road, and a small arch at each of the other gates
  const entry = stops[0].at, dwaar = group(entry[0], entry[1], Math.atan2(mainRoad[1][0] - mainRoad[0][0], mainRoad[1][1] - mainRoad[0][1]));
  for (const x of [-0.72, 0.72]) {
    add(box(0.38, 1.6, 0.38), shade.gold, x, 0.8, 0, dwaar);
    add(new SphereGeometry(0.24, 20, 14), shade.rani, x, 1.72, 0, dwaar);
  }
  add(box(1.9, 0.32, 0.34), shade.rani, 0, 1.5, 0, dwaar);
  // Its toran: cloth pennants under the beam, each with a tassel
  const cloth = [shade.gold, shade.rani, shade.maroon];
  for (let i = 0; i < 8; i++) {
    const x = -0.46 + i * 0.131;
    add(new ConeGeometry(0.07, 0.2, 4).rotateX(Math.PI), cloth[i % 3], x, 1.25, 0, dwaar);
    add(new CylinderGeometry(0.014, 0.028, 0.09, 6), cloth[(i + 1) % 3], x, 1.11, 0, dwaar);
  }
  for (const { at, along: way } of gates) {
    const posts = group(at[0], at[1], Math.atan2(way[0], way[1]));
    for (const x of [-0.5, 0.5]) add(box(0.14, 0.75, 0.14), shade.gold, x, 0.38, 0, posts);
    add(box(1.2, 0.13, 0.16), shade.rani, 0, 0.75, 0, posts);
  }

  // Trees wherever the plan is empty. The same ones every time.
  const matrix = new Matrix4();
  let seed = 7;
  const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const busy = [greens.football, greens.cricket, greens.basketball, greens.tennis, parking, sector(focus, 0, 5.2, from - 12, to + 12), [[-2.7, 15.8], [1.7, 15.8], [1.7, 18.4], [-2.7, 18.4]], [[4, -20.5], [9.3, -20.5], [9.3, -15.5], [4, -15.5]]] as Point[][];
  const parks = [greens.research, greens.academic, greens.faculty];
  const treesAt: Point[] = [];
  for (let x = -27; x < 20; x += 0.95) for (let z = -28; z < 32.5; z += 0.95) {
    const at: Point = [x + chance() * 0.8, z + chance() * 0.8], lucky = chance();
    if (!inside(at, ground) || distanceTo(at, ground, true) < 0.3) continue;
    if (lucky > (parks.some((area) => inside(at, area)) ? 0.22 : 0.8)) continue;
    if (allRoads.some((way) => distanceTo(at, way) < 0.8) || paths.some((way) => distanceTo(at, way) < 0.42)) continue;
    if (busy.some((area) => inside(at, area)) || buildings.some(({ outline }) => inside(at, outline) || distanceTo(at, outline, true) < 0.42)) continue;
    treesAt.push(at);
  }
  const crowns = new InstancedMesh(keep(new SphereGeometry(0.34, 10, 8)), keep(new MeshLambertMaterial()), treesAt.length);
  const trunks = new InstancedMesh(keep(new CylinderGeometry(0.04, 0.06, 0.4, 5)), shade.trunk, treesAt.length);
  const leaves = ["#2f6b58", "#3a7d5f", "#28604f", "#4a8a63"].map((colour) => new Color(colour));
  treesAt.forEach(([x, z], i) => {
    const size = 0.75 + chance() * 0.55;
    crowns.setMatrixAt(i, matrix.makeScale(size, size * 1.25, size).setPosition(x, 0.3 + 0.4 * size, z));
    crowns.setColorAt(i, leaves[i % 4]);
    trunks.setMatrixAt(i, matrix.identity().setPosition(x, 0.2, z));
  });
  crowns.castShadow = crowns.receiveShadow = true;
  scene.add(crowns, trunks);

  // Parked cars, with a few empty bays
  const paintwork = ["#fbe8cf", "#f0a93b", "#a6133a", "#c9c0e6", "#2a7f8f"].map((colour) => new Color(colour));
  const cars = new InstancedMesh(keep(box(0.2, 0.15, 0.44)), keep(new MeshLambertMaterial()), 24);
  let parked = 0;
  for (let i = 0; i < 11; i++) for (const v of [0.165, 0.835]) if ((i * 5 + v * 7) % 4 > 0.8) {
    const [x, z] = on(parking)(0.05 + (i + 0.5) * 0.0817, v);
    cars.setColorAt(parked, paintwork[(i * 3 + (v > 0.5 ? 1 : 0)) % 5]);
    cars.setMatrixAt(parked++, matrix.identity().setPosition(x, 0.13, z));
  }
  cars.count = parked;
  cars.castShadow = true;
  scene.add(cars);

  // Ways across the campus, found along its real roads and footpaths
  const wayTo = router([...allRoads, ...paths]);
  const routes = new Map(stops.map(({ id, at }) => [id, wayTo(mainRoad[0], at)]));
  const curve = (id: string) => new CatmullRomCurve3(routes.get(id)!.map(([x, z]) => new Vector3(x, 0, z)), false, "catmullrom", 0.15);
  /** A point on a way, `side` units to the right of its middle. */
  const onWay = (way: CatmullRomCurve3, t: number, side: number, height: number) => {
    const at = way.getPointAt(t), right = way.getTangentAt(t).cross(UP);
    return at.addScaledVector(right, side).setY(height);
  };

  // Bulbs from the gate to the R&D block
  const parade = curve("rnd"), BULBS = 260;
  const bulbs = new InstancedMesh(keep(new SphereGeometry(0.045, 6, 5)), keep(new MeshBasicMaterial({ color: "#ffdf94" })), BULBS);
  for (let i = 0; i < BULBS; i++) {
    const t = (i >> 1) / (BULBS / 2 - 1), dip = Math.abs(Math.sin(t * Math.PI * 22)) * 0.22;
    bulbs.setMatrixAt(i, matrix.identity().setPosition(onWay(parade, 0.12 + t * 0.86, i % 2 ? -0.5 : 0.5, 0.95 - dip)));
  }
  scene.add(bulbs);

  // People: a crowd at each stage, and guests walking from the gate to every stop
  const CROWD = 230, SEATED = 70, WALKERS = 90;
  const people = new InstancedMesh(keep(new CylinderGeometry(0.045, 0.075, 0.27, 7)), keep(new MeshLambertMaterial()), CROWD + SEATED + WALKERS);
  const clothes = ["#f0a93b", "#a6133a", "#fbe8cf", "#e0701f", "#2a7f8f", "#d98a94"].map((colour) => new Color(colour));
  const front = new Vector3();
  for (let i = 0; i < CROWD + SEATED + WALKERS; i++) {
    people.setColorAt(i, clothes[(i * 5 + (i >> 2)) % clothes.length]);
    const a = chance(), b = chance();
    if (i < CROWD) {
      mandap.updateMatrixWorld();
      front.set((a - 0.5) * 4, 0.16, 1.15 + b * 2.9).applyMatrix4(mandap.matrixWorld);
      people.setMatrixAt(i, matrix.identity().setPosition(front));
    } else if (i < CROWD + SEATED) {
      const row = i % 5, angle = MathUtils.degToRad(from + 4 + a * (to - from - 8)), r = 3.64 + row * 0.28;
      people.setMatrixAt(i, matrix.identity().setPosition(focus[0] + Math.cos(angle) * r, 0.24 + row * 0.13, focus[1] + Math.sin(angle) * r));
    }
  }
  people.frustumCulled = false;
  scene.add(people);
  const trails = stops.slice(1).map(({ id }) => { const way = curve(id); return { way, length: way.getLength() }; });
  const movePeople = (time: number) => {
    for (let i = 0; i < WALKERS; i++) {
      const { way, length } = trails[i % trails.length];
      const back = (i >> 3) % 2, pace = 0.28 + ((i * 13) % 7) / 28;
      const gone = (i * 0.0618 * 3 + (time * pace) / length) % 1;
      people.setMatrixAt(CROWD + SEATED + i, matrix.identity().setPosition(onWay(way, back ? 1 - gone : gone, (back ? 1 : -1) * (0.08 + ((i * 7) % 8) / 32), 0.19 + Math.abs(Math.sin(time * 9 * pace + i)) * 0.03)));
    }
    people.instanceMatrix.needsUpdate = true;
  };

  // The marker at the chosen stop, and the walked path
  const marker = add(new TorusGeometry(0.62, 0.06, 8, 48).rotateX(Math.PI / 2), keep(new MeshBasicMaterial({ color: "#ffd27a" })), 0, 0.14, 0);
  marker.castShadow = false;
  const DOTS = 90;
  const dots = new InstancedMesh(keep(new SphereGeometry(0.15, 10, 8)), keep(new MeshBasicMaterial({ color: "#a6133a" })), DOTS);
  dots.count = 0;
  dots.frustumCulled = false;
  scene.add(dots);
  let walking = false, walked = 0;

  // Name tags: the stops first, so that they win the space
  type Label = { tag: HTMLElement; at: Vector3; id?: string; w: number; h: number };
  const labels: Label[] = [
    ...stops.map(({ id, top }) => ({ id, tag: tags.querySelector<HTMLElement>(`[data-stop="${id}"]`), at: new Vector3(...top) })),
    ...places.map(({ name, at }) => ({ id: undefined, tag: tags.querySelector<HTMLElement>(`[data-place="${name}"]`), at: new Vector3(...at) })),
  ].flatMap(({ id, tag, at }) => (tag ? [{ id, tag, at, w: 0, h: 0 }] : []));
  const north = tags.parentElement?.querySelector<HTMLElement>(".campus-north");
  let chosen = stops[0].id, measured = false;
  const measure = () => { for (const label of labels) { label.w = label.tag.offsetWidth; label.h = label.tag.offsetHeight; } measured = true; };

  const point = new Vector3();
  const place = () => {
    if (!measured) measure();
    const { clientWidth: w, clientHeight: h } = canvas;
    const taken: [number, number, number, number][] = [];
    const clash = (x: number, y: number, label: Label) => taken.find(([l, t, r, b]) => x - label.w / 2 < r && x + label.w / 2 > l && y - label.h - 8 < b && y > t);
    const order = [...labels].sort((a, b) => Number(b.id === chosen) - Number(a.id === chosen));
    for (const label of order) {
      point.copy(label.at).project(camera);
      const x = ((point.x + 1) / 2) * w, foot = ((1 - point.y) / 2) * h;
      let y = foot;
      // A stop's tag climbs its stem until it is clear of the others. A place name just steps aside.
      if (label.id) for (let tries = 0, hit = clash(x, y, label); hit && tries < 6; tries++, hit = clash(x, y, label)) y = hit[1] - 4;
      const show = Math.abs(point.x) < 1.05 && point.y < 1.05 && point.y > -1 && (label.id !== undefined || (label.w > 0 && x > label.w / 2 && x < w - label.w / 2 && !clash(x, y, label)));
      label.tag.style.visibility = show ? "" : "hidden";
      if (!show) continue;
      taken.push([x - label.w / 2, y - label.h - 8, x + label.w / 2, y]);
      label.tag.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${(y - 8).toFixed(1)}px)`;
      label.tag.style.setProperty("--stem", `${(foot - y).toFixed(1)}px`);
    }
    if (north) north.style.transform = `rotate(${Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z).toFixed(3)}rad)`;
  };

  // The camera is kept as a point to look at and a way to look from.
  const wanted = { target: new Vector3(), from: new Vector3() };
  let moving = false, whole = true, touched = false, frame = 0, last = 0, time = 0, visible = true;
  const corners = [...ground, ...strip(mainRoad, 1.7), ...strip(newGateRoad, 1.7)].flatMap(([x, z]) => [new Vector3(x, -1.4, z), new Vector3(x, 2, z)]);
  corners.push(...labels.map(({ at }) => at));
  /** Where to stand, looking along `way`, so that the whole campus fits. */
  const fit = (way: Vector3) => {
    const eye = camera.clone(), target = new Vector3(-3, 0, 2), direction = way.clone().normalize(), side = new Vector3(), up = new Vector3();
    // The buttons stand in the right-hand margin, so a wide screen keeps that side clear.
    const free = camera.aspect > 1.2 ? 1 - 380 / canvas.clientWidth : 0.94;
    let length = 100;
    for (let i = 0; i < 12; i++) {
      eye.position.copy(target).addScaledVector(direction, length);
      eye.lookAt(target);
      eye.updateMatrixWorld();
      const seen = corners.map((corner) => corner.clone().project(eye));
      const xs = seen.map((at) => at.x), ys = seen.map((at) => at.y);
      const l = Math.min(...xs), r = Math.max(...xs), b = Math.min(...ys), t = Math.max(...ys);
      const half = Math.tan(MathUtils.degToRad(eye.fov / 2)) * length;
      side.setFromMatrixColumn(eye.matrixWorld, 0);
      up.setFromMatrixColumn(eye.matrixWorld, 1).setY(0).normalize();
      target.addScaledVector(side, ((l + r + 0.94 - free) / 2) * half * eye.aspect).addScaledVector(up, ((b + t) / 2) * (half / Math.max(0.3, direction.y)));
      length *= Math.max((r - l) / (0.94 + free), (t - b) / 1.82);
    }
    return { target, from: direction.multiplyScalar(length) };
  };
  const home = () => fit(camera.aspect > 1.2 ? WIDE : TALL);
  const go = (to: { target: Vector3; from: Vector3 }) => { wanted.target.copy(to.target); wanted.from.copy(to.from); moving = true; };
  const here = () => (moving ? { target: wanted.target.clone(), from: wanted.from.clone() } : { target: controls.target.clone(), from: camera.position.clone().sub(controls.target) });
  controls.addEventListener("start", () => { moving = false; whole = false; touched = true; });

  const offsetNow = new Vector3();
  const draw = (now: number) => {
    const step = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!still) { time += step; movePeople(time); marker.scale.setScalar(1 + Math.sin(time * 2.4) * 0.08); }
    if (moving) {
      // Ease along an arc, so the map turns instead of the camera cutting through it.
      const ease = still ? 1 : 1 - Math.exp(-step * 4);
      offsetNow.copy(camera.position).sub(controls.target);
      const length = MathUtils.lerp(offsetNow.length(), wanted.from.length(), ease);
      offsetNow.lerp(wanted.from, ease).setLength(length);
      controls.target.lerp(wanted.target, ease);
      camera.position.copy(controls.target).add(offsetNow);
      if (offsetNow.distanceTo(wanted.from) + controls.target.distanceTo(wanted.target) < 0.05) moving = false;
    }
    // Panning stops at the edge of the campus.
    const { x, z } = controls.target;
    const dx = MathUtils.clamp(x, -26, 19) - x, dz = MathUtils.clamp(z, -28, 32) - z;
    controls.target.x += dx; controls.target.z += dz;
    camera.position.x += dx; camera.position.z += dz;
    if (walking && walked < 1) {
      walked = still ? 1 : Math.min(1, walked + step / 3);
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
    camera.updateProjectionMatrix();
    measured = false;
    if (!touched) {
      const start = home();
      controls.target.copy(start.target);
      camera.position.copy(start.target).add(start.from);
    }
    draw(performance.now());
  };
  movePeople(0);
  const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); });
  const resizer = new ResizeObserver(resize);
  watcher.observe(canvas);
  resizer.observe(canvas);
  document.addEventListener("visibilitychange", run);
  void document.fonts?.ready.then(() => { measured = false; });

  const find = (id: string) => stops.find((stop) => stop.id === id) ?? stops[0];
  return {
    select(id) {
      const [x, z] = find(id).at;
      chosen = find(id).id;
      marker.position.set(x, 0.14, z);
      walking = false;
      dots.count = 0;
      // The chosen tag can change size, so measure again once the page has caught up.
      measured = false;
      requestAnimationFrame(() => { measured = false; });
    },
    fly(id) {
      const { at, top } = find(id), way = here().from;
      whole = false; touched = true;
      go({ target: new Vector3((at[0] + top[0]) / 2, 0.8, (at[1] + top[2]) / 2), from: way.setLength(camera.aspect > 1.2 ? 44 : 60) });
    },
    walk(id) {
      const way = curve(find(id).id);
      way.getSpacedPoints(DOTS - 1).forEach((at, i) => dots.setMatrixAt(i, matrix.identity().setPosition(at.setY(0.2))));
      dots.instanceMatrix.needsUpdate = true;
      walking = true;
      walked = 0;
      whole = true; touched = true;
      go(home());
    },
    zoom(by) {
      const now = here();
      whole = false; touched = true;
      now.from.clampLength(16 / by, 220 / by).multiplyScalar(by);
      go(now);
    },
    turn() {
      const now = here();
      touched = true;
      now.from.applyAxisAngle(UP, Math.PI / 4);
      go(whole ? fit(now.from) : now);
    },
    reset() { whole = true; go(home()); },
    dispose() {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      resizer.disconnect();
      document.removeEventListener("visibilitychange", run);
      canvas.removeEventListener("pointerdown", byTouch);
      controls.dispose();
      garbage.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}

/** A straight way as an area, `wide` across. */
function strip([[ax, az], [bx, bz]]: Point[], wide: number): Point[] {
  const length = Math.hypot(bx - ax, bz - az), x = (-(bz - az) / length) * (wide / 2), z = ((bx - ax) / length) * (wide / 2);
  return [[ax + x, az + z], [bx + x, bz + z], [bx - x, bz - z], [ax - x, az - z]];
}
