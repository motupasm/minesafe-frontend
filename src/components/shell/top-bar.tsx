import { useRouterState } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { PAGE_TITLES, type NavItem } from "@/components/shell/nav-items";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMapUi } from "@/monitoring/store";
import { useApiStore } from "@/monitoring/api-store";

function pageTitle(pathname: string) {
  if (pathname in PAGE_TITLES) return PAGE_TITLES[pathname as NavItem["to"]];
  return "MineSafe";
}

export function TopBar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const setSidebarOpen = useMapUi((state) => state.setSidebarOpen);
  const access = useApiStore((state) => state.access);
  const activeAlerts = useApiStore((state) => state.alerts).filter((alert) => alert.status !== "resolved").length;

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-3 lg:px-4">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Open navigation"
        onClick={() => setSidebarOpen(true)}
      >
        <Menu className="size-4" strokeWidth={1.75} />
      </Button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-fg">{pageTitle(pathname)}</p>
        <p className="truncate text-xs text-faint">{access ? `Backend connected · ${activeAlerts} active alerts` : "Mine layout · backend not connected"}</p>
      </div>
      <Badge tone={access ? "normal" : "offline"} title="Manage authentication in Settings.">
        <span className={`size-1.5 rounded-full ${access ? "bg-normal" : "bg-offline"}`} aria-hidden="true" />
        {access ? "API connected" : "Offline"}
      </Badge>
    </header>
  );
}
