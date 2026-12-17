import { create } from "zustand";
import type { ViewpointId } from "@/mine/prototype/layout";

export type ProtoView = "overview" | ViewpointId;
export type Measurement = { fps: number; triangles: number; calls: number };

/** View state used only by the prototype. Selection, levels and layers stay in useMapUi. */
export const useProtoView = create<{
  view: ProtoView;
  measuring: boolean;
  result: Measurement | null;
  setView: (view: ProtoView) => void;
  startMeasure: () => void;
  finishMeasure: (result: Measurement) => void;
}>((set) => ({
  view: "overview",
  measuring: false,
  result: null,
  setView: (view) => set({ view, result: null }),
  startMeasure: () => set({ measuring: true, result: null }),
  finishMeasure: (result) => set({ measuring: false, result }),
}));
