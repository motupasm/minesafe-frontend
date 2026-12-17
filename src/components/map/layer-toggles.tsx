import { LAYERS } from "@/monitoring/layers";
import { useMapUi } from "@/monitoring/store";
import { cn } from "@/lib/utils";

export function LayerToggles() {
  const layers = useMapUi((state) => state.layers);
  const toggleLayer = useMapUi((state) => state.toggleLayer);

  return (
    <div className="w-full min-w-0 max-w-full overflow-hidden rounded-lg border border-border bg-surface p-1">
      <div
        role="group"
        aria-label="Mine map visibility layers"
        className="flex w-full min-w-0 gap-1 overflow-x-auto overscroll-x-contain touch-pan-x"
      >
        {LAYERS.map((layer) => {
          const on = layers[layer.id];

          return (
            <button
              key={layer.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggleLayer(layer.id)}
              className={cn(
                "h-10 shrink-0 rounded-md px-3 text-xs font-medium transition-colors duration-150",
                on ? "bg-surface-2 text-fg" : "text-faint line-through decoration-border-strong",
              )}
            >
              {layer.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
