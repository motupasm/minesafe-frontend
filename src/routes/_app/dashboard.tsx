
import { createFileRoute } from "@tanstack/react-router";
import { StagePage } from "@/components/shell/stage-page";
import { Button } from "@/components/ui/button";
import { useApiStore } from "@/monitoring/api-store";

export const Route = createFileRoute("/_app/dashboard")({
  component: DashboardPage,
});

const FRESHNESS_WINDOW_MS = 5 * 60 * 1000;

function isRecentlyReporting(lastSeen: string | null) {
  if (!lastSeen) return false;

  const timestamp = new Date(lastSeen).getTime();

  return (
    Number.isFinite(timestamp) &&
    Date.now() - timestamp <= FRESHNESS_WINDOW_MS &&
    Date.now() >= timestamp
  );
}

function SummaryCard({
  label,
  value,
  description,
}: {
  label: string;
  value: number | string;
  description: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-fg">{value}</p>
      <p className="mt-1 text-xs text-muted">{description}</p>
    </div>
  );
}

function DashboardPage() {
  const access = useApiStore((s) => s.access);
  const sensors = useApiStore((s) => s.sensors);
  const alerts = useApiStore((s) => s.alerts);
  const loading = useApiStore((s) => s.loading);
  const error = useApiStore((s) => s.error);
  const lastSynced = useApiStore((s) => s.lastSynced);
  const syncAlerts = useApiStore((s) => s.syncAlerts);
  const syncSensors = useApiStore((s) => s.syncSensors);

  const activeAlerts = alerts.filter(
    (alert) => alert.status !== "resolved",
  );

  const reportingCount = sensors.filter((sensor) =>
    isRecentlyReporting(sensor.last_seen_at),
  ).length;

  const severityCounts = {
    warning: activeAlerts.filter(
      (alert) => alert.severity === "warning",
    ).length,
    danger: activeAlerts.filter(
      (alert) => alert.severity === "danger",
    ).length,
    evacuate: activeAlerts.filter(
      (alert) => alert.severity === "evacuate",
    ).length,
  };

  async function refresh() {
    await Promise.all([syncAlerts(), syncSensors()]);
  }

  return (
    <StagePage kicker="Overview" title="Mine operations overview">
      {!access ? (
        <div className="rounded-lg border border-border bg-surface p-5">
          <h2 className="font-medium text-fg">
            Sign in to view operational data
          </h2>
          <p className="mt-2 text-sm text-muted">
            Connect your Django account in Settings to load registered
            sensors, monitoring alerts and operational statistics.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-fg">
                Backend monitoring summary
              </p>
              <p className="text-xs text-muted">
                Operational data retrieved from MineSafe API.
              </p>
            </div>

            <Button
              variant="outline"
              disabled={loading}
              onClick={() => void refresh()}
            >
              {loading ? "Refreshing…" : "Refresh overview"}
            </Button>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <SummaryCard
              label="Registered sensors"
              value={sensors.length}
              description="Backend sensor catalogue"
            />
            <SummaryCard
              label="Recently reporting"
              value={reportingCount}
              description="Last seen within five minutes"
            />
            <SummaryCard
              label="Active alerts"
              value={activeAlerts.length}
              description="Unresolved alerts"
            />
            <SummaryCard
              label="Inactive / stale"
              value={sensors.length - reportingCount}
              description="Not recently reporting"
            />
          </div>

          <section className="rounded-lg border border-border bg-surface p-4">
            <h2 className="font-medium text-fg">
              Alert severity overview
            </h2>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <SummaryCard
                label="Warning"
                value={severityCounts.warning}
                description="Active"
              />
              <SummaryCard
                label="Danger"
                value={severityCounts.danger}
                description="Active"
              />
              <SummaryCard
                label="Evacuate"
                value={severityCounts.evacuate}
                description="Active"
              />
            </div>
          </section>

          <section className="rounded-lg border border-border bg-surface p-4">
            <h2 className="font-medium text-fg">
              Monitoring status
            </h2>
            <div className="mt-3 space-y-2 text-sm text-muted">
              <p>
                API session:{" "}
                <span className="text-fg">Authenticated</span>
              </p>
              <p>
                Sensor catalogue:{" "}
                <span className="text-fg">{sensors.length} devices</span>
              </p>
              <p>
                Alert records:{" "}
                <span className="text-fg">{alerts.length} records</span>
              </p>
              <p>
                Last alert sync:{" "}
                <span className="text-fg">
                  {lastSynced
                    ? new Date(lastSynced).toLocaleString()
                    : "Not available"}
                </span>
              </p>
            </div>
          </section>

          <p className="text-xs text-muted">
            Reporting freshness uses a configurable five-minute
            demonstration threshold. It is not a mine-safety standard.
            Dashboard statistics reflect data returned by the backend.
          </p>
        </div>
      )}
    </StagePage>
  );
}
