
import { useRouterState } from "@tanstack/react-router";
import { Menu, Monitor, Moon, Sun } from "lucide-react";
import { PAGE_TITLES, type NavItem } from "@/components/shell/nav-items";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMapUi } from "@/monitoring/store";
import { useApiStore } from "@/monitoring/api-store";
import { useTheme } from "@/components/theme-provider";

function pageTitle(pathname: string) {
  if (pathname in PAGE_TITLES) return PAGE_TITLES[pathname as NavItem["to"]];
  return "MineSafe";
}

export function TopBar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const setSidebarOpen = useMapUi((state) => state.setSidebarOpen);
  const access = useApiStore((state) => state.access);
  const activeAlerts = useApiStore((state) => state.alerts).filter((alert) => alert.status !== "resolved").length;
  const { theme, setTheme } = useTheme();

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-surface px-2 sm:gap-3 sm:px-3 lg:px-4">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="shrink-0 lg:hidden"
        aria-label="Open navigation"
        onClick={() => setSidebarOpen(true)}
      >
        <Menu className="size-4" strokeWidth={1.75} />
      </Button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-fg">{pageTitle(pathname)}</p>
        <p className="hidden truncate text-xs text-faint sm:block">
          {access ? `Backend connected · ${activeAlerts} active alerts` : "Mine layout · backend not connected"}
        </p>
      </div>

      <label className="flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-bg px-2 py-1.5 text-xs text-muted">
        {theme === "light" ? (
          <Sun className="size-3.5" />
        ) : theme === "dark" ? (
          <Moon className="size-3.5" />
        ) : (
          <Monitor className="size-3.5" />
        )}
        <span className="sr-only">Appearance</span>
        <select
          aria-label="Appearance"
          value={theme}
          onChange={(event) => setTheme(event.target.value as "light" | "dark" | "system")}
          className="max-w-[76px] bg-transparent text-xs text-fg outline-none sm:max-w-none"
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="system">System</option>
        </select>
      </label>

      <Badge tone={access ? "normal" : "offline"} title="Manage authentication in Settings.">
        <span className={`size-1.5 rounded-full ${access ? "bg-normal" : "bg-offline"}`} aria-hidden="true" />
        <span className="hidden sm:inline">{access ? "API connected" : "Offline"}</span>
        <span className="sm:hidden">{access ? "Online" : "Offline"}</span>
      </Badge>
    </header>
  );
}
