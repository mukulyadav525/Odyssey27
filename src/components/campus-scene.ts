import {
  BufferGeometry, BoxGeometry, CanvasTexture, CircleGeometry, Color, ConeGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, InstancedMesh,
  Matrix4, Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry, RingGeometry, Scene, Shape, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace,
  Vector3, WebGLRenderer, type Material,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { blocks, crowd, trees } from "@/content/campus";

/**
 * The campus from the design, as a real model. Coordinates follow the drawing: `a` runs along the road, `b` across it, `h` up.
 * With the camera at its home angle, one unit along any of them is 10 design pixels, so the model sits exactly on the drawing.
 */
export type Anchor = { a: number; b: number; h: number };
export type CampusScene = { walk(to: Anchor): void; zoom(by: number): void; turn(): void; dispose(): void };

const LONG = 118.6, WIDE = 87.4, ROAD = 40.8;
const VIEW = { w: 1920, h: 1420, middle: [971, 824], unit: 12.2474 };
const at = (a: number, b: number, h = 0) => new Vector3(a - LONG / 2, h, WIDE / 2 - b);
const HOME = Math.PI / 4;

export function createCampusScene(canvas: HTMLCanvasElement, tags: HTMLElement, anchors: Map<string, Anchor>, still: boolean): CampusScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 600);
  const garbage: { dispose(): void }[] = [renderer];
  const keep = <T extends { dispose(): void }>(item: T) => { garbage.push(item); return item; };
  const paints = new Map<string, MeshBasicMaterial>();
  const paint = (color: string, opacity = 1) => {
    const key = color + opacity;
    let found = paints.get(key);
    if (!found) paints.set(key, (found = keep(new MeshBasicMaterial({ color, opacity, transparent: opacity < 1, side: DoubleSide }))));
    return found;
  };
  const add = (geometry: BufferGeometry, material: Material | Material[], where: Vector3) => {
    const mesh = new Mesh(keep(geometry), material);
    mesh.position.copy(where);
    scene.add(mesh);
    return mesh;
  };
  /** A box on the ground. Colours: the long side, the short side, the top. */
  const block = (a: number, b: number, w: number, d: number, h: number, from: number, [long, short, top]: string[]) =>
    add(new BoxGeometry(w, h, d), [paint(short), paint(long), paint(top), paint(top), paint(long), paint(short)], at(a + w / 2, b + d / 2, from + h / 2));
  const flat = (a: number, b: number, w: number, d: number, h: number, color: string, opacity?: number) =>
    add(new PlaneGeometry(w, d).rotateX(-Math.PI / 2), paint(color, opacity), at(a + w / 2, b + d / 2, h));
  const keyline = (a: number, b: number, w: number, d: number, h: number, gap: number) => {
    for (const [x, y, ww, dd] of [[a + gap, b + gap, w - 2 * gap, 0.16], [a + gap, b + d - gap - 0.16, w - 2 * gap, 0.16], [a + gap, b + gap, 0.16, d - 2 * gap], [a + w - gap - 0.16, b + gap, 0.16, d - 2 * gap]]) flat(x, y, ww, dd, h, "#fbe8cf", 0.45);
  };

  // Ground, lawns and roads
  block(0, 0, LONG, WIDE, 4.68, -4.68, ["#3b1d4f", "#2a1240", "#6b3f7c"]);
  flat(3.64, 46.8, 29.12, 36.92, 0.03, "#3f6f63");
  flat(53.56, 74.36, 17.68, 9.36, 0.03, "#3f6f63");
  flat(72.8, 12.48, 3.12, 20.8, 0.03, "#3f6f63");
  flat(104, 4.16, 11.44, 29.12, 0.03, "#3f6f63");
  flat(3.64, 2.08, 23.92, 32.24, 0.03, "#4d8a6f");
  keyline(3.64, 2.08, 23.92, 32.24, 0.06, 2.6);
  flat(2.08, 36.92, 116.48, 7.8, 0.04, "#e9c79c");
  flat(49.92, 2.08, 3.64, 34.84, 0.04, "#e9c79c");

  // Buildings, with their lit and dark windows
  const lit: number[] = [], dark: number[] = [];
  for (const { at: [a, b], size: [w, d, h], pink, windows } of blocks) {
    block(a, b, w, d, h, 0, pink ? ["#a6475c", "#7d2f49", "#d98a94"] : ["#6a54ac", "#4c3a86", "#a68fd8"]);
    keyline(a, b, w, d, h + 0.03, 0.78);
    windows.forEach(([cols, rows, pattern], side) => {
      const length = side ? d : w;
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
        const into = pattern[row * cols + col] === "1" ? lit : dark;
        const u = ((col + 0.5) / cols) * length, half = (0.235 / cols) * length;
        const v = h - ((row + 0.5) / rows) * h, rise = (0.24 / rows) * h;
        // The two faces in the drawing, and the same two again on the far sides.
        for (const far of [false, true]) {
          const point = (along: number, up: number) => {
            const p = side ? at(far ? a - 0.03 : a + w + 0.03, b + along, up) : at(a + along, far ? b + d + 0.03 : b - 0.03, up);
            into.push(p.x, p.y, p.z);
          };
          point(u - half, v - rise); point(u + half, v - rise); point(u + half, v + rise);
          point(u - half, v - rise); point(u + half, v + rise); point(u - half, v + rise);
        }
      }
    });
  }
  for (const [points, color] of [[lit, "#ffc766"], [dark, "#2a1650"]] as const) {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
    add(geometry, paint(color, color === "#2a1650" ? 0.55 : 1), new Vector3());
  }

  // The Mandap
  const wood = ["#e0a35c", "#b9743f", "#fbe0b0"];
  block(8.32, 24.96, 14.56, 4.68, 1.3, 0, wood);
  for (const a of [9.36, 21.84]) block(a - 0.47, 28.65, 0.94, 0.94, 7.8, 0, wood);
  add(new BoxGeometry(11.44, 4.68, 0.1), paint("#2a0308"), at(16.38, 28.6, 4.42));
  add(new BoxGeometry(14.56, 1.82, 0.2), paint("#a6133a"), at(16.38, 28.5, 7.67));

  // The gate
  for (const b of [35.1, 46.5]) block(114.4, b - 1.3, 2.6, 2.6, 8.84, 0, wood);
  const gable = (size: number) => {
    const shape = new Shape();
    shape.moveTo(-7 * size, -1.5 * size); shape.lineTo(7 * size, -1.5 * size); shape.lineTo(7 * size, 1.1 * size); shape.lineTo(0, 4 * size); shape.lineTo(-7 * size, 1.1 * size);
    return shape;
  };
  add(new ExtrudeGeometry(gable(1.03), { depth: 0.1, bevelEnabled: false }).rotateY(Math.PI / 2), paint("#f0a93b"), at(116.9, 40.8, 10.34));
  add(new ExtrudeGeometry(gable(0.98), { depth: 0.1, bevelEnabled: false }).rotateY(Math.PI / 2), paint("#a6133a"), at(116.96, 40.8, 10.34));

  // The open air theatre
  [7.68, 6.04, 4.41, 2.78, 1.63].forEach((r, i, all) => {
    const ring = i < 4 ? new RingGeometry(all[i + 1] - 0.9, r, 72) : new CircleGeometry(r, 48);
    add(ring.rotateX(-Math.PI / 2), paint(i === 4 ? "#a6133a" : i % 2 ? "#fbe0b0" : "#e0a35c"), at(37.5 + i * 0.5, 8.2 - i * 0.5, 0.05 + i * 0.03));
  });

  // Food stalls
  for (const [i, color] of ["#a6133a", "#f0a93b", "#fbe8cf"].entries()) for (const b of [13, 6.76]) {
    const a = 57.7 + i * 4.68;
    block(a - 1.56, b - 1.56, 3.12, 3.12, 1.82, 0, wood);
    add(new ConeGeometry(2.94, 2.86, 4, 1).rotateY(Math.PI / 4), paint(color), at(a, b, 3.51));
  }

  // Trees, always facing the camera, on a flat shadow
  const drawing = document.createElement("canvas");
  drawing.width = drawing.height = 128;
  const pen = drawing.getContext("2d")!;
  for (const [x, y, r, color] of [[64, 64, 62, "#2f5d55"], [47, 43, 33, "#4d8a6f"]] as const) {
    pen.fillStyle = color;
    pen.beginPath();
    pen.arc(x, y, r, 0, 7);
    pen.fill();
  }
  const crown = keep(new CanvasTexture(drawing));
  crown.colorSpace = SRGBColorSpace;
  const leaves = keep(new SpriteMaterial({ map: crown }));
  const shadow = keep(new CircleGeometry(1.06, 24).rotateX(-Math.PI / 2));
  for (const [a, b] of trees) {
    const tree = new Sprite(leaves);
    tree.scale.setScalar(2.45);
    tree.position.copy(at(a, b, 2));
    const under = new Mesh(shadow, paint("#1d3a37", 0.5));
    under.position.copy(at(a, b, 0.07));
    scene.add(tree, under);
  }

  // The crowd, and the dotted walk along the road
  const matrix = new Matrix4();
  const heads = new InstancedMesh(keep(new SphereGeometry(0.33, 12, 8)), keep(new MeshBasicMaterial()), crowd.length);
  const clothes = ["#f0a93b", "#fbe8cf", "#a6133a", "#e58aa0"].map((color) => new Color(color));
  crowd.forEach(([a, b, color], i) => {
    heads.setMatrixAt(i, matrix.identity().setPosition(at(a, b, 0.33)));
    heads.setColorAt(i, clothes[color]);
  });
  const DOTS = 62;
  const dots = new InstancedMesh(keep(new SphereGeometry(0.26, 10, 8)), paint("#a6133a"), 160);
  dots.frustumCulled = false;
  scene.add(heads, dots);
  const lay = (points: Vector3[]) => {
    points.forEach((point, i) => dots.setMatrixAt(i, matrix.identity().setPosition(point)));
    dots.instanceMatrix.needsUpdate = true;
  };
  lay(Array.from({ length: DOTS }, (_, i) => at(2.1 + i * 1.905, ROAD, 0.1)));
  dots.count = DOTS;

  // Camera
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: !still, dampingFactor: 0.08, enablePan: false, enableZoom: false, minPolarAngle: 0.55, maxPolarAngle: 1.25 });
  canvas.style.touchAction = "pan-y";
  const TILT = Math.acos(1 / Math.sqrt(3));
  const aim = (angle: number, tilt = TILT) => camera.position.setFromSphericalCoords(260, tilt, angle);

  type Move = { from: number; to: number; start: number; long: number; step: (value: number) => void };
  let moves: Move[] = [];
  let frame = 0, visible = false, arrived = still;
  const move = (from: number, to: number, long: number, step: (value: number) => void) => {
    if (still) { step(to); wake(); return; }
    moves.push({ from, to, long, step, start: performance.now() });
    wake();
  };

  const names = [...anchors].map(([id, spot]) => ({ tag: tags.querySelector<HTMLElement>(`[data-anchor="${id}"]`), spot: at(spot.a, spot.b, spot.h) }));
  const point = new Vector3();
  const draw = () => {
    renderer.render(scene, camera);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    for (const { tag, spot } of names) {
      if (!tag) continue;
      point.copy(spot).project(camera);
      tag.style.transform = `translate(${((point.x + 1) / 2) * w}px, ${((1 - point.y) / 2) * h}px)`;
    }
  };
  // Draws only while something is moving, so the page stays light.
  let rest = 0;
  const tick = (now: number) => {
    frame = 0;
    moves = moves.filter((item) => {
      const t = Math.min(1, (now - item.start) / item.long);
      item.step(item.from + (item.to - item.from) * (1 - (1 - t) ** 4));
      return t < 1;
    });
    rest = controls.update() || moves.length ? 0 : rest + 1;
    draw();
    if (rest < 3 && visible) frame = requestAnimationFrame(tick);
  };
  const wake = () => { rest = 0; if (!frame && visible) frame = requestAnimationFrame(tick); };
  controls.addEventListener("change", wake);
  controls.addEventListener("start", () => { moves = moves.filter((item) => item.step !== turnTo); wake(); });
  const turnTo = (angle: number) => { aim(angle, controls.getPolarAngle() || TILT); };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    // Lines the middle of the ground up with its place in the drawing.
    const scale = Math.min(w / VIEW.w, h / VIEW.h) * VIEW.unit;
    const x = (VIEW.middle[0] / VIEW.w) * w, y = (VIEW.middle[1] / VIEW.h) * h;
    Object.assign(camera, { left: -x / scale, right: (w - x) / scale, top: y / scale, bottom: -(h - y) / scale });
    camera.updateProjectionMatrix();
    draw();
    wake();
  };
  aim(HOME);
  camera.lookAt(0, 0, 0);
  controls.target.set(0, 0, 0);
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !arrived) {
      arrived = true;
      move(HOME - 0.7, HOME, 1400, turnTo);
    }
    wake();
  }, { threshold: 0.15 });
  const resizer = new ResizeObserver(resize);
  watcher.observe(canvas);
  resizer.observe(canvas);

  return {
    walk(to) {
      // In at the gate, along the road, then across to the stop.
      const route = [at(118, ROAD, 0.1), at(to.a, ROAD, 0.1), at(to.a, to.b, 0.1)];
      const points: Vector3[] = [];
      for (let i = 0; i < 2; i++) {
        const steps = Math.floor(route[i].distanceTo(route[i + 1]) / 1.905);
        for (let n = 0; n < steps; n++) points.push(route[i].clone().lerp(route[i + 1], n / steps));
      }
      lay(points.slice(0, 160));
      dots.count = 0;
      move(0, Math.min(160, points.length), 1600, (value) => { dots.count = Math.round(value); });
    },
    zoom(by) {
      move(camera.zoom, Math.min(2.4, Math.max(0.7, camera.zoom * by)), 350, (value) => { camera.zoom = value; camera.updateProjectionMatrix(); });
    },
    turn() { const angle = controls.getAzimuthalAngle(); move(angle, angle + Math.PI / 2, 900, turnTo); },
    dispose() {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      resizer.disconnect();
      controls.dispose();
      garbage.forEach((item) => item.dispose());
    },
  };
}
