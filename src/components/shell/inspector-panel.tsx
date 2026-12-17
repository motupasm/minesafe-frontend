
import type { ReactNode } from "react";
import { useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMapUi } from "@/monitoring/store";
import { useApiStore } from "@/monitoring/api-store";
import {
  alertsForSensor,
  alertsForZone,
  severityForAlerts,
} from "@/monitoring/spatial-mapping";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

function Block({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-border px-4 py-4 last:border-b-0">
      <h2 className="text-xs font-medium text-muted">{title}</h2>
      <div className="mt-2 text-sm text-fg">{children}</div>
    </section>
  );
}

export function InspectorPanel() {
  const selected = useMapUi((state) => state.selectedFeature);

  const allAlerts = useApiStore((state) => state.alerts);
  const registeredSensors = useApiStore((state) => state.sensors);

  const alerts = allAlerts.filter(
    (alert) => alert.status !== "resolved"
  );

  const readings = useApiStore((state) => state.readings);
  const loadReadings = useApiStore((state) => state.loadReadings);
  const readingsSerial = useApiStore((state) => state.readingsSerial);
  const readingsLoading = useApiStore((state) => state.loading);

  const acknowledge = useApiStore((state) => state.acknowledge);
  const resolve = useApiStore((state) => state.resolve);
  const apiError = useApiStore((state) => state.error);

  const selectedSerial =
    selected?.kind === "sensor" && selected.linked
      ? selected.serial
      : null;

  const selectedBackendSensor = selectedSerial
    ? registeredSensors.find(
        (sensor) => sensor.serial_number === selectedSerial
      )
    : undefined;

  useEffect(() => {
    if (!selectedSerial) return;

    const timer = window.setInterval(() => {
      void loadReadings(selectedSerial);
    }, 20_000);

    return () => window.clearInterval(timer);
  }, [selectedSerial, loadReadings]);

  if (!selected) {
    return (
      <div>
        <Block title="Selection">
          <p className="text-muted">Nothing selected.</p>
          <p className="mt-2 text-muted">
            Select one of the six fictional mine sections or a detector
            marker to inspect its map placement.
          </p>
        </Block>

        <Block title="Map data">
          <Badge tone="offline">Demonstration geometry</Badge>
          <p className="mt-2 text-muted">
            The backend supplies registered sensors, alerts and readings.
            Mine geometry and sensor coordinates remain demonstration data.
          </p>
        </Block>

        <Block title="Monitoring data">
          <p className="font-mono text-muted">—</p>
          <p className="mt-2 text-muted">
            Live alerts are loaded after sign-in. Spatial mapping uses
            explicit zone-name matches; unmatched alerts remain in the
            Alerts page.
          </p>
        </Block>
      </div>
    );
  }

  if (selected.kind === "zone") {
    const zoneAlerts = alertsForZone(alerts, {
      levelId: selected.levelId,
      id: selected.id.replace(/^l[123]-/, ""),
      code: selected.code,
      name: selected.name,
    });

    const severity = severityForAlerts(zoneAlerts);

    return (
      <div>
        <Block title="Selected zone">
          <p className="font-mono text-xs tracking-wider text-muted">
            {selected.code}
          </p>
          <h3 className="mt-1 text-lg font-medium text-fg">
            {selected.name}
          </h3>
          <p className="mt-2 text-sm text-muted">
            {selected.description}
          </p>
        </Block>

        <Block title="Location">
          <p>
            {selected.levelId === "L1"
              ? "Level 1"
              : selected.levelId === "L2"
                ? "Level 2"
                : "Level 3"}
          </p>
          <p className="mt-1 font-mono text-xs text-faint">
            ID: {selected.id}
          </p>
        </Block>

        <Block title="Safety status">
          {severity ? (
            <>
              <Badge tone={severity}>
                {severity.toUpperCase()} · {zoneAlerts.length} active alert(s)
              </Badge>

              <div className="mt-3 space-y-3">
                {zoneAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-md border border-border p-3"
                  >
                    <p className="font-medium text-fg">
                      {alert.sensor || "Unknown sensor"} · {alert.value}{" "}
                      {alert.unit}
                    </p>

                    <p className="mt-1 text-xs capitalize text-muted">
                      {alert.severity} · {alert.status}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      {alert.triggered_at ||
                      alert.created_at ||
                      alert.timestamp
                        ? new Date(
                            String(
                              alert.triggered_at ||
                              alert.created_at ||
                              alert.timestamp
                            )
                          ).toLocaleString()
                        : "Timestamp unavailable"}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {alert.status === "open" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            void acknowledge(alert.id).catch(() => undefined)
                          }
                        >
                          Acknowledge
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          void resolve(alert.id).catch(() => undefined)
                        }
                      >
                        Resolve
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <Badge tone="offline">No mapped alert</Badge>
              <p className="mt-2 text-muted">
                No active backend alert matches this zone. This does not
                certify the zone as safe.
              </p>
            </>
          )}

          {apiError && (
            <p role="alert" className="mt-2 text-xs text-red-400">
              {apiError}
            </p>
          )}
        </Block>
      </div>
    );
  }

  const sensorAlerts = alertsForSensor(
    alerts,
    selected.serial || selected.name
  );

  const sensorReadings =
    selected.serial && readingsSerial === selected.serial
      ? readings
          .filter(
            (reading) =>
              Number.isFinite(Number(reading.value)) &&
              Number.isFinite(
                new Date(
                  reading.recorded_at || reading.received_at || ""
                ).getTime()
              )
          )
          .sort(
            (a, b) =>
              new Date(
                a.recorded_at || a.received_at || ""
              ).getTime() -
              new Date(
                b.recorded_at || b.received_at || ""
              ).getTime()
          )
      : [];

  const latestReading = sensorReadings.at(-1);

  const chartData = sensorReadings.map((reading) => ({
    time: new Date(
      reading.recorded_at || reading.received_at || ""
    ).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    value: Number(reading.value),
  }));

  return (
    <div>
      <Block title="Selected sensor placement">
        <p className="font-mono text-xs tracking-wider text-muted">
          {selected.id}
        </p>

        <h3 className="mt-1 text-lg font-medium text-fg">
          {selected.name}
        </h3>

        <p className="mt-1 text-sm capitalize text-muted">
          {selected.sensorType}
        </p>
      </Block>

      <Block title="Location">
        <p>
          {selected.levelId === "L1"
            ? "Level 1"
            : selected.levelId === "L2"
              ? "Level 2"
              : "Level 3"}
        </p>

        {selected.mappedZone ? (
          <>
            <p className="mt-2 font-medium text-fg">
              {selected.mappedZone.name}
            </p>
            <p className="font-mono text-xs text-muted">
              {selected.mappedZone.code}
            </p>
            <p className="mt-2 text-xs text-muted">
              Provisional frontend spatial association.
            </p>
          </>
        ) : (
          <p className="mt-2 text-xs text-muted">
            No spatial zone association configured.
          </p>
        )}
      </Block>

      <Block title="Registration">
        {selectedBackendSensor ? (
          <>
            <Badge tone="normal">
              Backend registered · {selectedBackendSensor.serial_number}
            </Badge>

            <div className="mt-3 space-y-2">
              <div>
                <p className="text-xs text-muted">Backend sensor type</p>
                <p>{selectedBackendSensor.sensor_type_display}</p>
              </div>

              <div>
                <p className="text-xs text-muted">Backend zone</p>
                <p>{selectedBackendSensor.zone_name}</p>
              </div>

              <div>
                <p className="text-xs text-muted">Backend status</p>
                <p className="capitalize">
                  {selectedBackendSensor.status}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted">Last reported</p>
                <p>
                  {selectedBackendSensor.last_seen_at
                    ? new Date(
                        selectedBackendSensor.last_seen_at
                      ).toLocaleString()
                    : "No report timestamp"}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs text-muted">
              Backend registration is confirmed. The 3D position and
              spatial association remain provisional frontend mappings.
            </p>
          </>
        ) : (
          <>
            <Badge tone="offline">Not registered</Badge>
            <p className="mt-2 text-muted">
              This is a prototype map marker without a matching backend
              sensor record.
            </p>
          </>
        )}
      </Block>

      <Block title="Monitoring data">
        {latestReading ? (
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-muted">
              LATEST READING · {selected.serial}
            </p>

            <p className="mt-1 text-3xl font-semibold text-fg">
              {latestReading.value}{" "}
              <span className="text-base font-normal text-muted">
                {latestReading.unit}
              </span>
            </p>

            <p className="mt-1 text-xs text-muted">
              Recorded:{" "}
              {new Date(
                latestReading.recorded_at ||
                latestReading.received_at ||
                ""
              ).toLocaleString()}
            </p>

            <Badge tone="normal">Historical measurement</Badge>
          </div>
        ) : (
          <p className="text-sm text-muted">
            No sensor readings available yet.
          </p>
        )}

        {sensorAlerts.length ? (
          <div className="mt-3 space-y-3">
            {sensorAlerts.map((alert) => (
              <div
                key={alert.id}
                className="rounded-md border border-border p-3"
              >
                <Badge
                  tone={
                    alert.severity === "evacuate"
                      ? "evacuate"
                      : alert.severity === "danger"
                        ? "danger"
                        : "warning"
                  }
                >
                  {alert.severity.toUpperCase()}
                </Badge>

                <p className="mt-2 font-medium text-fg">
                  {alert.value} {alert.unit}
                </p>

                <p className="mt-1 text-xs capitalize text-muted">
                  Status: {alert.status}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Backend zone: {alert.zone}
                </p>

                <p className="mt-2 text-xs text-muted">
                  Triggered:{" "}
                  {alert.triggered_at
                    ? new Date(alert.triggered_at).toLocaleString()
                    : "Unavailable"}
                </p>

                {alert.acknowledged_at && (
                  <p className="mt-1 text-xs text-muted">
                    Acknowledged:{" "}
                    {new Date(
                      alert.acknowledged_at
                    ).toLocaleString()}
                    {alert.acknowledged_by
                      ? ` · ${alert.acknowledged_by}`
                      : ""}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  {alert.status === "open" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        void acknowledge(alert.id).catch(() => undefined)
                      }
                    >
                      Acknowledge
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void resolve(alert.id).catch(() => undefined)
                    }
                  >
                    Resolve
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 font-mono text-muted">
            No active alert for this sensor.
          </p>
        )}

        {selected.serial && (
          <div className="mt-4">
            <p className="mb-3 text-xs font-medium text-muted">
              READING TREND · {selected.serial}
            </p>

            {sensorReadings.length >= 2 ? (
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid
                      stroke="currentColor"
                      opacity={0.12}
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 10 }}
                      stroke="currentColor"
                      opacity={0.6}
                    />
                    <YAxis
                      tick={{ fontSize: 10 }}
                      stroke="currentColor"
                      opacity={0.6}
                      width={35}
                    />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="value"
                      name="Concentration"
                      stroke="#e6ad36"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-xs text-muted">
                At least two readings are needed to display a trend.
              </p>
            )}

            <p className="mb-2 mt-4 text-xs font-medium text-muted">
              READING HISTORY · LATEST 20
            </p>

            {readingsLoading && (
              <p className="mb-2 text-xs text-muted">
                Loading readings…
              </p>
            )}

            {sensorReadings.length ? (
              <div className="space-y-2">
                {[...sensorReadings]
                  .reverse()
                  .slice(0, 20)
                  .map((reading, index) => (
                    <div
                      key={reading.id || index}
                      className="flex items-center justify-between gap-2 border-b border-border py-2"
                    >
                      <span className="text-sm font-medium text-fg">
                        {reading.value} {reading.unit}
                      </span>

                      <span className="text-right text-xs text-muted">
                        {new Date(
                          reading.recorded_at ||
                          reading.received_at ||
                          ""
                        ).toLocaleString()}
                      </span>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-xs text-muted">
                No historical readings returned.
              </p>
            )}

            <p className="mt-3 text-xs text-muted">
              Test readings are simulated development data, not live
              hardware measurements.
            </p>
          </div>
        )}

        {apiError && (
          <p role="alert" className="mt-2 text-xs text-red-400">
            {apiError}
          </p>
        )}
      </Block>
    </div>
  );
}
