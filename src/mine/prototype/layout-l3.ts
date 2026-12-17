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
export const ROCK_OUTLINE: Vec2[] = [[-34,-14],[-20,-25],[5,-26],[27,-17],[36,-1],[29,20],[12,31],[-13,29],[-31,18],[-38,1]];
export const CUT_HEIGHT = 2.7;

/** A drive is an arched passage along a path of [x, z] points. */
export const DRIVES: { id: string; points: Vec2[]; halfWidth: number; wall: number; apex: number }[] = [
 {id:"level3-south-decline",points:[[-36,9],[-28,6],[-20,8],[-12,4],[-4,1],[5,-2],[14,-5],[24,-7],[35,-4]],halfWidth:2.5,wall:2.35,apex:4.25},
 {id:"level3-production-crosscut",points:[[-5,1],[-7,8],[-12,14],[-18,19],[-25,21]],halfWidth:2.2,wall:2.3,apex:4.1},
 {id:"level3-shaft-connection",points:[[14,-5],[14,-7],[14,-9.5]],halfWidth:2.15,wall:2.25,apex:4.0},
];
export const CHAMBER = { outline: [[-32,16],[-27,12],[-19,13],[-13,18],[-15,25],[-22,29],[-30,26],[-35,21]] as Vec2[], height: 6.5, pillar: { center: [-24,21] as Vec2, radius: 2.35 } };
export const STATION = { outline: [[11,-15],[18,-20],[27,-17],[29,-11],[26,-6],[20,-5],[15,-8],[11,-9]] as Vec2[], height: 5.5 };
export const SHAFT = { center: [14, -9.5] as Vec2, radius: 2.8, bottom: -30 };
export const PROTO_ZONES = [
 {id:"proto-junction",code:"L3-J1",name:"South decline junction",description:"South decline intersects the production crosscut.",outline:[[-12,-1],[-3,-4],[3,0],[1,7],[-7,9],[-13,5]] as Vec2[]},
 {id:"proto-chamber",code:"L3-C1",name:"Deep production chamber",description:"Irregular deep production chamber with a retained rock pillar.",outline:CHAMBER.outline},
 {id:"proto-station",code:"L3-ST1",name:"Deep shaft station",description:"Deep station connected to the vertical shaft route.",outline:STATION.outline},
];
export const PROTO_SENSORS: {id:string;label:string;position:Vec3}[] = [
 {id:"l3-gd-01",label:"GD-L3-01",position:[-8,1.6,2]}, {id:"l3-gd-02",label:"GD-L3-02",position:[-31,1.6,22]}, {id:"l3-gd-03",label:"GD-L3-03",position:[21,1.6,-12]},
];
export const PROTO_VENT: Vec3[] = [[-36,3.0,9],[-28,3.0,6],[-20,3.0,8],[-12,3.0,4],[-4,3.0,1],[5,3.0,-2],[14,3.0,-5],[24,3.0,-7],[35,3.0,-4]];
export const VIEWPOINTS = {
 junction:{label:"South decline junction",position:[-23,2,7] as Vec3,target:[-7,1.7,3] as Vec3},
 chamber:{label:"Deep production",position:[-17,2.6,22] as Vec3,target:[-25,2,21] as Vec3},
 station:{label:"Deep shaft station",position:[26,2.7,-8] as Vec3,target:[14,1.4,-9.5] as Vec3},
};