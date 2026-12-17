import { LEVELS, type LevelId } from "@/mine/levels";
import { useMapUi } from "@/monitoring/store";
import { cn } from "@/lib/utils";

export function LevelSwitcher() {
  const levelId = useMapUi((state) => state.levelId);
  const setLevel = useMapUi((state) => state.setLevel);
  const showAllLevels = useMapUi((state) => state.showAllLevels);
  const setShowAllLevels = useMapUi((state) => state.setShowAllLevels);

  return (
    <div
      role="radiogroup"
      aria-label="Underground level"
      className="inline-flex max-w-full rounded-lg border border-border bg-surface p-1"
    >
      <button
        type="button"
        role="radio"
        aria-checked={showAllLevels}
        onClick={() => setShowAllLevels(true)}
        className={cn(
          "h-9 rounded-md px-3 text-sm font-medium transition-[background-color,color] duration-150",
          showAllLevels ? "bg-accent text-accent-fg" : "text-muted hover:text-fg",
        )}
      >
        All levels
      </button>
      {LEVELS.map((level) => {
        const selected = level.id === levelId;
        return (
          <button
            key={level.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setLevel(level.id as LevelId)}
            className={cn(
              "h-9 min-w-16 rounded-md px-3 text-sm font-medium transition-[background-color,color] duration-150",
              selected ? "bg-accent text-accent-fg" : "text-muted hover:text-fg",
            )}
          >
            {level.name.replace("Level ", "L")}
          </button>
        );
      })}
    </div>
  );
}
