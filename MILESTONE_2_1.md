# MineSafe — Milestone 2.1: Mine environment refinement

This update refines the fictional demonstration mine without changing the Django backend or API integration.

## Changes

- Replaced rectangular zone slabs with irregular, data-driven section footprints and selectable boundaries.
- Replaced cylindrical tunnel pipes with custom open-bottom arched passage geometry and separate floor surfaces.
- Added crosscuts so each level has a more connected mine-development layout.
- Refined shaft presentation with open vertical lining and visible landings at all three level elevations.
- Improved lighting, material contrast and camera framing while retaining the existing MapControls interaction model.
- Kept sensor placements grey and explicitly unlinked. No live values or alerts were introduced.
- Updated the Vite wrapper to launch Vite through the current Node executable on Windows, avoiding the `shell: true` deprecation/security warning from the earlier workaround.

## Run

```powershell
npm install
npm run typecheck
npm run dev
```

Open `http://localhost:8080/`.

## Scope

This is still fictional geometry for the portfolio demonstration. It is not a survey-accurate mine plan, and no geometry or sensor placement is sourced from the backend. API integration remains a later milestone.
