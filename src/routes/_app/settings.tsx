import { createFileRoute } from "@tanstack/react-router";
import { StagePage } from "@/components/shell/stage-page";
import { ApiConnection } from "@/components/shell/api-connection";

export const Route = createFileRoute("/_app/settings")({ component: SettingsPage });
function SettingsPage() {
  return <StagePage kicker="Configuration" title="Backend connection"><ApiConnection />
    <div className="mt-4 rounded-xl border border-border bg-surface p-4"><h3 className="text-sm font-medium text-fg">Connected API capabilities</h3><ul className="mt-3 space-y-2 font-mono text-xs text-muted"><li>POST /api/token/ — JWT sign-in</li><li>POST /api/token/refresh/ — token refresh endpoint</li><li>GET /api/alerts/ — alert feed (20-second polling)</li><li>POST /api/alerts/{"{id}"}/acknowledge/ — acknowledge</li><li>POST /api/alerts/{"{id}"}/resolve/ — resolve</li><li>GET /api/sensors/{"{serial}"}/readings/ — sensor history</li></ul><p className="mt-3 text-xs text-muted">No sensor catalogue or spatial endpoint is assumed. Sensor readings are queried by the real serial number you provide.</p></div>
  </StagePage>;
}
