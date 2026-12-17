
import { LEVELS, type LevelId } from "@/mine/levels";
import { useMapUi } from "@/monitoring/store";
import { cn } from "@/lib/utils";

export function LevelSwitcher() {
  const levelId = useMapUi((state) => state.levelId);
  const setLevel = useMapUi((state) => state.setLevel);
  const showAllLevels = useMapUi((state) => state.showAllLevels);
  const setShowAllLevels = useMapUi((state) => state.setShowAllLevels);

  const options = [
    {
      id: "all",
      label: "All levels",
      selected: showAllLevels,
      onClick: () => setShowAllLevels(true),
    },
    ...LEVELS.map((level) => ({
      id: level.id,
      label: level.name.replace("Level ", "L"),
      selected: !showAllLevels && level.id === levelId,
      onClick: () => setLevel(level.id as LevelId),
    })),
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Underground level"
      className="flex w-full min-w-0 rounded-xl border border-border bg-surface p-1"
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={option.selected}
          onClick={option.onClick}
          className={cn(
            "h-10 min-w-0 flex-1 rounded-lg px-2 text-xs font-semibold transition-colors sm:text-sm",
            option.selected
              ? "bg-accent text-accent-fg"
              : "text-muted hover:text-fg",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
