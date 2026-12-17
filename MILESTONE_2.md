# MineSafe – Milestone 2

This milestone adds a fictional, interactive underground mine environment to the existing MineSafe frontend.

## What's included

- Three stacked levels (L1, L2, L3) and six selectable sections.
- Data-driven zone, tunnel, shaft and sensor-placement definitions.
- Pan-first map navigation: left-drag pans, right-drag rotates/tilts, scroll zooms.
- Top-down / angled camera toggle and reset-view control.
- Level switching focuses the selected elevation while keeping other levels visible.
- Layer toggles for zones, tunnels, shafts, ventilation, sensors and labels.
- Selectable zones and unlinked detector placements, shown in the existing inspector.
- The scene is dynamically loaded after mount to avoid creating a WebGL canvas during server rendering.

## Coordinate convention

The mine uses a fictional local coordinate frame measured in metres:

- X: east / west
- Y: elevation, positive up (underground levels use negative values)
- Z: north / south

Level elevations are 0 m, -14 m and -28 m.

## Data boundaries

- `src/mine/layout.ts` contains fictional geometry only.
- `src/mine/placements.ts` contains fictional sensor placements only. Each placement has `serial: null` and is labelled UNLINKED.
- No API calls are made by the scene.
- No readings, alert states or hazard polygons are fabricated. The hazards layer remains available for a later milestone when there is a real hazard-area data source or a clearly labelled simulation requirement.

## Dependencies

Milestone 2 adds:

- `three`
- `@react-three/fiber`
- `@react-three/drei`

Run `npm install` after receiving this project so npm can install these dependencies and refresh `package-lock.json`, then run `npm run dev`.

## Known limitation

A full typecheck/build could not be run in the authoring environment because the project dependencies were not installed and the package registry timed out. TypeScript syntax parsing passed for all 73 source files. Run `npm install` followed by `npm run typecheck` and `npm run build` locally before treating this milestone as production-ready.
