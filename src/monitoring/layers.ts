/** Visibility preferences for the mine's operational and physical layers. */
export const LAYERS = [
  { id: "zones", label: "Zones" },
  { id: "tunnels", label: "Tunnels" },
  { id: "shafts", label: "Shafts" },
  { id: "groundSupport", label: "Ground support" },
  { id: "ventilation", label: "Ventilation" },
  { id: "infrastructure", label: "Cables & trays" },
  { id: "lighting", label: "Lighting" },
  { id: "sensors", label: "Sensors" },
  { id: "hazards", label: "Hazards" },
  { id: "labels", label: "Labels" },
] as const;

export type LayerId = (typeof LAYERS)[number]["id"];

export function defaultLayers(): Record<LayerId, boolean> {
  return {
    zones: true,
    tunnels: true,
    shafts: true,
    groundSupport: true,
    ventilation: true,
    infrastructure: true,
    lighting: true,
    sensors: true,
    hazards: true,
    labels: true,
  };
}
