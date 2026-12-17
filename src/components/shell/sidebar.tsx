import { NavList } from "@/components/shell/nav-list";

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-surface lg:flex">
      <div className="flex h-14 items-center gap-3 border-b border-border px-4">
        <span className="grid size-8 place-items-center rounded-sm border border-border bg-surface-2 font-mono text-xs text-fg">
          MS
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium leading-none text-fg">MineSafe</p>
          <p className="mt-1 truncate text-xs text-faint">Monitoring</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <NavList />
      </div>
      <p className="border-t border-border px-4 py-3 font-mono text-xs text-faint">Stage 1 · Shell</p>
    </aside>
  );
}
