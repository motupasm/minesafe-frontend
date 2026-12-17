import { createFileRoute } from "@tanstack/react-router";
import { StagePage } from "@/components/shell/stage-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApiStore } from "@/monitoring/api-store";
import type { MineAlert } from "@/monitoring/api";

export const Route = createFileRoute("/_app/alerts")({ component: AlertsPage });
function tone(severity: string) {
  return severity === "evacuate"
    ? "evacuate"
    : severity === "danger"
      ? "danger"
      : severity === "warning"
        ? "warning"
        : "neutral";
}
function AlertsPage() {
  const access = useApiStore((s) => s.access);
  const alerts = useApiStore((s) => s.alerts);
  const loading = useApiStore((s) => s.loading);
  const error = useApiStore((s) => s.error);
  const acknowledge = useApiStore((s) => s.acknowledge);
  const resolve = useApiStore((s) => s.resolve);
  const sync = useApiStore((s) => s.syncAlerts);
  const active = alerts.filter((a) => a.status !== "resolved");
  return (
    <StagePage kicker="Live monitoring" title="Mine alerts">
      {!access ? (
        <p className="text-sm text-muted">
          Connect your Django account in Settings to load real alerts. No demonstration alerts are
          fabricated.
        </p>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Badge tone="neutral">{active.length} active</Badge>
            <Badge tone="warning">
              {active.filter((a) => a.severity === "warning").length} warning
            </Badge>
            <Badge tone="danger">
              {active.filter((a) => a.severity === "danger").length} danger
            </Badge>
            <Badge tone="evacuate">
              {active.filter((a) => a.severity === "evacuate").length} evacuate
            </Badge>
            <Button
              variant="outline"
              className="ml-auto"
              disabled={loading}
              onClick={() => void sync()}
            >
              Refresh
            </Button>
          </div>
          {error && (
            <p
              role="alert"
              className="mb-3 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300"
            >
              {error}
            </p>
          )}
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <p className="rounded-lg border border-border p-5 text-sm text-muted">
                No alerts returned by the API.
              </p>
            ) : (
              alerts.map((alert: MineAlert) => (
                <article key={alert.id} className="rounded-lg border border-border bg-surface p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={tone(alert.severity)}>{alert.severity}</Badge>
                    <Badge tone={alert.status === "resolved" ? "normal" : "neutral"}>
                      {alert.status}
                    </Badge>
                    <span className="ml-auto font-mono text-[10px] text-muted">{alert.id}</span>
                  </div>
                  <h3 className="mt-3 text-base font-medium text-fg">
                    {alert.zone || "Unspecified zone"}
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    Sensor: {alert.sensor || "Unknown"} · Reading: {alert.value ?? "—"}{" "}
                    {alert.unit || ""}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {alert.triggered_at || alert.created_at || alert.timestamp
                      ? new Date(
                          String(alert.triggered_at || alert.created_at || alert.timestamp),
                        ).toLocaleString()
                      : "Timestamp not supplied"}
                  </p>
                  {alert.status !== "resolved" && (
                    <div className="mt-3 flex gap-2">
                      {alert.status === "open" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void acknowledge(alert.id).catch(() => undefined)}
                        >
                          Acknowledge
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void resolve(alert.id).catch(() => undefined)}
                      >
                        Resolve
                      </Button>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </>
      )}
    </StagePage>
  );
}
