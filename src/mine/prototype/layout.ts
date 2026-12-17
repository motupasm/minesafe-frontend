/**
 * Prototype area of the fictional mine. Local metres: X east, Y up, Z north, floor at Y = 0.
 *
 * This file is the single source of truth. The generator (tools/mine-gen) reads it to carve
 * the rock, and the app reads it for zones, sensors and camera viewpoints.
 * After editing it, run `npm run mine:build`.
 */
export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];

export const DOMAIN = { min: [-38, -12, -28] as Vec3, max: [38, 12, 34] as Vec3 };
export const ROCK_OUTLINE: Vec2[] = [[-31,-19],[-19,-25],[4,-24],[26,-17],[34,-5],[32,17],[20,29],[-2,32],[-25,27],[-35,12],[-37,-5]];

/** Height at which the overview mesh is sliced open. */
export const CUT_HEIGHT = 2.7;

/** A drive is an arched passage along a path of [x, z] points. */
export const DRIVES: {
  id: string;
  points: Vec2[];
  halfWidth: number;
  wall: number;
  apex: number;
}[] = [
  {
    id: "main-drive",
    points: [
      [-34, -1],
      [-18, 0],
      [-6, 0],
      [8, 0.5],
      [20, 0],
      [34, -1.5],
    ],
    halfWidth: 2.5,
    wall: 2.4,
    apex: 4.3,
  },
  {
    id: "chamber-crosscut",
    points: [
      [-6, 0],
      [-6.5, 6],
      [-9, 13],
    ],
    halfWidth: 2.2,
    wall: 2.3,
    apex: 4,
  },
];

export const CHAMBER = {
  outline: [
    [-21, 13],
    [-14, 10.5],
    [-3, 11],
    [3, 15],
    [1, 23],
    [-8, 26],
    [-18, 23],
  ] as Vec2[],
  height: 6.4,
  pillar: { center: [-9, 18.5] as Vec2, radius: 2.3 },
};

export const STATION = {
  outline: [
    [8, -1],
    [20, -1],
    [21, -9],
    [18, -14.5],
    [10, -14.5],
    [7, -8],
  ] as Vec2[],
  height: 5.2,
};

/** A vertical shaft through the station: it cuts both the floor and the roof. */
export const SHAFT = { center: [14, -9.5] as Vec2, radius: 2.8, bottom: -30 };

export const PROTO_ZONES = [
  {
    id: "proto-junction",
    code: "L1-J1",
    name: "Crosscut junction",
    description: "Prototype area: junction of the main drive and the chamber crosscut.",
    outline: [
      [-11, -2.4],
      [-1, -2.4],
      [-1, 3.5],
      [-4, 6],
      [-9, 6],
      [-11, 3],
    ] as Vec2[],
  },
  {
    id: "proto-chamber",
    code: "L1-C1",
    name: "Mining chamber",
    description: "Prototype area: open chamber with a rock support pillar.",
    outline: CHAMBER.outline,
  },
  {
    id: "proto-station",
    code: "L1-ST1",
    name: "Shaft station",
    description: "Prototype area: widened station where the shaft meets the level.",
    outline: STATION.outline,
  },
];

export const PROTO_SENSORS: { id: string; label: string; position: Vec3 }[] = [
  { id: "proto-gd-01", label: "GD-P1", position: [-4.6, 1.6, 1.2] },
  { id: "proto-gd-02", label: "GD-P2", position: [-15, 1.6, 17] },
  { id: "proto-gd-03", label: "GD-P3", position: [17.5, 1.6, -5] },
];

/** Placeholder ventilation route. It must stay inside the excavation (checked by the generator). */
export const PROTO_VENT: Vec3[] = [
  [-25, 3.6, -0.4],
  [-6, 3.6, 0],
  [-6.5, 3.4, 6],
  [-9, 3.4, 13],
  [-14, 4.6, 17],
];

export const VIEWPOINTS = {
  junction: {
    label: "Junction",
    position: [-15, 1.9, -0.3] as Vec3,
    target: [-7, 1.7, 0.6] as Vec3,
  },
  chamber: { label: "Chamber", position: [-2.5, 2.6, 13.5] as Vec3, target: [-15, 2, 17] as Vec3 },
  station: {
    label: "Shaft station",
    position: [10, 2.7, 1.6] as Vec3,
    target: [14, 1.4, -9.5] as Vec3,
  },
};

export type ViewpointId = keyof typeof VIEWPOINTS;
