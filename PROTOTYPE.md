# Carved mine prototype (steps 1 and 2)

The carved-rock prototype is currently one authored excavation layout: crosscut junction, mining chamber with pillar, and shaft station. In the prototype viewer, that layout is reused as a navigable visual template across all three levels with distinct orientation/scale transforms and level-specific selectable zone/sensor identities. The other levels are not yet independently surveyed or authored geometry.
No textures, baked lighting or infrastructure yet.

## Run

Needs Node.js 22.6 or newer (`node -v`).

    npm install
    npm run dev

- Prototype: http://localhost:8080/?scene=prototype
- Existing map: http://localhost:8080/

The generated Level 1 model is included. The current Level 2 and Level 3 views reuse this model; they do not require separate GLB generation.

## Commands

| Command | What it does |
|---|---|
| `npm run mine:build` | Regenerates `public/mine/prototype.glb` (about 20 s) |
| `$env:MINE_CELL="0.3"; npm run mine:build` | Coarser mesh, PowerShell. Clear with `Remove-Item Env:MINE_CELL` |
| `npm run typecheck` | Type check, now including `tools/` |

The same layout and code always give the same file. The build stops with an error if a sensor,
camera viewpoint or the ventilation route is inside rock.

## New development dependencies

| Package | Used for |
|---|---|
| `simplex-noise` | Rock roughness |
| `@gltf-transform/core` | Writing the GLB |
| `@gltf-transform/extensions` | Meshopt compression and quantisation support |
| `@gltf-transform/functions` | The `meshopt` transform |
| `meshoptimizer` | Compression encoder |

None are imported by the browser app. It decodes the file with Drei's `useGLTF`.

## Files

| Path | Purpose |
|---|---|
| `src/mine/prototype/layout.ts` | Drives, chamber, station, shaft, zones, sensors, viewpoints. Edit this |
| `tools/mine-gen/field.ts` | Signed distance field and rock roughness |
| `tools/mine-gen/surface-nets.ts` | Turns the field into triangles |
| `tools/mine-gen/build.ts` | Checks, shading, GLB export |
| `src/scene/prototype/` | Prototype scene, features and view state |
| `src/components/map/map-stage.tsx` | The only changed existing component: chooses the scene |

## How it works

1. Every point on a 0.2 m grid gets a distance to the rock face.
2. Drives, rooms and the shaft are merged with a smooth minimum, which rounds the junctions.
3. Irregular blocks and noise roughen walls and roof. A step every 3 m suggests blast rounds.
4. Surface nets makes two meshes: `cutaway` (sliced at 2.7 m, for overview) and `enclosed`
   (1.2 m rock shell with roof, for inside views).

## Current multi-level scope

- L1, L2 and L3 can all be selected in the prototype viewer.
- Each level exposes the same three prototype feature areas and three clearly marked unlinked gas-detector placeholders. Feature IDs and inspector level metadata are level-specific.
- The level selector shows the two planned sections for each level. The shared geometry is rotated/scaled per level so the views are distinguishable, but this is not a substitute for independently designed section geometry.
- Sensor markers are fictional and are not linked to backend serials.

## Known limits

- Vertex colours and corner darkening are temporary viewing aids, not materials.
- Lamps cast no shadows, so light passes through rock in places.
- The vent tube and shaft ring are placeholders.
- About 500,000 triangles per view, not yet simplified or split into chunks.
- Camera limits inside views reduce, but may not fully prevent, seeing through walls.
