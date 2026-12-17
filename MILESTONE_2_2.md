# MineSafe — Milestone 2.2: Open tunnel cutaway refinement

## Changes
- Split each tunnel into independent side-wall, roof, and floor meshes.
- Made the arched roof translucent so the passage reads as an excavated, open cutaway rather than a solid pipe.
- Kept side walls and floor more opaque to preserve the walkable passage silhouette.
- Added a subtle floor-centre guide line on active-level tunnels.
- Increased active zone fill and boundary contrast so section footprints are easier to distinguish.
- Preserved existing level controls, map camera controls, selection, labels, fictional geometry and unlinked sensor markers.

## Scope
This is still fictional demonstration geometry. No API calls, sensor readings, alert data, or backend changes were introduced.

## Run
From `minesafe-work`:

```powershell
npm install
npm run typecheck
npm run dev
```
