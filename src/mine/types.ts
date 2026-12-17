import type { LevelId } from "@/mine/levels";

export type Point2 = readonly [number, number];

export type ZoneDefinition = {
  id: string;
  code: string;
  name: string;
  levelId: LevelId;
  center: readonly [number, number, number];
  size: readonly [number, number];
  /** Irregular local X/Z boundary, relative to center. */
  outline: readonly (readonly [number, number])[];
  description: string;
};

export type TunnelDefinition = {
  id: string;
  levelId: LevelId;
  points: readonly (readonly [number, number, number])[];
  radius: number;
};

export type ShaftDefinition = {
  id: string;
  x: number;
  z: number;
  fromY: number;
  toY: number;
};

export type SensorPlacement = {
  id: string;
  label: string;
  levelId: LevelId;
  position: readonly [number, number, number];
  type: "gas detector";
  serial: null;
};

export type MineFeatureSelection =
  | {
      kind: "zone";
      id: string;
      name: string;
      code: string;
      levelId: LevelId;
      description: string;
    }
  | {
      kind: "sensor";
      id: string;
      name: string;
      levelId: LevelId;
      sensorType: string;
      linked: boolean;
      serial?: string | null;
      mappedZone?: {
        name: string;
        code: string;
      };
    };
