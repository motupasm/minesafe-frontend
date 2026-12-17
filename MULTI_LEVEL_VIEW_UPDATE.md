# MineSafe multi-level view update

## What changed
- The carved-rock prototype is now the default scene at `http://localhost:8080/`.
- `?scene=classic` remains as a fallback to the original schematic scene.
- The level selector now includes **All levels**. This displays three vertically stacked level views in one scene.
- Selecting L1, L2, or L3 returns to the individual-level view.
- All-level mode clears the previous feature selection and frames all three levels together.

## Important modelling status
This is a navigation and composition improvement, not a claim that the six sections are independently modelled yet. The current carved-rock GLB is still the same prototype layout reused at each level, with the existing level transforms. The geometry and material treatment still needs a dedicated realism pass; the current procedural vertex colouring can read as noisy/random rather than convincing mine rock.

## Run locally
```bash
npm install
npm run dev
```
Open `http://localhost:8080/`. Choose **All levels** in the level selector to see the stacked overview.

## Next modelling milestone
1. Replace the repeated template with six individually designed section layouts connected by a coherent main decline/shaft system.
2. Improve rock appearance using coherent strata, fracture direction, floor wear, and licensed PBR rock textures (albedo, normal, roughness), not random per-vertex noise.
3. Add mine-specific infrastructure: ground support, ventilation ducting, cable trays, lighting and shaft landings.
4. Keep sensor positions attached to real tunnel geometry and keep the 3D display honest about unlinked placeholder sensors.
5. Profile the all-level scene on Intel UHD and reduce detail where needed.
