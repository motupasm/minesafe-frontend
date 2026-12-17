# MineSafe — Milestone 4: Underground realism

This milestone develops three visual systems together across L1, L2 and L3.

## 1. Geological rock surface

- The mine generator now writes world-space UV coordinates into both cutaway and enclosed GLB meshes.
- The viewer creates procedural albedo and roughness textures in memory. No external image download is required.
- Layered vertex-colour variation adds broader bedding, fractured-rock mottling and darker fracture traces.
- The procedural maps are intentionally lightweight. They establish a coherent rock material; scanned photogrammetry assets can replace them in a later realism pass.

## 2. Ground support

- Steel arch sets follow each level's authored drive centre-lines.
- Arch frames include foot plates and three visible roof-bolt/plate details.
- Frame spacing is approximately six metres, with geometry generated from each drive's width and roof profile.

## 3. Ventilation, cables and lighting

- A larger ventilation duct follows each level's ventilation route.
- Cable trays and two service cables follow each drive with offsets based on the local tunnel direction.
- Industrial luminaires follow the drive paths. Actual point lights are limited to the selected level while in an interior view to reduce GPU load.

## Visibility controls

The layer panel now includes Ground support, Cables & trays, and Lighting. Existing layer controls remain intact.

## Install and rebuild

Use this project folder as a replacement for the previous Milestone 3 folder, or copy its source files over the existing project. Then run:

```powershell
npm ci
npm run typecheck
npm run mine:build
npm run dev
```

The mine build regenerates:

- `public/mine/prototype.glb`
- `public/mine/prototype-l2.glb`
- `public/mine/prototype-l3.glb`

Re-run `npm run mine:build` only after changing the mine layout or geometry generator. For normal development starts, use `npm run dev`.

## Validation note

The source changes are packaged, but a full local TypeScript check and GLB rebuild could not be completed in the packaging environment because dependency installation timed out. Run the commands above on the Windows project folder and share any terminal error verbatim if one appears.
