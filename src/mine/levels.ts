/** The fictional mine has three distinct working horizons, joined by one vertical shaft. */
export const LEVELS = [
  { id: "L1", name: "Level 1", sections: ["Main access drive", "Crosscut and shaft station"] },
  { id: "L2", name: "Level 2", sections: ["West development", "Northern extraction and shaft"] },
  { id: "L3", name: "Level 3", sections: ["South decline", "Deep production and shaft"] },
] as const;

export type LevelId = (typeof LEVELS)[number]["id"];

export function getLevel(id: LevelId) {
  const level = LEVELS.find((entry) => entry.id === id);
  if (!level) throw new Error(`Unknown level ${id}`);
  return level;
}
