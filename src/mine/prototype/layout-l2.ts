/**
 * Prototype area of the fictional mine. Local metres: X east, Y up, Z north, floor at Y = 0.
 *
 * This file is the single source of truth. The generator (tools/mine-gen) reads it to carve
 * the rock, and the app reads it for zones, sensors and camera viewpoints.
 * After editing it, run `npm run mine:build`.
 */
export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];

export const DOMAIN = { min: [-40, -12, -30] as Vec3, max: [40, 12, 34] as Vec3 };
export const ROCK_OUTLINE: Vec2[] = [[-35,-18],[-22,-27],[2,-25],[25,-18],[35,-4],[32,18],[17,30],[-8,32],[-29,23],[-37,5]];
export const CUT_HEIGHT = 2.7;

/** A drive is an arched passage along a path of [x, z] points. */
export const DRIVES: { id: string; points: Vec2[]; halfWidth: number; wall: number; apex: number }[] = [
  { id: "level2-west-main", points: [[-36,-8],[-27,-5],[-18,-7],[-9,-3],[1,-1],[10,3],[20,4],[30,1],[36,4]], halfWidth: 2.45, wall: 2.35, apex: 4.25 },
  { id: "level2-north-crosscut", points: [[-10,-3],[-11,5],[-16,11],[-22,15]], halfWidth: 2.15, wall: 2.25, apex: 4.0 },
  { id: "level2-shaft-link", points: [[20,4],[18,-2],[15,-7],[14,-9.5]], halfWidth: 2.1, wall: 2.2, apex: 3.9 },
];
export const CHAMBER = { outline: [[-31,12],[-25,9],[-18,10],[-13,15],[-15,22],[-22,27],[-30,23],[-34,17]] as Vec2[], height: 6.2, pillar: { center: [-24,18] as Vec2, radius: 2.25 } };
export const STATION = { outline: [[11,-12],[17,-16],[25,-14],[27,-8],[24,-3],[18,-2],[13,-5],[10,-9]] as Vec2[], height: 5.4 };
export const SHAFT = { center: [14, -9.5] as Vec2, radius: 2.8, bottom: -30 };
export const PROTO_ZONES = [
 { id:"proto-junction", code:"L2-J1", name:"West development junction", description:"Meandering west drive and northern crosscut intersection.", outline:[[-16,-5],[-7,-2],[-8,5],[-14,8],[-19,3]] as Vec2[] },
 { id:"proto-chamber", code:"L2-C1", name:"Northern extraction bay", description:"Irregular extraction bay with a retained rock pillar.", outline:CHAMBER.outline },
 { id:"proto-station", code:"L2-ST1", name:"Eastern shaft station", description:"Widened station connected to the main shaft link.", outline:STATION.outline },
];
export const PROTO_SENSORS: { id:string; label:string; position:Vec3 }[] = [
 {id:"l2-gd-01",label:"GD-L2-01",position:[-12,1.6,0]}, {id:"l2-gd-02",label:"GD-L2-02",position:[-30,1.6,18]}, {id:"l2-gd-03",label:"GD-L2-03",position:[20,1.6,-8]},
];
export const PROTO_VENT: Vec3[] = [[-36,3.0,-8],[-27,3.0,-5],[-18,3.0,-7],[-9,3.0,-3],[1,3.0,-1],[10,3.0,3],[20,3.0,4],[30,3.0,1],[36,3.0,4]];
export const VIEWPOINTS = {
 junction:{label:"West junction",position:[-22,2,-6] as Vec3,target:[-11,1.7,-2] as Vec3},
 chamber:{label:"Northern bay",position:[-16,2.6,17] as Vec3,target:[-25,2,18] as Vec3},
 station:{label:"Eastern shaft station",position:[24,2.7,-8] as Vec3,target:[14,1.4,-9.5] as Vec3},
};