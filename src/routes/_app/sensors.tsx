
import { createFileRoute } from "@tanstack/react-router";
import { StagePage } from "@/components/shell/stage-page";
import { Button } from "@/components/ui/button";
import { useApiStore } from "@/monitoring/api-store";
import {
  alertsForSensor,
  severityForAlerts,
} from "@/monitoring/spatial-mapping";

export const Route = createFileRoute("/_app/sensors")({
  component: SensorsPage,
});

const FRESHNESS_WINDOW_MS = 5 * 60 * 1000;

function formatDate(value?: string | null) {
  if (!value) return "Not recorded";

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Invalid timestamp" : date.toLocaleString();
}

function getFreshness(value?: string | null) {
  if (!value) return "Unknown";

  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return "Unknown";

  return Date.now() - timestamp <= FRESHNESS_WINDOW_MS
    ? "Recently reporting"
    : "Stale";
}

function severityLabel(severity: string | null) {
  if (!severity) return "No active alert";

  return severity.charAt(0).toUpperCase() + severity.slice(1);
}

function SensorsPage() {
  const access = useApiStore((s) => s.access);
  const sensors = useApiStore((s) => s.sensors);
  const latestReadings = useApiStore((s) => s.latestReadings);
  const alerts = useApiStore((s) => s.alerts);
  const sensorsLastSynced = useApiStore((s) => s.sensorsLastSynced);
  const loading = useApiStore((s) => s.loading);
  const error = useApiStore((s) => s.error);
  const syncSensors = useApiStore((s) => s.syncSensors);
  const loadReadings = useApiStore((s) => s.loadReadings);

  const activeAlerts = alerts.filter((alert) => alert.status !== "resolved");
  const reportingCount = sensors.filter(
    (sensor) => getFreshness(sensor.last_seen_at) === "Recently reporting",
  ).length;
  const staleCount = sensors.filter(
    (sensor) => getFreshness(sensor.last_seen_at) === "Stale",
  ).length;

  return (
    <StagePage kicker="Live monitoring" title="Sensor health">
      {!access ? (
        <p>
          Connect your Django account in Settings to view registered sensors,
          readings and alert status.
        </p>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-fg">
                Mine sensor network
              </p>
              <p className="text-xs text-muted">
                Backend registration and telemetry overview
              </p>
            </div>

            <Button
              type="button"
              onClick={() => void syncSensors()}
              disabled={loading}
            >
              {loading ? "Refreshing…" : "Refresh sensors"}
            </Button>
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-300">
              {error}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <SummaryCard label="Registered" value={sensors.length} />
            <SummaryCard label="Recently reporting" value={reportingCount} />
            <SummaryCard label="Stale" value={staleCount} />
            <SummaryCard label="Active alerts" value={activeAlerts.length} />
          </div>

          <div className="rounded-lg border border-border bg-surface-2 p-3">
            <p className="text-xs font-medium text-fg">Reporting freshness</p>
            <p className="mt-1 text-xs text-muted">
              A sensor is considered recently reporting when its backend
              last-seen timestamp is within five minutes. This is a
              configurable demonstration threshold, not a mine-safety
              standard.
            </p>
            <p className="mt-2 text-xs text-muted">
              Catalogue last synced: {formatDate(sensorsLastSynced)}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-fg">
                Registered devices
              </h2>
              <span className="text-xs text-muted">
                {sensors.length} sensors
              </span>
            </div>

            {sensors.length === 0 ? (
              <div className="rounded-lg border border-border p-4 text-sm text-muted">
                No registered sensors were returned by the backend.
              </div>
            ) : (
              sensors.map((sensor) => {
                const reading = latestReadings[sensor.serial_number];
                const sensorAlerts = alertsForSensor(
                  alerts,
                  sensor.serial_number,
                );
                const severity = severityForAlerts(sensorAlerts);
                const freshness = getFreshness(sensor.last_seen_at);

                return (
                  <article
                    key={sensor.id}
                    className="rounded-lg border border-border bg-bg p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-sm font-semibold text-fg">
                          {sensor.serial_number}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {sensor.sensor_type_display}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <StatusPill
                          label={sensor.status}
                          positive={sensor.status === "active"}
                        />
                        <StatusPill
                          label={freshness}
                          positive={freshness === "Recently reporting"}
                        />
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <InfoItem
                        label="Backend zone"
                        value={sensor.zone_name || "Unassigned"}
                      />
                      <InfoItem
                        label="Last seen"
                        value={formatDate(sensor.last_seen_at)}
                      />
                      <InfoItem
                        label="Latest reading"
                        value={
                          reading
                            ? `${reading.value} ${reading.unit}`
                            : "No reading in the available 24-hour window"
                        }
                      />
                      <InfoItem
                        label="Reading timestamp"
                        value={formatDate(
                          reading?.recorded_at || reading?.received_at,
                        )}
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                      <div>
                        <p className="text-xs text-muted">Alert condition</p>
                        <p className="mt-1 text-sm font-medium text-fg">
                          {severityLabel(severity)}
                        </p>
                        {sensorAlerts.length > 0 && (
                          <p className="text-xs text-muted">
                            {sensorAlerts.length} unresolved alert
                            {sensorAlerts.length === 1 ? "" : "s"}
                          </p>
                        )}
                      </div>

                      <Button
                        type="button"
                        onClick={() => void loadReadings(sensor.serial_number)}
                      >
                        View reading history
                      </Button>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          <p className="text-xs text-muted">
            Development telemetry: these readings are backend test data.
            Hardware connectivity and physical sensor locations have not
            been verified. The 3D map coordinates remain provisional.
          </p>
        </div>
      )}
    </StagePage>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-lg border border-border bg-bg p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-fg">
        {value}
      </p>
    </div>
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 break-words text-sm text-fg">{value}</p>
    </div>
  );
}

function StatusPill({
  label,
  positive,
}: {
  label: string;
  positive: boolean;
}) {
  return (
    <span
      className={`rounded-full border px-2 py-1 text-xs ${
        positive
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          : "border-amber-500/30 bg-amber-500/10 text-amber-300"
      }`}
    >
      {label}
    </span>
  );
}
