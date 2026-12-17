# MineSafe — Multi-level mine structure milestone

## What changed

- Added separate source layouts for L1, L2 and L3. Each level has a distinct, meandering drive network, its own crosscut, irregular extraction chamber, shaft station, ventilation route, sensor placeholders and camera viewpoints.
- Added irregular outer rock footprints so the generated mine mass is not a rectangular slab.
- Aligned all three shaft openings at the same X/Z coordinate and made the shaft pass through each level model boundary, so the stacked models can form one continuous shaft.
- The all-level scene now loads a different GLB for each level and stacks them at 24 m vertical intervals.
- In All levels mode, hold **Shift** and use the mouse wheel to move the camera vertically between levels. Ordinary wheel remains zoom; drag/orbit controls remain available.
- The normal level buttons and the single-level overview remain available.
- Kept the existing React dashboard, inspector, API client and alert workflows in place.

## Required geometry build

The L2 and L3 GLBs are generated from their layout files; do not copy the L1 GLB to stand in for them.

From the project directory run:

```bash
npm ci
npm run mine:build
npm run typecheck
npm run dev
```

`npm run mine:build` generates:

- `public/mine/prototype.glb`
- `public/mine/prototype-l2.glb`
- `public/mine/prototype-l3.glb`

The geometry builder uses a 0.25 m sampling cell by default to keep generation and rendering practical. Set `MINE_CELL=0.2` only if you intentionally want a denser mesh and have enough RAM/time.

## Important scope note

This milestone establishes three distinct, navigable mine layouts and continuous shaft alignment. It is still procedural rock geometry, not scanned photogrammetry. Geological texture maps, detailed timber/steel support sets, rail/vehicle infrastructure, and a proper offline lighting bake are the next realism pass after the new geometry has been generated and checked in the browser.

## Layout validation correction (December 2026)

The L2 GD-L2-02 marker was moved away from the retained chamber pillar. L2 ventilation points were aligned to the actual L2 main-drive centreline and lowered to 3.0 m for roof clearance. L3 GD-L3-02 was similarly moved away from its retained pillar, and its ventilation route was aligned to the L3 decline centreline at 3.0 m. Re-run `npm run mine:build` to regenerate all three GLBs.

## Milestone 4 — geology, ground support and services

This pass adds three integrated visual systems to all three generated mine horizons:

- **Rock surface:** generated GLBs now include world-space UVs. The viewer applies a lightweight procedural albedo/roughness texture, while the geometry retains layered, fractured vertex colour variation. The texture is generated in memory, so no external downloads or image assets are required.
- **Ground support:** steel arch sets, foot plates and roof-bolt/plate details follow each level's actual drive paths. Support spacing is approximately six metres.
- **Infrastructure:** larger ventilation ducting follows the authored ventilation route; cable trays and two service cables follow each drive; warm industrial luminaires follow drive centre-lines. Actual point lights are limited to the selected level while exploring to avoid excessive lighting cost on integrated graphics.

New visibility controls: Ground support, Cables & trays, and Lighting. Existing visibility controls remain available.

### Rebuild after installing this milestone

The geometry generator now writes UV coordinates into each GLB, so rebuild all three assets once:

```powershell
npm run typecheck
npm run mine:build
npm run dev
```

The generated assets are written to `public/mine/prototype.glb`, `prototype-l2.glb`, and `prototype-l3.glb`. Subsequent starts only need `npm run dev` unless the mine layout or geometry generator changes.

The rock texture is procedural and intentionally modest in resolution; it is not a substitute for scanned photogrammetry textures. This keeps the project self-contained and avoids adding heavy image downloads while we validate the look and performance on Intel UHD graphics.
