/** The signed distance field of the excavation: negative in open air, positive in rock. */
import { createNoise3D } from "simplex-noise";
const levelId = process.env.MINE_LEVEL ?? "L1";
const layout = await import(`../../src/mine/prototype/layout${levelId === "L1" ? "" : `-${levelId.toLowerCase()}`}.ts`);
const { CHAMBER, DRIVES, SHAFT, STATION } = layout;
type Vec2 = readonly [number, number];

/** Small seeded random generator, so every build produces the same rock. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const noise = createNoise3D(mulberry32(1907));

/** Distance blend that rounds the corner where two excavations meet. */
function smin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/** Distance to a path, plus how far along the path the nearest point is. */
function alongPath(x: number, z: number, points: readonly Vec2[]) {
  let best = Infinity;
  let along = 0;
  let travelled = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const dx = points[i + 1][0] - ax;
    const dz = points[i + 1][1] - az;
    const len = Math.hypot(dx, dz);
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (len * len)));
    const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < best) {
      best = d;
      along = travelled + t * len;
    }
    travelled += len;
  }
  return { distance: best, along };
}

/** Signed distance to a closed polygon in plan view. */
function polygon(x: number, z: number, pts: readonly Vec2[]) {
  let d = Infinity;
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, az] = pts[j];
    const [bx, bz] = pts[i];
    const dx = bx - ax;
    const dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t));
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
  }
  return inside ? -d : d;
}

/** A polygon extruded upwards, with a rounded edge where wall meets roof. */
function room(x: number, y: number, z: number, outline: readonly Vec2[], height: number) {
  const r = 1.6;
  const a = polygon(x, z, outline) + r;
  const b = y - height + r;
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r;
}

/** Excavation before roughening. Also returns position along the nearest drive. */
function smoothVoid(x: number, y: number, z: number) {
  let v = Infinity;
  let along = 0;
  let nearest = Infinity;
  for (const drive of DRIVES) {
    const p = alongPath(x, z, drive.points);
    const rise = drive.apex - drive.wall;
    const d =
      y <= drive.wall
        ? p.distance - drive.halfWidth
        : (Math.hypot(p.distance / drive.halfWidth, (y - drive.wall) / rise) - 1) *
          Math.min(drive.halfWidth, rise);
    if (d < nearest) {
      nearest = d;
      along = p.along;
    }
    v = smin(v, d, 1.4);
  }
  v = smin(v, room(x, y, z, CHAMBER.outline, CHAMBER.height), 1.6);
  v = smin(v, room(x, y, z, STATION.outline, STATION.height), 1.2);
  return { v, along };
}

/**
 * Broken-rock displacement. Space is split into irregular blocks, each with its own tilted
 * face, which gives flat facets and ledges instead of rounded lumps.
 */
const jitter = mulberry32(42);
const TABLE = Float32Array.from({ length: 4096 }, () => jitter() * 2 - 1);
const rand = (i: number, j: number, k: number, n: number) =>
  TABLE[(Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791) ^ n) & 4095];

function blocks(x: number, y: number, z: number, size: number) {
  // Tilted bedding planes: blocks are longer than they are tall.
  const px = x / size;
  const py = ((y + x * 0.18) / size) * 1.7;
  const pz = z / size;
  const ix = Math.floor(px);
  const iy = Math.floor(py);
  const iz = Math.floor(pz);
  let sum = 0;
  let total = 0;
  for (let i = ix - 1; i <= ix + 1; i++)
    for (let j = iy - 1; j <= iy + 1; j++)
      for (let k = iz - 1; k <= iz + 1; k++) {
        const dx = px - (i + 0.5 + rand(i, j, k, 1) * 0.45);
        const dy = py - (j + 0.5 + rand(i, j, k, 2) * 0.45);
        const dz = pz - (k + 0.5 + rand(i, j, k, 3) * 0.45);
        const w = Math.exp(-14 * (dx * dx + dy * dy + dz * dz));
        sum +=
          w *
          (rand(i, j, k, 4) +
            dx * rand(i, j, k, 5) +
            dy * rand(i, j, k, 6) +
            dz * rand(i, j, k, 7));
        total += w;
      }
  return sum / total;
}

export function voidDistance(x: number, y: number, z: number) {
  const base = smoothVoid(x, y, z);
  const along = base.along;
  let v = base.v;
  const shaftRadial = Math.hypot(x - SHAFT.center[0], z - SHAFT.center[1]) - SHAFT.radius;
  const shaft = Math.max(shaftRadial, SHAFT.bottom - y);
  // Far from any face the detail cannot change the sign, so skip it.
  if (Math.min(v, shaft) > 1.4) return Math.min(v, shaft);

  const round = (((along / 3) % 1) + 1) % 1; // one blast round every 3 m
  v +=
    blocks(x, y, z, 1.5) * 0.3 +
    blocks(x + 31, y, z - 17, 0.6) * 0.1 +
    noise(x * 0.22, y * 0.22, z * 0.22) * 0.25 +
    noise(x * 2.4, y * 2.4, z * 2.4) * 0.035 -
    round * 0.16;

  // Rock pillar left standing in the chamber.
  const [cx, cz] = CHAMBER.pillar.center;
  const pillar =
    Math.hypot(x - cx, z - cz) -
    CHAMBER.pillar.radius -
    blocks(x, y, z, 1.1) * 0.35 -
    Math.abs(y - 3) * 0.12;
  v = Math.max(v, -pillar);

  // Flat trafficked floor with two wheel ruts along the main drive.
  const ruts = Math.abs(z) < 3 ? Math.exp(-(((Math.abs(z) - 0.95) / 0.22) ** 2)) * 0.09 : 0;
  const floor = noise(x * 0.7, 0, z * 0.7) * 0.06 + noise(x * 3, 5, z * 3) * 0.025 - ruts;
  v = Math.max(v, floor - y);

  // The shaft is added after the floor, so it can continue below the level.
  const lining = shaft + blocks(x, y * 0.6, z, 0.9) * 0.14;
  return smin(v, lining, 0.5);
}
