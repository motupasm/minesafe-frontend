import type { ZoneDefinition, TunnelDefinition, ShaftDefinition } from "@/mine/types";

/** Fictional demonstration geometry. Coordinates are local metres: X east, Y up, Z north. */
export const LEVEL_ELEVATIONS = { L1: 0, L2: -14, L3: -28 } as const;

export const ZONES: ZoneDefinition[] = [
  { id: "zone-l1-s1", code: "L1-S1", name: "Section 1", levelId: "L1", center: [-25, 0, -13], size: [34, 22], outline: [[-17,-7],[-12,-11],[8,-10],[16,-4],[15,7],[7,11],[-13,10],[-18,3]], description: "Northern access and development section." },
  { id: "zone-l1-s2", code: "L1-S2", name: "Section 2", levelId: "L1", center: [23, 0, 17], size: [38, 24], outline: [[-19,-8],[-10,-12],[12,-11],[19,-4],[16,8],[8,12],[-13,10],[-19,2]], description: "Eastern production and haulage section." },
  { id: "zone-l2-s3", code: "L2-S3", name: "Section 3", levelId: "L2", center: [-27, -14, 16], size: [36, 24], outline: [[-18,-7],[-11,-12],[10,-11],[18,-3],[14,8],[5,12],[-13,9],[-18,1]], description: "Western development section." },
  { id: "zone-l2-s4", code: "L2-S4", name: "Section 4", levelId: "L2", center: [25, -14, -15], size: [40, 24], outline: [[-20,-8],[-12,-12],[13,-11],[20,-3],[17,8],[7,12],[-14,10],[-20,1]], description: "Central production and service section." },
  { id: "zone-l3-s5", code: "L3-S5", name: "Section 5", levelId: "L3", center: [-24, -28, -14], size: [38, 23], outline: [[-19,-8],[-12,-11],[11,-11],[19,-2],[15,8],[6,11],[-14,10],[-19,2]], description: "Lower western access section." },
  { id: "zone-l3-s6", code: "L3-S6", name: "Section 6", levelId: "L3", center: [24, -28, 16], size: [39, 25], outline: [[-19,-9],[-10,-13],[13,-11],[20,-3],[16,9],[5,12],[-14,10],[-20,1]], description: "Lower eastern extraction section." },
];

export const TUNNELS: TunnelDefinition[] = [
  { id: "tunnel-l1-main", levelId: "L1", radius: 2.25, points: [[-53, 0, 0], [-30, 0, 0], [-7, 0, 0], [15, 0, 0], [47, 0, 0]] },
  { id: "tunnel-l1-north", levelId: "L1", radius: 1.8, points: [[-30, 0, 0], [-30, 0, -13], [-25, 0, -13]] },
  { id: "tunnel-l1-east", levelId: "L1", radius: 1.8, points: [[15, 0, 0], [15, 0, 17], [23, 0, 17]] },
  { id: "tunnel-l1-crosscut", levelId: "L1", radius: 1.55, points: [[-30, 0, -13], [-13, 0, -13], [4, 0, -13], [15, 0, -5]] },
  { id: "tunnel-l2-main", levelId: "L2", radius: 2.25, points: [[-52, -14, 0], [-28, -14, 0], [-5, -14, 0], [18, -14, 0], [50, -14, 0]] },
  { id: "tunnel-l2-west", levelId: "L2", radius: 1.8, points: [[-28, -14, 0], [-28, -14, 16], [-27, -14, 16]] },
  { id: "tunnel-l2-east", levelId: "L2", radius: 1.8, points: [[18, -14, 0], [18, -14, -15], [25, -14, -15]] },
  { id: "tunnel-l2-crosscut", levelId: "L2", radius: 1.55, points: [[-28, -14, 16], [-10, -14, 16], [8, -14, 16], [18, -14, 7]] },
  { id: "tunnel-l3-main", levelId: "L3", radius: 2.25, points: [[-51, -28, 0], [-27, -28, 0], [-4, -28, 0], [18, -28, 0], [50, -28, 0]] },
  { id: "tunnel-l3-west", levelId: "L3", radius: 1.8, points: [[-27, -28, 0], [-27, -28, -14], [-24, -28, -14]] },
  { id: "tunnel-l3-east", levelId: "L3", radius: 1.8, points: [[18, -28, 0], [18, -28, 16], [24, -28, 16]] },
  { id: "tunnel-l3-crosscut", levelId: "L3", radius: 1.55, points: [[-27, -28, -14], [-8, -28, -14], [10, -28, -14], [18, -28, -5]] },
  { id: "tunnel-l1-south-link", levelId: "L1", radius: 1.55, points: [[-30, 0, 0], [-34, 0, 12], [-15, 0, 23], [18, 0, 17]] },
  { id: "tunnel-l1-north-link", levelId: "L1", radius: 1.55, points: [[-30, 0, -13], [-18, 0, -24], [4, 0, -24], [15, 0, -5]] },
  { id: "tunnel-l2-south-link", levelId: "L2", radius: 1.55, points: [[-28, -14, 0], [-34, -14, 12], [-15, -14, 23], [18, -14, 16]] },
  { id: "tunnel-l2-north-link", levelId: "L2", radius: 1.55, points: [[-28, -14, 16], [-18, -14, 27], [4, -14, 27], [18, -14, 7]] },
  { id: "tunnel-l3-south-link", levelId: "L3", radius: 1.55, points: [[-27, -28, 0], [-34, -28, 12], [-15, -28, 23], [18, -28, 16]] },
  { id: "tunnel-l3-north-link", levelId: "L3", radius: 1.55, points: [[-27, -28, -14], [-18, -28, -25], [4, -28, -25], [18, -28, -5]] },
];

export const SHAFTS: ShaftDefinition[] = [
  { id: "shaft-central", x: -5, z: -2, fromY: 1, toY: -29 },
  { id: "shaft-east", x: 39, z: 2, fromY: 1, toY: -29 },
];
