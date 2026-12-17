# MineSafe multi-level prototype progress

## Included in this pass

- Level 1, Level 2 and Level 3 can all be selected while `?scene=prototype` is active.
- The level selector now names two planned operational sections for each level.
- The existing carved-rock GLB is reused as the base excavation template and given a different presentation rotation/scale per level.
- Each level has its own zone IDs, inspector level metadata, zone names/descriptions and gas-detector placeholder IDs/labels.
- Changing levels returns the camera to overview and clears a selection from the previous level.
- Existing API integration and the normal non-prototype scene are left in place.

## Important modelling boundary

This is a multi-level navigation and interaction pass, not three independently surveyed mine plans. L2 and L3 currently reuse the L1 carved geometry template with transforms. The labels and section names are fictional planning placeholders. Before presenting the mine as a fully authored digital twin, the next geometry pass should give L2 and L3 their own drive networks, crosscuts, chambers, shaft landings, ventilation routes and sensor placements. Sensor markers remain unlinked placeholders; no backend readings are fabricated.

## Verify locally

From the project directory:

```powershell
npm ci
npm run typecheck
npm run dev
```

Open `http://localhost:8080/?scene=prototype`, then switch between L1, L2 and L3. Check the zone and sensor inspector entries on each level. The normal scene remains at `http://localhost:8080/`.

The dependency install and typecheck could not be completed in the packaging environment because `npm ci` did not finish before the execution timeout. Run the commands above on the development machine before treating this pass as verified.
