import {
  AdditiveBlending, BufferGeometry, BoxGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Fog, Group, HemisphereLight,
  InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Points, PointsMaterial, Quaternion,
  RepeatWrapping, Scene, Shape, ShapeGeometry, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer, type Material, type Object3D,
} from "three";

/**
 * The fort in front of Home. One unit is about a metre: x runs across the wall, y up, and z towards the visitor, with the wall's face at z = 0.
 * Everything seen through the far end of the passage is left transparent, so the real Home page shows through the gate.
 */
export type GateScene = {
  /** Draws one frame. `walk` goes from 0 (outside) to 1 (through), `x` and `y` are the pointer from -1 to 1. Returns how much of the window's height the far arch fills. */
  draw(walk: number, seconds: number, x: number, y: number): number;
  resize(width: number, height: number, density: number): void;
  dispose(): void;
};

const PX = 218; // pixels of the arch picture to a metre
const HALF = 502 / PX;
const DEPTH = 7;
const FACE = -1.4; // where the gatehouse wall ends and the passage begins
const START = 29.5, END = -DEPTH + 0.45;

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** The opening of the design's arch picture. */
function arch(scale = 1, half = false) {
  const p = (x: number) => (x / PX) * scale;
  const shape = new Shape();
  const side = (s: 1 | -1, up: boolean) => {
    const m = (x: number) => p(x) * s;
    if (up) {
      shape.lineTo(m(502), p(930));
      shape.lineTo(m(440), p(935));
      shape.bezierCurveTo(m(430), p(975), m(392), p(990), m(384), p(1040));
      shape.bezierCurveTo(m(378), p(1100), m(408), p(1160), m(414), p(1215));
      shape.bezierCurveTo(m(418), p(1320), m(350), p(1345), m(294), p(1344));
      shape.quadraticCurveTo(m(300), p(1370), m(286), p(1410));
      shape.bezierCurveTo(m(262), p(1470), m(175), p(1478), m(124), p(1468));
      shape.quadraticCurveTo(m(30), p(1540), 0, p(1600));
    } else {
      shape.quadraticCurveTo(m(30), p(1540), m(124), p(1468));
      shape.bezierCurveTo(m(175), p(1478), m(262), p(1470), m(286), p(1410));
      shape.quadraticCurveTo(m(300), p(1370), m(294), p(1344));
      shape.bezierCurveTo(m(350), p(1345), m(418), p(1320), m(414), p(1215));
      shape.bezierCurveTo(m(408), p(1160), m(378), p(1100), m(384), p(1040));
      shape.bezierCurveTo(m(392), p(990), m(430), p(975), m(440), p(935));
      shape.lineTo(m(502), p(930));
    }
  };
  if (half) {
    shape.moveTo(0, 0);
    shape.lineTo(p(502), 0);
    side(1, true);
    shape.lineTo(0, 0);
  } else {
    shape.moveTo(p(502), 0);
    side(1, true);
    side(-1, false);
    shape.lineTo(-p(502), 0);
    shape.lineTo(p(502), 0);
  }
  return shape;
}

const rect = (x0: number, y0: number, x1: number, y1: number) => new Shape([new Vector2(x0, y0), new Vector2(x1, y0), new Vector2(x1, y1), new Vector2(x0, y1)]);

/** Repeatable noise, so that the fort looks the same on every visit. */
function dice(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function sheet(w: number, h: number, paint: (pen: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d")!);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Brushed plaster over courses of stone, like the painted walls in the rooftop picture. */
const plaster = () => sheet(1024, 1024, (pen) => {
  const roll = dice(41);
  pen.fillStyle = "#b9a9dd";
  pen.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) {
    const x = roll() * 1024, y = roll() * 1024, w = 20 + roll() * 130, h = 5 + roll() * 22;
    pen.fillStyle = ["#cdbdf0", "#a797d0", "#b59fd6", "#9a88c6", "#c9b2df"][Math.floor(roll() * 5)];
    pen.globalAlpha = 0.05 + roll() * 0.13;
    for (const [ox, oy] of [[0, 0], [-1024, 0], [0, -1024]]) {
      pen.beginPath();
      pen.ellipse(x + ox, y + oy, w, h, (roll() - 0.5) * 0.5, 0, 7);
      pen.fill();
    }
  }
  pen.strokeStyle = "#6d58a4";
  pen.lineWidth = 2.5;
  for (let row = 0; row < 8; row++) {
    for (let n = 0; n < 4; n++) {
      if (roll() < 0.42) continue;
      const x = n * 256 + (row % 2) * 128, y = row * 128;
      pen.globalAlpha = 0.16 + roll() * 0.2;
      pen.beginPath();
      pen.moveTo(x + 6, y);
      pen.lineTo(x + 250, y + (roll() - 0.5) * 3);
      if (roll() < 0.6) { pen.moveTo(x + 2, y + 4); pen.lineTo(x + 2, y + 122); }
      pen.stroke();
    }
  }
});

/** The stone path up to the gate. */
const paving = () => sheet(1024, 1024, (pen) => {
  const roll = dice(77);
  pen.fillStyle = "#5a4790";
  pen.fillRect(0, 0, 1024, 1024);
  for (let row = 0; row < 8; row++) {
    for (let n = -1; n < 5; n++) {
      const x = n * 220 + (row % 2) * 110 + 4, y = row * 128 + 4;
      pen.globalAlpha = 1;
      pen.fillStyle = ["#8f7bc4", "#8570bb", "#9a83c8", "#7c69b3"][Math.floor(roll() * 4)];
      pen.beginPath();
      pen.roundRect(x, y, 212, 120, 10);
      pen.fill();
      for (let k = 0; k < 14; k++) {
        pen.globalAlpha = 0.08;
        pen.fillStyle = roll() < 0.5 ? "#c9b2ec" : "#4d3a82";
        pen.beginPath();
        pen.ellipse(x + 20 + roll() * 170, y + 12 + roll() * 96, 12 + roll() * 40, 3 + roll() * 9, 0, 0, 7);
        pen.fill();
      }
    }
  }
});

/** A door leaf: planks, iron bands and brass studs. */
const doorPaint = () => sheet(512, 1536, (pen) => {
  const roll = dice(9);
  for (let n = 0; n < 6; n++) {
    pen.fillStyle = ["#7a1c14", "#6b140d", "#83231a"][n % 3];
    pen.fillRect(n * 86, 0, 84, 1536);
    pen.fillStyle = "#3a0804";
    pen.fillRect(n * 86 + 83, 0, 4, 1536);
    for (let k = 0; k < 60; k++) {
      pen.globalAlpha = 0.12;
      pen.fillStyle = roll() < 0.5 ? "#a63a26" : "#45100a";
      pen.fillRect(n * 86 + roll() * 78, roll() * 1536, 2 + roll() * 3, 60 + roll() * 260);
      pen.globalAlpha = 1;
    }
  }
  for (let y = 90; y < 1536; y += 190) {
    pen.fillStyle = "#4a0c06";
    pen.fillRect(0, y, 512, 62);
    pen.fillStyle = "#f0a93b";
    pen.fillRect(0, y, 512, 5);
    pen.fillRect(0, y + 57, 512, 5);
    for (let x = 43; x < 512; x += 86) {
      const shine = pen.createRadialGradient(x - 6, y + 24, 2, x, y + 31, 20);
      shine.addColorStop(0, "#ffe9b0"); shine.addColorStop(0.45, "#f0a93b"); shine.addColorStop(1, "#8c4a12");
      pen.fillStyle = shine;
      pen.beginPath();
      pen.arc(x, y + 31, 19, 0, 7);
      pen.fill();
    }
  }
});

const marigold = () => sheet(128, 128, (pen) => {
  for (const [count, far, size, color] of [[14, 44, 15, "#d9611a"], [11, 30, 15, "#f0902c"], [8, 16, 13, "#f9b844"]] as const) {
    pen.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const turn = (i / count) * Math.PI * 2;
      pen.beginPath();
      pen.arc(64 + Math.cos(turn) * far, 64 + Math.sin(turn) * far, size, 0, 7);
      pen.fill();
    }
  }
  pen.fillStyle = "#ffd06a";
  pen.beginPath();
  pen.arc(64, 64, 9, 0, 7);
  pen.fill();
});

const glowPaint = () => sheet(128, 128, (pen) => {
  const light = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
  light.addColorStop(0, "rgba(255,236,190,1)"); light.addColorStop(0.18, "rgba(255,190,90,.7)"); light.addColorStop(0.5, "rgba(240,130,50,.2)"); light.addColorStop(1, "rgba(240,110,40,0)");
  pen.fillStyle = light;
  pen.fillRect(0, 0, 128, 128);
});

const shadowPaint = () => sheet(128, 128, (pen) => {
  const dark = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
  dark.addColorStop(0, "rgba(24,10,52,.75)"); dark.addColorStop(0.55, "rgba(24,10,52,.4)"); dark.addColorStop(1, "rgba(24,10,52,0)");
  pen.fillStyle = dark;
  pen.fillRect(0, 0, 128, 128);
});

const petalPaint = () => sheet(64, 64, (pen) => {
  pen.fillStyle = "#fff";
  pen.translate(32, 32);
  pen.rotate(0.6);
  pen.beginPath();
  pen.ellipse(0, 0, 25, 13, 0, 0, 7);
  pen.fill();
});

export function createGateScene(canvas: HTMLCanvasElement, ready: () => void): GateScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  scene.fog = new Fog("#6d3a78", 26, 80);
  const camera = new PerspectiveCamera(42, 1, 0.05, 160);
  const garbage: { dispose(): void }[] = [renderer];
  const keep = <T extends { dispose(): void }>(item: T) => { garbage.push(item); return item; };
  const add = (geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0, to: Object3D = scene) => {
    const mesh = new Mesh(keep(geometry), material);
    mesh.position.set(x, y, z);
    to.add(mesh);
    return mesh;
  };

  // Pictures from the design. The first frame waits for all of them.
  let waiting = 3;
  const loader = new TextureLoader();
  const picture = (name: string) => {
    const texture = keep(loader.load(`/img/${name}.webp`, () => { if (!--waiting) ready(); }, undefined, () => { if (!--waiting) ready(); }));
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  };

  const stone = keep(plaster());
  stone.wrapS = stone.wrapT = RepeatWrapping;
  stone.repeat.set(1 / 6, 1 / 6);
  // Boxes and round towers count their picture from 0 to 1 instead of in metres.
  const wrapped = (x: number, y: number) => {
    const copy = keep(stone.clone());
    copy.repeat.set(x, y);
    return copy;
  };
  const wall = (color: string, map: Texture | null = stone) => keep(new MeshLambertMaterial({ color, map, side: DoubleSide }));
  const violet = wall("#8d78d2"), light = wall("#ab95ea"), deep = wall("#6250a6"), shade = wall("#4a3a88");
  const orange = keep(new MeshBasicMaterial({ color: "#ee7203" }));
  const brass = keep(new MeshLambertMaterial({ color: "#f0a93b", emissive: "#5a2f05" }));
  const lamp = keep(new MeshBasicMaterial({ color: "#ffc25e" }));
  const flower = keep(marigold()), glow = keep(glowPaint());

  // Light: a violet dusk, with warm lamps round the gate.
  scene.add(new HemisphereLight("#d9b8f2", "#54357c", 2.1));
  const lamps = [[-4.4, 4.2, 3.4, 60], [4.4, 4.2, 3.4, 60], [0, 5, -3, 34], [-11, 3, 5, 45], [11, 3, 5, 45], [0, 1.6, 9, 26]].map(([x, y, z, power]) => {
    const bulb = new PointLight("#ffa04d", power, 17, 1.7);
    bulb.position.set(x, y, z);
    scene.add(bulb);
    return { bulb, power };
  });

  // The far end of the passage: writes depth but no colour, so nothing behind it is drawn and Home shows through.
  const hole = add(new ShapeGeometry(arch(), 10), keep(new MeshBasicMaterial({ colorWrite: false })), 0, 0, -DEPTH);
  hole.renderOrder = -10;

  const sky = add(new PlaneGeometry(236, 120), keep(new MeshBasicMaterial({ map: picture("home-sky"), fog: false })), 0, 27, -62);
  sky.renderOrder = -1;

  // Ground and path
  const slabs = keep(paving());
  slabs.wrapS = slabs.wrapT = RepeatWrapping;
  slabs.repeat.set(1.4, 7);
  add(new PlaneGeometry(130, 60).rotateX(-Math.PI / 2), keep(new MeshLambertMaterial({ color: "#5b468f" })), 0, -0.02, 20);
  add(new PlaneGeometry(7, 34).rotateX(-Math.PI / 2), keep(new MeshLambertMaterial({ map: slabs, color: "#c9b6f0" })), 0, 0, 17);
  add(new PlaneGeometry(HALF * 2, DEPTH).rotateX(-Math.PI / 2), keep(new MeshLambertMaterial({ map: slabs, color: "#c9b6f0" })), 0, 0.01, -DEPTH / 2);

  /** A pointed merlon, repeated along the top of a wall. */
  const tooth = new Shape();
  tooth.moveTo(-0.42, 0); tooth.lineTo(0.42, 0); tooth.lineTo(0.42, 0.62); tooth.quadraticCurveTo(0.4, 0.98, 0, 1.18); tooth.quadraticCurveTo(-0.4, 0.98, -0.42, 0.62);
  const merlon = keep(new ExtrudeGeometry(tooth, { depth: 0.42, bevelEnabled: false, curveSegments: 6 }));
  const crest = (spots: Matrix4[], material: Material) => {
    const row = keep(new InstancedMesh(merlon, material, spots.length));
    spots.forEach((spot, i) => row.setMatrixAt(i, spot));
    scene.add(row);
  };
  const along = (from: number, to: number, y: number, z: number, size = 1) => {
    const count = Math.round((to - from) / (1.06 * size));
    const scale = new Matrix4().makeScale(((to - from) / count / 1.06), size, size);
    return Array.from({ length: count }, (_, i) => new Matrix4().makeTranslation(from + ((i + 0.5) * (to - from)) / count, y, z).multiply(scale));
  };

  // The long wall
  for (const side of [-1, 1]) {
    const [a, b] = side < 0 ? [-48, -6] : [6, 48];
    add(new ExtrudeGeometry(rect(a, 0, b, 7.6), { depth: 1.4, bevelEnabled: false }), violet, 0, 0, -2);
    add(new ExtrudeGeometry(rect(a, 0, b, 0.35), { depth: 0.3, bevelEnabled: false }), light, 0, 6.7, -0.65);
    crest(along(a, b, 7.6, -1.05), violet);
    // Small arched niches with a lamp in some of them
    for (let n = 0; n < 6; n++) {
      const x = side * (15.6 + n * 3.1);
      add(new ShapeGeometry(arch(0.24), 6), n % 2 ? lamp : shade, x, 3.4, -0.58);
      add(new ShapeGeometry(ring(0.24, 0.275), 6), light, x, 3.36, -0.57);
    }
  }

  // The gatehouse. The opening is cut out of its face, and the design's arch picture is set round it.
  const block = rect(-7, 0, 7, 11.6);
  block.holes.push(arch());
  add(new ExtrudeGeometry(block, { depth: 1.4, bevelEnabled: false, curveSegments: 14 }), violet, 0, 0, -1.4);
  const tile = keep(new MeshLambertMaterial({ map: picture("arch"), transparent: true, alphaTest: 0.4, emissive: "#ffffff", emissiveIntensity: 0.16 }));
  tile.emissiveMap = tile.map;
  add(new PlaneGeometry(1200 / PX, 1600 / PX), tile, 0, 800 / PX, 0.03);
  for (const s of [-1, 1]) {
    add(new BoxGeometry(0.42, 8.3, 0.4), light, s * 2.98, 4.15, 0.12);
    add(new BoxGeometry(0.6, 0.5, 0.6), brass, s * 2.98, 0.25, 0.14);
    for (const [y, size] of [[1.1, 0.34], [4.55, 0.34]]) {
      add(new ShapeGeometry(arch(size), 8), y > 4 ? lamp : shade, s * 5.05, y, 0.02);
      add(new ExtrudeGeometry(ring(size, size * 1.16), { depth: 0.16, bevelEnabled: false, curveSegments: 8 }), light, s * 5.05, y - 0.1, 0);
    }
  }
  add(new BoxGeometry(14.5, 0.36, 1.1), light, 0, 8.5, 0.1);
  add(new BoxGeometry(14.2, 0.16, 0.8), orange, 0, 8.24, 0.1);
  for (let n = -4; n <= 4; n++) {
    add(new ShapeGeometry(arch(0.2), 8), n % 3 === 0 ? shade : lamp, n * 1.42, 9.2, 0.02);
    add(new ExtrudeGeometry(ring(0.2, 0.24), { depth: 0.12, bevelEnabled: false, curveSegments: 8 }), light, n * 1.42, 9.12, 0);
  }
  add(new BoxGeometry(14.9, 0.4, 1.9), light, 0, 11.5, -0.5);
  crest(along(-7.3, 7.3, 11.7, 0), light);

  /** A chhatri: four pillars under a dome with a brass finial. */
  const chhatri = (x: number, y: number, z: number, size: number) => {
    const hut = new Group();
    hut.position.set(x, y, z);
    hut.scale.setScalar(size);
    scene.add(hut);
    const plain = violet, pale = light;
    add(new CylinderGeometry(1.35, 1.35, 0.22, 24), pale, 0, 0.11, 0, hut);
    for (let n = 0; n < 6; n++) add(new CylinderGeometry(0.1, 0.12, 1.7, 8), pale, Math.cos((n / 6) * 6.283) * 1.02, 1.05, Math.sin((n / 6) * 6.283) * 1.02, hut);
    add(new CylinderGeometry(1.18, 1.62, 0.26, 28), pale, 0, 1.98, 0, hut);
    const curve = [[1.16, 0], [1.24, 0.3], [1.12, 0.72], [0.8, 1.1], [0.38, 1.38], [0.12, 1.55], [0.05, 1.7]].map(([r, h]) => new Vector2(r, h));
    add(new LatheGeometry(curve, 30), plain, 0, 2.08, 0, hut);
    add(new SphereGeometry(0.16, 12, 10), brass, 0, 3.86, 0, hut);
    add(new CylinderGeometry(0.012, 0.06, 0.6, 8), brass, 0, 4.2, 0, hut);
    shine(0, 1.1, 0, 2.6, 0.75, hut);
  };

  // Lamps that breathe a little
  const flames: { sprite: Sprite; size: number; beat: number }[] = [];
  function shine(x: number, y: number, z: number, size: number, strength: number, to: Object3D = scene) {
    const sprite = new Sprite(keep(new SpriteMaterial({ map: glow, blending: AdditiveBlending, depthWrite: false, opacity: strength, fog: false })));
    sprite.position.set(x, y, z);
    sprite.scale.setScalar(size);
    to.add(sprite);
    flames.push({ sprite, size, beat: flames.length * 1.7 });
  }

  // Round towers either side
  const coat = keep(new MeshLambertMaterial({ map: wrapped(3, 2.2), color: "#8d78d2" }));
  for (const s of [-1, 1]) {
    const x = s * 10.2, z = -0.6;
    add(new CylinderGeometry(2.7, 3.25, 11.4, 40, 1), coat, x, 5.7, z);
    for (const y of [3.3, 8.1]) add(new CylinderGeometry(2.98 - (y - 3.3) * 0.045, 3.12 - (y - 3.3) * 0.045, 0.3, 40), light, x, y, z);
    add(new CylinderGeometry(3.25, 2.75, 0.7, 40), light, x, 11.7, z);
    crest(Array.from({ length: 16 }, (_, i) => {
      const turn = (i / 16) * Math.PI * 2;
      return new Matrix4().makeRotationY(turn).setPosition(x + Math.sin(turn) * 2.8, 12.05, z + Math.cos(turn) * 2.8);
    }), light);
    for (const [turn, lit] of [[-0.62, 0], [0, 1], [0.62, 0]]) {
      const window = add(new ShapeGeometry(arch(0.22), 8), lit ? lamp : shade, x + Math.sin(turn) * 3.02, 5.2, z + Math.cos(turn) * 3.02);
      window.rotation.y = turn;
      const frame = add(new ShapeGeometry(ring(0.22, 0.265), 8), light, x + Math.sin(turn) * 3.04, 5.12, z + Math.cos(turn) * 3.04);
      frame.rotation.y = turn;
    }
    chhatri(x, 12.1, z, 1.15);
    chhatri(s * 5.3, 11.7, -0.6, 0.82);
  }
  chhatri(0, 11.7, -0.7, 1.12);

  // The passage: walls that follow the arch, with orange-edged ribs
  const edge = arch().getPoints(14).map((point) => [point.x, point.y]);
  const corners: number[] = [], spots: number[] = [];
  let run = 0;
  for (let i = 0; i < edge.length - 1; i++) {
    const [ax, ay] = edge[i], [bx, by] = edge[i + 1];
    if (ay < 0.01 && by < 0.01) continue;
    corners.push(ax, ay, FACE, bx, by, FACE, bx, by, -DEPTH, ax, ay, FACE, bx, by, -DEPTH, ax, ay, -DEPTH);
    const next = run + Math.hypot(bx - ax, by - ay);
    spots.push(0, run, 0, next, DEPTH, next, 0, run, DEPTH, next, DEPTH, run);
    run = next;
  }
  const tunnel = new BufferGeometry();
  tunnel.setAttribute("position", new Float32BufferAttribute(corners, 3));
  tunnel.setAttribute("uv", new Float32BufferAttribute(spots, 2));
  tunnel.computeVertexNormals();
  add(tunnel, deep);
  for (const [z, size] of [[-3.6, 0.93], [-5.2, 0.9], [-DEPTH + 0.05, 0.87]]) {
    const rib = rect(-HALF - 0.2, 0, HALF + 0.2, 1600 / PX + 0.2);
    rib.holes.push(arch(size));
    add(new ExtrudeGeometry(rib, { depth: 0.32, bevelEnabled: false, curveSegments: 12 }), violet, 0, 0, z);
    add(new ShapeGeometry(ring(size, size + 0.022), 14), orange, 0, 0, z + 0.33);
  }
  shine(0, 5.3, -4.5, 3, 0.5);

  // The doors
  const wood = keep(new MeshLambertMaterial({ map: keep(doorPaint()), side: DoubleSide, emissive: "#3a0a04" }));
  const leaf = keep(new ExtrudeGeometry(arch(0.995, true), { depth: 0.16, bevelEnabled: false, curveSegments: 12 }));
  const uv = leaf.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / HALF, uv.getY(i) / (1600 / PX));
  const doors = [-1, 1].map((s) => {
    const hinge = new Group();
    hinge.position.set(s * HALF, 0, -0.55);
    scene.add(hinge);
    const door = new Mesh(leaf, wood);
    door.scale.x = s;
    door.position.x = -s * HALF;
    hinge.add(door);
    const pull = new Mesh(knocker, brass);
    pull.position.set(-s * (HALF - 0.42), 2.9, 0.2);
    hinge.add(pull);
    return { hinge, s };
  });

  // Light through the crack between the doors, and across the path once they open
  const beam = keep(new MeshBasicMaterial({ map: glow, blending: AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
  const crack = add(new PlaneGeometry(0.9, 11), beam, 0, 3.4, -0.3);
  const spill = keep(new MeshBasicMaterial({ map: glow, blending: AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 }));
  add(new PlaneGeometry(9, 22).rotateX(-Math.PI / 2), spill, 0, 0.04, 3);

  // Marigold strings
  const bloom = keep(new MeshBasicMaterial({ map: flower, alphaTest: 0.5, side: DoubleSide }));
  const petalShape = keep(new PlaneGeometry(0.4, 0.4));
  const strings: { group: Group; beat: number }[] = [];
  const string = (points: [number, number][], x: number, y: number, z: number, size = 1) => {
    const group = new Group();
    group.position.set(x, y, z);
    const row = keep(new InstancedMesh(petalShape, bloom, points.length));
    const roll = dice(points.length + 3), turn = new Quaternion(), axis = new Vector3(0, 0, 1);
    points.forEach(([px, py], i) => {
      const scale = size * (0.88 + roll() * 0.28);
      row.setMatrixAt(i, new Matrix4().compose(new Vector3(px, py, (i % 3) * 0.02), turn.setFromAxisAngle(axis, roll() * 6), new Vector3(scale, scale, 1)));
    });
    group.add(row);
    scene.add(group);
    strings.push({ group, beat: strings.length * 0.9 });
  };
  const swag = (width: number, drop: number) => {
    const count = Math.round(width / 0.235);
    return Array.from({ length: count + 1 }, (_, i): [number, number] => [(i / count - 0.5) * width, -4 * drop * (i / count) * (1 - i / count)]);
  };
  const strand = (length: number) => Array.from({ length: Math.round(length / 0.25) }, (_, i): [number, number] => [0, -i * 0.25]);
  for (let n = -2; n <= 2; n++) string(swag(2.8, 0.75), n * 2.8, 8.2, 0.72);
  for (const s of [-1, 1]) {
    for (const [x, length] of [[7, 4.2], [4.2, 3.2], [3.45, 5.4]]) string(strand(length), s * x, 8.1, 0.74);
    string(swag(3.6, 0.9), s * 10.2, 8, 2.75, 1.05);
  }
  string(swag(4.3, 0.85), 0, 6.4, 0.34, 0.85);

  // Elephants in their procession, and a line of lamps up the path
  const elephant = keep(new MeshLambertMaterial({ map: picture("elephant"), transparent: true, alphaTest: 0.05, side: DoubleSide, emissive: "#ffffff", emissiveIntensity: 0.4 }));
  elephant.emissiveMap = elephant.map;
  const gloom = keep(new MeshBasicMaterial({ map: keep(shadowPaint()), transparent: true, depthWrite: false }));
  for (const s of [-1, 1]) {
    const beast = add(new PlaneGeometry(6, 4.26), elephant, s * 6.5, 2.05, 3.6);
    beast.scale.x = s < 0 ? 1 : -1;
    beast.renderOrder = 2;
    add(new PlaneGeometry(8.4, 3.4).rotateX(-Math.PI / 2), gloom, s * 6.5, 0.02, 3.6);
    for (let n = 0; n < 7; n++) {
      const z = 3 + n * 3;
      add(new CylinderGeometry(0.2, 0.11, 0.14, 14), brass, s * 3.75, 0.07, z);
      shine(s * 3.75, 0.32, z, 1.25, 0.95);
    }
  }


  // Petals in the air
  const cloud = keep(new BufferGeometry());
  const roll = dice(5), places: number[] = [], tints: number[] = [];
  const palette = ["#f0a93b", "#f6c667", "#d12855", "#e8743b"].map((color) => new Color(color));
  for (let i = 0; i < 90; i++) {
    places.push((roll() - 0.5) * 26, roll() * 14, -1 + roll() * 24);
    palette[i % 4].toArray(tints, i * 3);
  }
  cloud.setAttribute("position", new Float32BufferAttribute(places.slice(), 3));
  cloud.setAttribute("color", new Float32BufferAttribute(tints, 3));
  const petals = new Points(cloud, keep(new PointsMaterial({ map: keep(petalPaint()), size: 0.24, vertexColors: true, transparent: true, alphaTest: 0.3, depthWrite: false })));
  petals.frustumCulled = false;
  scene.add(petals);

  const drift = cloud.getAttribute("position");

  return {
    draw(walk, seconds, x, y) {
      const open = smooth(0.04, 0.36, walk);
      const near = smooth(0.0, 1, walk) * 0.55 + walk * 0.45;
      const z = START + (END - START) * near;
      const inside = smooth(0.35, 0.8, walk);
      camera.position.set(x * 0.7 * (1 - inside), 2.7 + inside * 0.9 - y * 0.25 * (1 - inside), z);
      // The gaze starts on the whole fort and settles on the middle of the arch.
      const gaze = 5.5 + (3.5 - 5.5) * smooth(0, 0.45, walk) + inside * 0.1;
      camera.lookAt(x * 0.25 * (1 - inside), gaze, z - START);
      for (const { hinge, s } of doors) hinge.rotation.y = s * -1.62 * open;
      crack.scale.x = 1 + open * 7;
      beam.opacity = (0.75 + Math.sin(seconds * 2.1) * 0.12) * (1 - smooth(0.2, 0.6, open));
      spill.opacity = open * 0.55 * (1 - inside);
      for (const { sprite, size, beat } of flames) sprite.scale.setScalar(size * (1 + Math.sin(seconds * 3.1 + beat) * 0.05 + Math.sin(seconds * 7.3 + beat * 2) * 0.03));
      lamps.forEach(({ bulb, power }, i) => { bulb.intensity = power * (1 + Math.sin(seconds * 2.7 + i * 2) * 0.06); });
      for (const { group, beat } of strings) group.rotation.z = Math.sin(seconds * 0.9 + beat) * 0.018;
      for (let i = 0; i < drift.count; i++) {
        drift.setXYZ(i, places[i * 3] + Math.sin(seconds * 0.6 + i) * 0.5, (((places[i * 3 + 1] - seconds * (0.35 + (i % 5) * 0.07)) % 14) + 14) % 14, places[i * 3 + 2]);
      }
      drift.needsUpdate = true;
      renderer.render(scene, camera);
      const away = Math.max(0.05, z + DEPTH);
      return (1600 / PX) * 0.87 / (2 * away * Math.tan((camera.fov * Math.PI) / 360));
    },
    resize(width, height, density) {
      renderer.setPixelRatio(density);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // On a phone held upright the view is taller, so that the gate and both elephants stay in it.
      camera.fov = camera.aspect < 1 ? 58 : 42;
      camera.updateProjectionMatrix();

    },
    dispose() {
      garbage.reverse().forEach((item) => item.dispose());
    },
  };
}

/** The band between two sizes of the arch. */
function ring(inner: number, outer: number) {
  const band = arch(outer);
  band.holes.push(arch(inner));
  return band;
}

const knocker = new SphereGeometry(0.13, 12, 10);
