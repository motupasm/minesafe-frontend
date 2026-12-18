/** Builds public/mine/prototype.glb from src/mine/prototype/layout.ts. Run: npm run mine:build */
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { Document, NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { meshopt } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
const levelId = process.env.MINE_LEVEL ?? "L1";
const layout = await import(`../../src/mine/prototype/layout${levelId === "L1" ? "" : `-${levelId.toLowerCase()}`}.ts`);
const { CUT_HEIGHT, DOMAIN, PROTO_SENSORS, PROTO_VENT, VIEWPOINTS, ROCK_OUTLINE, SHAFT } = layout;
type Vec3 = readonly [number, number, number];
import { noise, voidDistance } from "./field.ts";
import { surfaceNets, type Grid } from "./surface-nets.ts";

const CELL = Number(process.env.MINE_CELL ?? 0.25); // metres; smaller = more detail
const variant = process.env.MINE_VARIANT === "mobile" ? "-mobile" : "";
const OUT = `public/mine/${levelId === "L1" ? "prototype" : `prototype-${levelId.toLowerCase()}`}${variant}.glb`;
const started = Date.now();

const [nx, ny, nz] = [0, 1, 2].map((i) => Math.round((DOMAIN.max[i] - DOMAIN.min[i]) / CELL) + 1);
const grid: Grid = { nx, ny, nz, cell: CELL, origin: [...DOMAIN.min] };

// Check that everything placed in the layout is in open air before building.
const mustBeOpen: [string, Vec3][] = [
  ...(PROTO_SENSORS as { label: string; position: Vec3 }[]).map(
    (s: { label: string; position: Vec3 }) => [s.label, s.position] as [string, Vec3],
  ),
  ...Object.values(VIEWPOINTS as Record<string, { label: string; position: Vec3 }>).map(
    (v: { label: string; position: Vec3 }) => [`${v.label} camera`, v.position] as [string, Vec3],
  ),
];
for (let i = 0; i < PROTO_VENT.length - 1; i++)
  for (let t = 0; t <= 1; t += 0.05) {
    const p = [0, 1, 2].map(
      (a) => PROTO_VENT[i][a] + (PROTO_VENT[i + 1][a] - PROTO_VENT[i][a]) * t,
    );
    mustBeOpen.push([`ventilation segment ${i}`, p as unknown as Vec3]);
  }
const buried = mustBeOpen.filter(([, p]) => voidDistance(...p) > -0.15);
if (buried.length) {
  const names = [...new Set(buried.map(([name]) => name))].join(", ");
  throw new Error(`These are inside or touching rock: ${names}`);
}

console.log(`Sampling ${((nx * ny * nz) / 1e6).toFixed(1)}M points...`);
const air = new Float32Array(nx * ny * nz);
for (let z = 0, i = 0; z < nz; z++)
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++, i++)
      air[i] = voidDistance(
        DOMAIN.min[0] + x * CELL,
        DOMAIN.min[1] + y * CELL,
        DOMAIN.min[2] + z * CELL,
      );

/** Turn the air field into a rock solid (negative = rock), closed at the domain boundary. */
// The outer rock mass follows an irregular surveyed-style footprint, not a rectangular box.
function pointInPolygon(x: number, z: number, points: readonly (readonly [number, number])[]) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, zi] = points[i];
    const [xj, zj] = points[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
const footprint = new Uint8Array(nx * nz);
for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
  footprint[x + nx * z] = pointInPolygon(DOMAIN.min[0] + x * CELL, DOMAIN.min[2] + z * CELL, ROCK_OUTLINE) ? 1 : 0;
}
function solid(limit: (rock: number, v: number, y: number) => number) {
  const out = new Float32Array(air.length);
  for (let z = 0, i = 0; z < nz; z++)
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++, i++) {
        const verticalEdge = y === 0 || y === ny - 1;
        const outsideRockMass = footprint[x + nx * z] === 0;
        const worldX = DOMAIN.min[0] + x * CELL;
        const worldZ = DOMAIN.min[2] + z * CELL;
        const shaftOpening = Math.hypot(worldX - SHAFT.center[0], worldZ - SHAFT.center[1]) < SHAFT.radius - CELL;
        out[i] = outsideRockMass || (verticalEdge && !shaftOpening)
          ? CELL / 2
          : verticalEdge ? -CELL / 2 : limit(-air[i], air[i], DOMAIN.min[1] + y * CELL);
      }
  return out;
}

function sample(x: number, y: number, z: number) {
  const gx = Math.max(0, Math.min(nx - 1, Math.round((x - DOMAIN.min[0]) / CELL)));
  const gy = Math.max(0, Math.min(ny - 1, Math.round((y - DOMAIN.min[1]) / CELL)));
  const gz = Math.max(0, Math.min(nz - 1, Math.round((z - DOMAIN.min[2]) / CELL)));
  return air[gx + nx * (gy + ny * gz)];
}

/** Smooth normals plus a vertex colour: rock variation and corner darkening. */
function shade(positions: Float32Array, indices: Uint32Array, cut: number) {
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3];
    const e = [0, 1, 2].map((k) => positions[b + k] - positions[a + k]);
    const f = [0, 1, 2].map((k) => positions[c + k] - positions[a + k]);
    const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) normals[v + k] += n[k];
  }
  const colors = new Float32Array(positions.length);
  for (let v = 0; v < positions.length; v += 3) {
    const len = Math.hypot(normals[v], normals[v + 1], normals[v + 2]) || 1;
    for (let k = 0; k < 3; k++) normals[v + k] /= len;
    const [x, y, z] = [positions[v], positions[v + 1], positions[v + 2]];
    let rgb: number[];
    if (y > cut - CELL && normals[v + 1] > 0.9) {
      rgb = [0.035, 0.033, 0.031]; // sliced face of the overview block
    } else {
      let open = 0;
      for (const d of [0.3, 0.7, 1.4])
        open +=
          Math.max(
            0,
            Math.min(
              1,
              -sample(x + normals[v] * d, y + normals[v + 1] * d, z + normals[v + 2] * d) / d,
            ),
          ) / 3;
      const floor = y < 0.25 && normals[v + 1] > 0.8;
      // Layered bedding planes, broad mineral variation and fine fractured-rock mottling.
      // These are baked into vertex colours so the mine stays lightweight on integrated GPUs.
      const broad = noise(x * 0.075, y * 0.11, z * 0.075);
      const strataWarp = noise(x * 0.035, y * 0.08, z * 0.035) * 0.85;
      const strata = Math.sin((y + x * 0.13 + z * 0.045 + strataWarp) * 2.25);
      const fine = noise(x * 0.72, y * 0.9, z * 0.72);
      const micro = noise(x * 2.1, y * 2.4, z * 2.1);
      const fractureField = noise(x * 0.34 + 7, y * 0.48, z * 0.34 - 11);
      const fracture = Math.pow(Math.max(0, fractureField - 0.48) / 0.52, 5);
      const base = floor ? [0.19, 0.16, 0.13] : [0.34, 0.32, 0.29];
      const layerTone = 1 + broad * 0.24 + strata * 0.075 + fine * 0.065 + micro * 0.025 - fracture * 0.2;
      // Fade the shaft towards black below the level so its depth is readable.
      const depth = Math.max(0.04, Math.min(1, 1 + y / 4));
      const k = (0.3 + 0.7 * open) * layerTone * depth;
      rgb = base.map((c, channel) => c * k * (channel === 0 ? 1.03 : channel === 2 ? 0.96 : 1));
    }
    colors.set(rgb, v);
  }
  return { normals, colors };
}

const document = new Document();
const buffer = document.createBuffer();
const scene = document.createScene();
const material = document.createMaterial("rock").setRoughnessFactor(0.95).setMetallicFactor(0);

const meshes: [string, Float32Array, number][] = [
  // Sliced open, for the overview camera.
  ["cutaway", solid((rock, _v, y) => Math.max(rock, y - CUT_HEIGHT)), CUT_HEIGHT],
  // A 1.2 m rock shell with its roof, for viewing from inside.
  ["enclosed", solid((rock, v) => Math.max(rock, v - 1.2)), Infinity],
];

for (const [name, values, cut] of meshes) {
  const { positions, indices } = surfaceNets(values, grid);
  const { normals, colors } = shade(positions, indices, cut);
  const uvs = new Float32Array((positions.length / 3) * 2);
  for (let vertex = 0; vertex < positions.length / 3; vertex++) {
    const x = positions[vertex * 3];
    const y = positions[vertex * 3 + 1];
    const z = positions[vertex * 3 + 2];
    // World-space blended projection keeps texture scale consistent around irregular surfaces.
    uvs[vertex * 2] = x * 0.16 + z * 0.075;
    uvs[vertex * 2 + 1] = y * 0.16 + z * 0.045;
  }
  const attribute = (type: "VEC3" | "VEC2" | "SCALAR", array: Float32Array | Uint32Array) =>
    document.createAccessor().setType(type).setArray(array).setBuffer(buffer);
  const primitive = document
    .createPrimitive()
    .setAttribute("POSITION", attribute("VEC3", positions))
    .setAttribute("NORMAL", attribute("VEC3", normals))
    .setAttribute("COLOR_0", attribute("VEC3", colors))
    .setAttribute("TEXCOORD_0", attribute("VEC2", uvs))
    .setIndices(attribute("SCALAR", indices))
    .setMaterial(material);
  scene.addChild(
    document.createNode(name).setMesh(document.createMesh(name).addPrimitive(primitive)),
  );
  console.log(`${name}: ${(indices.length / 3).toLocaleString("en")} triangles`);
}

await MeshoptEncoder.ready;
await document.transform(
  meshopt({ encoder: MeshoptEncoder, level: "medium", quantizePosition: 16 }),
);
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
mkdirSync("public/mine", { recursive: true });
writeFileSync(OUT, await io.writeBinary(document));
console.log(
  `Wrote ${OUT}: ${(statSync(OUT).size / 1e6).toFixed(1)} MB in ${((Date.now() - started) / 1000).toFixed(0)} s`,
);
