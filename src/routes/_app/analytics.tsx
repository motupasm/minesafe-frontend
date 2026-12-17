
import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { StagePage } from "@/components/shell/stage-page";
import { Button } from "@/components/ui/button";
import { useApiStore } from "@/monitoring/api-store";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export const Route = createFileRoute("/_app/analytics")({
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const access = useApiStore((s) => s.access);
  const sensors = useApiStore((s) => s.sensors);
  const readings = useApiStore((s) => s.readings);
  const readingsSerial = useApiStore((s) => s.readingsSerial);
  const loading = useApiStore((s) => s.loading);
  const error = useApiStore((s) => s.error);
  const loadReadings = useApiStore((s) => s.loadReadings);

  const [selectedSerial, setSelectedSerial] = useState("");

  useEffect(() => {
    if (
      sensors.length > 0 &&
      !sensors.some((sensor) => sensor.serial_number === selectedSerial)
    ) {
      setSelectedSerial(sensors[0].serial_number);
    }
  }, [sensors, selectedSerial]);

  useEffect(() => {
    if (access && selectedSerial) {
      void loadReadings(selectedSerial);
    }
  }, [access, selectedSerial, loadReadings]);

  const selectedSensor = sensors.find(
    (sensor) => sensor.serial_number === selectedSerial,
  );

  const sensorReadings = useMemo(() => {
    if (readingsSerial !== selectedSerial) return [];

    return readings
      .filter(
        (reading) =>
          Number.isFinite(Number(reading.value)) &&
          Number.isFinite(
            new Date(
              reading.recorded_at || reading.received_at || "",
            ).getTime(),
          ),
      )
      .sort(
        (a, b) =>
          new Date(
            a.recorded_at || a.received_at || "",
          ).getTime() -
          new Date(
            b.recorded_at || b.received_at || "",
          ).getTime(),
      );
  }, [readings, readingsSerial, selectedSerial]);

  const chartData = sensorReadings.map((reading) => {
    const date = new Date(
      reading.recorded_at || reading.received_at || "",
    );

    return {
      time: date.toLocaleString(),
      value: Number(reading.value),
    };
  });

  async function refresh() {
    if (selectedSerial) {
      await loadReadings(selectedSerial);
    }
  }

  return (
    <StagePage kicker="Analytics" title="Sensor analytics">
      {!access ? (
        <p className="rounded-lg border border-border p-4 text-sm text-muted">
          Sign in through Settings to view historical sensor readings.
        </p>
      ) : sensors.length === 0 ? (
        <p className="rounded-lg border border-border p-4 text-sm text-muted">
          No registered sensors were returned by the backend.
        </p>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="analytics-sensor"
                className="mb-2 block text-sm font-medium text-fg"
              >
                Select sensor
              </label>

              <select
                id="analytics-sensor"
                value={selectedSerial}
                onChange={(event) => setSelectedSerial(event.target.value)}
                className="w-full rounded-md border border-border bg-surface p-3 text-sm text-fg"
              >
                {sensors.map((sensor) => (
                  <option
                    key={sensor.id}
                    value={sensor.serial_number}
                  >
                    {sensor.serial_number} — {sensor.sensor_type_display}
                  </option>
                ))}
              </select>
            </div>

            <Button
              variant="outline"
              disabled={loading || !selectedSerial}
              onClick={() => void refresh()}
            >
              {loading ? "Loading…" : "Refresh readings"}
            </Button>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          {selectedSensor && (
            <div className="rounded-lg border border-border bg-surface p-4">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="font-medium text-fg">
                    {selectedSensor.serial_number}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {selectedSensor.sensor_type_display} ·{" "}
                    {selectedSensor.zone_name}
                  </p>
                </div>

                <p className="text-xs capitalize text-muted">
                  {selectedSensor.status}
                </p>
              </div>

              <div className="mt-5">
                <p className="mb-3 text-sm font-medium text-fg">
                  Historical reading trend
                </p>

                {loading && readingsSerial !== selectedSerial ? (
                  <p className="py-12 text-center text-sm text-muted">
                    Loading sensor readings…
                  </p>
                ) : sensorReadings.length >= 2 ? (
                  <div className="h-72 w-full">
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
                          hide={chartData.length > 8}
                        />
                        <YAxis
                          tick={{ fontSize: 10 }}
                          stroke="currentColor"
                          width={45}
                        />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="value"
                          name="Reading"
                          stroke="#e6ad36"
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="rounded-md border border-border p-6 text-center text-sm text-muted">
                    {sensorReadings.length === 1
                      ? "Only one reading is available. At least two readings are needed for a trend."
                      : "No historical readings are available for this sensor in the requested period."}
                  </p>
                )}
              </div>

              <div className="mt-5 border-t border-border pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-fg">
                    Reading history
                  </h3>
                  <span className="text-xs text-muted">
                    {sensorReadings.length} readings
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  {sensorReadings.slice(-20).reverse().map((reading, index) => (
                    <div
                      key={`${reading.recorded_at || reading.received_at}-${index}`}
                      className="flex flex-wrap justify-between gap-2 rounded-md border border-border p-3 text-sm"
                    >
                      <span className="text-fg">
                        {reading.value} {reading.unit}
                      </span>
                      <span className="text-xs text-muted">
                        {new Date(
                          reading.recorded_at ||
                          reading.received_at ||
                          "",
                        ).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <p className="text-xs text-muted">
            Analytics displays readings retrieved from the MineSafe
            backend. It does not generate sample telemetry.
          </p>
        </div>
      )}
    </StagePage>
  );
}
