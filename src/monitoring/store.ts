import { create } from "zustand";
import { defaultLayers, type LayerId } from "@/monitoring/layers";
import type { LevelId } from "@/mine/levels";
import type { MineFeatureSelection } from "@/mine/types";

type MapUiState = {
  levelId: LevelId;
  showAllLevels: boolean;
  layers: Record<LayerId, boolean>;
  selectedFeature: MineFeatureSelection | null;
  cameraView: "angled" | "top";
  resetViewVersion: number;
  sidebarOpen: boolean;
  inspectorOpen: boolean;
  setLevel: (id: LevelId) => void;
  setShowAllLevels: (show: boolean) => void;
  toggleLayer: (id: LayerId) => void;
  selectFeature: (feature: MineFeatureSelection | null) => void;
  toggleCameraView: () => void;
  resetView: () => void;
  setSidebarOpen: (open: boolean) => void;
  setInspectorOpen: (open: boolean) => void;
};

export const useMapUi = create<MapUiState>((set) => ({
  levelId: "L1",
  showAllLevels: false,
  layers: defaultLayers(),
  selectedFeature: null,
  cameraView: "angled",
  resetViewVersion: 0,
  sidebarOpen: false,
  inspectorOpen: false,
  setLevel: (levelId) => set({ levelId, showAllLevels: false }),
  setShowAllLevels: (showAllLevels) => set({ showAllLevels, selectedFeature: null }),
  toggleLayer: (id) => set((state) => ({ layers: { ...state.layers, [id]: !state.layers[id] } })),
  selectFeature: (selectedFeature) => set({ selectedFeature, inspectorOpen: selectedFeature ? true : false }),
  toggleCameraView: () => set((state) => ({ cameraView: state.cameraView === "angled" ? "top" : "angled" })),
  resetView: () => set((state) => ({ cameraView: "angled", resetViewVersion: state.resetViewVersion + 1 })),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setInspectorOpen: (inspectorOpen) => set({ inspectorOpen }),
}));
