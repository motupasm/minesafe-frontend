# MineSafe — Milestone 2.3: Open Cutaway Tunnel Refinement

This iteration builds on the uploaded Milestone 2.2 project.

## Changes

- Reworked tunnel presentation to make the excavation read as an open cutaway: solid side walls and floor, a very subtle translucent roof surface, and repeated arch support ribs.
- Removed the bright centreline tube that contributed to the pipe-like appearance.
- Increased tunnel widths slightly for better readability at the current camera distance.
- Added north and south connecting crosscuts on each level to make the tunnel network more connected and legible.
- Increased active-level floor and zone contrast and modestly raised ambient/key lighting.
- Preserved the existing camera controls, level switching, zone selection, sensor selection, layer toggles, and fictional/unlinked data treatment.

## Scope deliberately unchanged

- No backend integration or API calls.
- No simulated readings or alerts.
- No real sensor serials or spatial backend records.
- No changes to Django.

## Run

```powershell
npm install
npm run typecheck
npm run dev
```

The project was inspected and edited from the supplied Milestone 2.2 source. A complete TypeScript/build verification could not be run in this environment because dependency installation timed out.
