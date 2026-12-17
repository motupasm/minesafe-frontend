import { Badge } from "@/components/ui/badge";
import { useApiStore } from "@/monitoring/api-store";

export function ActivityStrip() {
  const allAlerts = useApiStore((s) => s.alerts);
  const alerts = allAlerts.filter((alert) => alert.status !== "resolved").slice(0, 4);
  const access = useApiStore((s) => s.access);
  return (
    <section aria-label="Recent safety events" className="border-t border-border bg-surface px-4 py-3">
      <div className="flex items-baseline justify-between gap-3"><h2 className="text-xs font-medium text-muted">Recent safety events</h2><p className="font-mono text-xs text-faint">{access ? "API · 20s refresh" : "Not connected"}</p></div>
      {!access ? <p className="mt-2 text-sm text-muted">Sign in through Settings to load actual backend alerts.</p> : alerts.length === 0 ? <p className="mt-2 text-sm text-muted">No active alerts returned by the backend.</p> : <div className="mt-2 flex flex-wrap gap-2">{alerts.map((alert) => <div key={alert.id} className="flex items-center gap-2 rounded-md border border-border px-2 py-1 text-xs"><Badge tone={alert.severity === "evacuate" ? "evacuate" : alert.severity === "danger" ? "danger" : "warning"}>{alert.severity}</Badge><span className="text-fg">{alert.zone}</span><span className="text-muted">{alert.sensor}</span></div>)}</div>}
    </section>
  );
}
