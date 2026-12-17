import { LAYERS } from "@/monitoring/layers";
import { useMapUi } from "@/monitoring/store";
import { cn } from "@/lib/utils";

export function LayerToggles() {
  const layers = useMapUi((state) => state.layers);
  const toggleLayer = useMapUi((state) => state.toggleLayer);

  return (
    <div className="flex max-w-full gap-1 overflow-x-auto rounded-lg border border-border bg-surface p-1">
      {LAYERS.map((layer) => {
        const on = layers[layer.id];
        return (
          <button
            key={layer.id}
            type="button"
            aria-pressed={on}
            onClick={() => toggleLayer(layer.id)}
            className={cn(
              "h-9 shrink-0 rounded-md px-3 text-xs font-medium transition-[background-color,color] duration-150",
              on ? "bg-surface-2 text-fg" : "text-faint line-through decoration-border-strong",
            )}
          >
            {layer.label}
          </button>
        );
      })}
    </div>
  );
}
