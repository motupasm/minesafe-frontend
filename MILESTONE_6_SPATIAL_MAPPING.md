# Milestone 6.1 — Spatial mapping for CO-001

## Explicit demo mapping

For this fictional demonstration layout:

- Backend zone `Level 2 Section 4` maps to L2's `Northern extraction bay` (`proto-chamber`).
- Backend sensor serial `CO-001` is represented by a wall-mounted gas detector on the north side of that bay.
- This is a provisional visual mapping chosen for the demo. The Django API does not supply sensor coordinates or a sensor catalogue.

## Behaviour

- Active alerts in `Level 2 Section 4` tint the Northern extraction bay footprint and show a severity marker.
- Active alerts whose sensor is `CO-001` change the detector's status lens.
- Clicking the CO-001 marker selects it and requests its real history from the existing `/api/sensors/CO-001/readings/` endpoint.
- Resolved alerts are not shown as active hazard overlays.
- The alert feed remains the source of truth; no readings or incidents are fabricated.

## Rebuild

After extracting the project and installing dependencies:

```powershell
npm run typecheck
npm run mine:build
npm run dev
```
