import type { ReactNode } from "react";
import { Sidebar } from "@/components/shell/sidebar";
import { TopBar } from "@/components/shell/top-bar";
import { NavList } from "@/components/shell/nav-list";
import { Sheet } from "@/components/ui/sheet";
import { useMapUi } from "@/monitoring/store";
import { ApiProvider } from "@/monitoring/api-provider";

export function AppShell({ children }: { children: ReactNode }) {
  const sidebarOpen = useMapUi((state) => state.sidebarOpen);
  const setSidebarOpen = useMapUi((state) => state.setSidebarOpen);

  return (
    <div className="flex h-dvh min-h-0 bg-bg text-fg">
      <ApiProvider />
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <div className="min-h-0 flex-1">{children}</div>
      </div>
      <Sheet
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
        side="left"
        title="MineSafe"
        description="Monitoring sections"
      >
        <div className="p-3">
          <NavList onNavigate={() => setSidebarOpen(false)} />
        </div>
      </Sheet>
    </div>
  );
}
