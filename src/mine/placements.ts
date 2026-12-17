import type { SensorPlacement } from "@/mine/types";

/** Fictional map placements only. No placement is linked to a real backend sensor serial. */
export const SENSOR_PLACEMENTS: SensorPlacement[] = [
  { id: "placement-gd-01", label: "GD-01", levelId: "L1", position: [-30, 1.1, -5], type: "gas detector", serial: null },
  { id: "placement-gd-02", label: "GD-02", levelId: "L1", position: [18, 1.1, 8], type: "gas detector", serial: null },
  { id: "placement-gd-03", label: "GD-03", levelId: "L2", position: [-27, -12.9, 8], type: "gas detector", serial: null },
  { id: "placement-gd-04", label: "GD-04", levelId: "L2", position: [20, -12.9, -7], type: "gas detector", serial: null },
  { id: "placement-gd-05", label: "GD-05", levelId: "L3", position: [-25, -26.9, -7], type: "gas detector", serial: null },
  { id: "placement-gd-06", label: "GD-06", levelId: "L3", position: [21, -26.9, 8], type: "gas detector", serial: null },
];
