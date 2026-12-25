import { BufferAttribute, BufferGeometry, MathUtils, ShapeUtils, Vector2 } from "three";
import type { Point } from "@/content/campus-plan";

/** Shapes for the campus map: areas, ways and blocks built from flat outlines, and the way-finder. */

export const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export function inside([x, z]: Point, area: Point[]) {
  let odd = false;
  for (let i = 0, j = area.length - 1; i < area.length; j = i++) {
    const [ax, az] = area[i], [bx, bz] = area[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd;
  }
  return odd;
}

/** How far a point is from a line of points. */
export function distanceTo([x, z]: Point, way: Point[], closed = false) {
  let best = Infinity;
  for (let i = closed ? 0 : 1; i < way.length; i++) {
    const [ax, az] = way[(i || way.length) - 1], [bx, bz] = way[i];
    const dx = bx - ax, dz = bz - az;
    const t = MathUtils.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}

/** The same outline, always drawn in one direction, so that walls face out. */
const ordered = (area: Point[]) => (ShapeUtils.area(area.map(([x, z]) => new Vector2(x, z))) > 0 ? area : [...area].reverse());
const triangles = (area: Point[]) => ShapeUtils.triangulateShape(area.map(([x, z]) => new Vector2(x, z)), []);

/** Moves every side of an outline outwards by `by`, or inwards when it is negative. */
export function offset(area: Point[], by: number): Point[] {
  const points = ordered(area);
  return points.map((at, i) => {
    const before = points[(i + points.length - 1) % points.length], after = points[(i + 1) % points.length];
    const out = (a: Point, b: Point) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
    const n = out(before, at), m = out(at, after);
    const stretch = by / Math.max(0.35, 1 + n[0] * m[0] + n[1] * m[1]);
    return [at[0] + (n[0] + m[0]) * stretch, at[1] + (n[1] + m[1]) * stretch];
  });
}

/** Part of a ring around `centre`. Angles are in degrees, from east towards south. */
export function sector([x, z]: Point, inner: number, outer: number, from: number, to: number): Point[] {
  const arc = (r: number) => Array.from({ length: 25 }, (_, i): Point => { const a = MathUtils.degToRad(from + ((to - from) * i) / 24); return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
  return inner > 0 ? [...arc(outer), ...arc(inner).reverse()] : [[x, z], ...arc(outer)];
}

/** Things painted flat on the ground, gathered into one shape. */
export class Flat {
  private spots: number[] = [];
  constructor(private height: number) {}
  private triangle(a: Point, b: Point, c: Point) {
    const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
    for (const [x, z] of up ? [a, b, c] : [a, c, b]) this.spots.push(x, this.height, z);
  }
  area(area: Point[]) {
    for (const [a, b, c] of triangles(area)) this.triangle(area[a], area[b], area[c]);
  }
  /** A line of the given width, with round corners and ends. */
  way(way: Point[], wide: number) {
    const r = wide / 2;
    way.forEach((at, i) => {
      const round = Array.from({ length: 12 }, (_, k): Point => [at[0] + Math.cos((k * Math.PI) / 6) * r, at[1] + Math.sin((k * Math.PI) / 6) * r]);
      round.forEach((edge, k) => this.triangle(at, edge, round[(k + 1) % 12]));
      if (!i) return;
      const from = way[i - 1], length = Math.hypot(at[0] - from[0], at[1] - from[1]) || 1;
      const x = (-(at[1] - from[1]) / length) * r, z = ((at[0] - from[0]) / length) * r;
      const a: Point = [from[0] + x, from[1] + z], b: Point = [at[0] + x, at[1] + z], c: Point = [at[0] - x, at[1] - z], d: Point = [from[0] - x, from[1] - z];
      this.triangle(a, b, c);
      this.triangle(a, c, d);
    });
  }
  geometry() {
    const geometry = new BufferGeometry(), normals = new Float32Array(this.spots.length);
    for (let i = 1; i < normals.length; i += 3) normals[i] = 1;
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(this.spots), 3));
    geometry.setAttribute("normal", new BufferAttribute(normals, 3));
    return geometry;
  }
}

/** An outline pulled up from `bottom` to `top`. The walls use the first material and the roof the second. */
export function block(area: Point[], bottom: number, top: number) {
  const points = ordered(area), position: number[] = [], normal: number[] = [], uv: number[] = [];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 1e-4) return;
    const nx = (b[1] - a[1]) / length, nz = -(b[0] - a[0]) / length;
    // Each wall starts at a corner of the pattern, in map units. `wallUv` scales it.
    for (const [at, y, u] of [[a, bottom, 0], [a, top, 0], [b, top, length], [a, bottom, 0], [b, top, length], [b, bottom, length]] as [Point, number, number][]) {
      position.push(at[0], y, at[1]); normal.push(nx, 0, nz); uv.push(u, y - bottom);
    }
  });
  const sides = position.length / 3;
  for (const [a, b, c] of triangles(points)) {
    const [p, q, r] = [points[a], points[b], points[c]];
    const up = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0;
    for (const at of up ? [p, q, r] : [p, r, q]) { position.push(at[0], top, at[1]); normal.push(0, 1, 0); uv.push(0, 0); }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  geometry.addGroup(0, sides, 0);
  geometry.addGroup(sides, position.length / 3 - sides, 1);
  return geometry;
}

/** Sets how much wall one repeat of the window pattern covers. */
export function wallUv(geometry: BufferGeometry, wide: number, high: number) {
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / wide, uv.getY(i) / high);
  return geometry;
}

/** Finds the shortest way along the given ways. The ends step off to the nearest one. */
export function router(ways: Point[][]) {
  const nodes: Point[] = [], links: [number, number][][] = [], owner: number[] = [];
  const link = (a: number, b: number, cost = 1) => {
    const far = Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]) * cost;
    links[a].push([b, far]);
    links[b].push([a, far]);
  };
  ways.forEach((way, index) => way.forEach((at, i) => {
    const from = way[Math.max(0, i - 1)], parts = i ? Math.max(1, Math.ceil(Math.hypot(at[0] - from[0], at[1] - from[1]) / 0.35)) : 1;
    for (let k = 1; k <= parts; k++) {
      nodes.push(mix(from, at, k / parts));
      links.push([]);
      owner.push(index);
      if (i || k > 1) link(nodes.length - 2, nodes.length - 1);
    }
  }));
  // Ways that touch are joined. A step across costs a little more, so that nobody zigzags.
  for (let a = 0; a < nodes.length; a++) for (let b = 0; b < a; b++) if (owner[a] !== owner[b] || a - b > 3) {
    if (Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]) < 0.5) link(a, b, 1.5);
  }
  const nearest = (to: Point) => nodes.reduce((best, at, i) => (Math.hypot(at[0] - to[0], at[1] - to[1]) < Math.hypot(nodes[best][0] - to[0], nodes[best][1] - to[1]) ? i : best), 0);
  return (from: Point, to: Point): Point[] => {
    const start = nearest(from), end = nearest(to);
    const far = nodes.map(() => Infinity), back = nodes.map(() => -1), open = new Set([start]);
    far[start] = 0;
    while (open.size) {
      let at = -1;
      for (const node of open) if (at < 0 || far[node] < far[at]) at = node;
      open.delete(at);
      if (at === end) break;
      for (const [next, cost] of links[at]) if (far[at] + cost < far[next]) { far[next] = far[at] + cost; back[next] = at; open.add(next); }
    }
    const trail: Point[] = [];
    for (let at = end; at >= 0; at = back[at]) trail.unshift(nodes[at]);
    const last = trail[trail.length - 1];
    if (Math.hypot(last[0] - to[0], last[1] - to[1]) > 0.05) trail.push(to);
    return trail;
  };
}
