import { lazy, Suspense, useEffect, useState } from "react";
import { LevelSwitcher } from "@/components/map/level-switcher";
import { LayerToggles } from "@/components/map/layer-toggles";
import { StatusLegend } from "@/components/map/status-legend";
import { ActivityStrip } from "@/components/shell/activity-strip";
import { InspectorPanel } from "@/components/shell/inspector-panel";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { getLevel } from "@/mine/levels";
import { useMapUi } from "@/monitoring/store";

const MineScene = lazy(() => import("@/scene/mine-scene"));
const PrototypeScene = lazy(() => import("@/scene/prototype/prototype-scene"));

function SceneLoading() {
  return (
    <div className="flex h-full min-h-64 items-center justify-center bg-[#101518]">
      <div className="text-center">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-white/15 border-t-[#91a9a9]" />
        <p className="mt-3 font-mono text-[10px] tracking-[0.18em] text-[#879398]">PREPARING MINE VIEW</p>
      </div>
    </div>
  );
}

export function MapStage() {
  const levelId = useMapUi((state) => state.levelId);
  const showAllLevels = useMapUi((state) => state.showAllLevels);
  const inspectorOpen = useMapUi((state) => state.inspectorOpen);
  const setInspectorOpen = useMapUi((state) => state.setInspectorOpen);
  const cameraView = useMapUi((state) => state.cameraView);
  const toggleCameraView = useMapUi((state) => state.toggleCameraView);
  const resetView = useMapUi((state) => state.resetView);
  const level = getLevel(levelId);
  const [sceneReady, setSceneReady] = useState(false);

  const [prototype, setPrototype] = useState(true);

  useEffect(() => {
    // The carved-rock mine is now the default scene at the root URL.
    // ?scene=classic remains available as a fallback to the original schematic.
    setPrototype(new URLSearchParams(window.location.search).get("scene") !== "classic");
    setSceneReady(true);
  }, []);

  return (
    <div className="grid h-full min-h-0 grid-rows-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[minmax(0,1fr)_auto]">
      <div className="flex min-h-0 flex-col gap-3 p-3 lg:col-start-1 lg:row-start-1">
        <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
          <LevelSwitcher />
          <LayerToggles />
        </div>
        <div className="relative flex min-h-64 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-[#101518]">
          <div className="absolute inset-0">
            {sceneReady ? (
              <Suspense fallback={<SceneLoading />}>
                {prototype ? <PrototypeScene /> : <MineScene />}
              </Suspense>
            ) : <SceneLoading />}
          </div>
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col gap-1">
            <span className="w-fit rounded border border-white/10 bg-[#101619]/85 px-2 py-1 font-mono text-[10px] tracking-wider text-[#b7c3c5] backdrop-blur">MINE SECTOR · {showAllLevels ? "ALL THREE LEVELS" : level.name.toUpperCase()}</span>
            <span className="w-fit rounded bg-[#101619]/75 px-2 py-1 font-mono text-[9px] text-[#839195] backdrop-blur">{showAllLevels ? "Level 1  /  Level 2  /  Level 3" : level.sections.join("  /  ")}</span>
            <span className="w-fit rounded bg-[#101619]/75 px-2 py-1 font-mono text-[9px] text-[#839195] backdrop-blur">FICTIONAL LAYOUT · LOCAL METRES</span>
          </div>
          <div className="absolute right-3 top-3 z-10 flex gap-1.5">
            <button type="button" onClick={toggleCameraView} className="rounded-md border border-white/10 bg-[#101619]/90 px-2.5 py-2 text-[10px] font-medium text-[#c4cecf] shadow-lg backdrop-blur hover:bg-[#202b30]" aria-label="Toggle top-down and tilted view">{cameraView === "top" ? "Tilt view" : "Top view"}</button>
            <button type="button" onClick={resetView} className="rounded-md border border-white/10 bg-[#101619]/90 px-2.5 py-2 text-[10px] font-medium text-[#c4cecf] shadow-lg backdrop-blur hover:bg-[#202b30]">Reset view</button>
          </div>
          <div className="pointer-events-none absolute bottom-[4.7rem] left-3 z-10 hidden rounded-md border border-white/10 bg-[#101619]/75 px-2.5 py-2 text-[10px] text-[#a9b4b6] backdrop-blur sm:block">
            <span className="font-mono text-[#d0d8d9]">DRAG</span> pan <span className="mx-1 text-[#526065]">·</span> <span className="font-mono text-[#d0d8d9]">RIGHT DRAG</span> orbit <span className="mx-1 text-[#526065]">·</span> <span className="font-mono text-[#d0d8d9]">SCROLL</span> zoom {showAllLevels && <><span className="mx-1 text-[#526065]">·</span> <span className="font-mono text-[#d0d8d9]">SHIFT + SCROLL</span> move between levels</>}
          </div>
          <div className="relative z-10 mt-auto flex flex-col gap-3 border-t border-white/10 bg-[#0c1114]/85 px-3 py-3 backdrop-blur-md sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 font-mono text-[10px] tracking-wide text-[#7e8c90]">X EAST · Y UP · Z NORTH · LOCAL METRES</p>
              <StatusLegend />
            </div>
            <Button type="button" variant="outline" className="lg:hidden" onClick={() => setInspectorOpen(true)}>Details</Button>
          </div>
        </div>
      </div>
      <div className="lg:col-start-1 lg:row-start-2"><ActivityStrip /></div>
      <aside className="hidden min-h-0 flex-col overflow-y-auto border-l border-border bg-surface lg:col-start-2 lg:row-span-2 lg:flex">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-medium text-fg">Inspector</h2>
          <p className="mt-1 text-xs text-muted">Select a zone or sensor on the mine map.</p>
        </div>
        <InspectorPanel />
      </aside>
      <Sheet open={inspectorOpen} onOpenChange={setInspectorOpen} side="bottom" title="Inspector" description="Selected mine feature details.">
        <InspectorPanel />
      </Sheet>
    </div>
  );
}
