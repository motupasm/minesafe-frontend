import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { StagePage } from "@/components/shell/stage-page";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useApiStore } from "@/monitoring/api-store";

export const Route = createFileRoute("/_app/sensors")({ component: SensorsPage });
function SensorsPage() {
  const access = useApiStore((s) => s.access); const readings = useApiStore((s) => s.readings); const serial = useApiStore((s) => s.readingsSerial); const loading = useApiStore((s) => s.loading); const error = useApiStore((s) => s.error); const load = useApiStore((s) => s.loadReadings);
  const [input, setInput] = useState("");
  return <StagePage kicker="Live monitoring" title="Sensor readings">
    {!access ? <p className="text-sm text-muted">Connect your Django account in Settings before requesting sensor history.</p> : <>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); void load(input.trim()); }}><input aria-label="Sensor serial" placeholder="Enter a registered sensor serial" value={input} onChange={(e) => setInput(e.target.value)} required className="h-10 min-w-0 flex-1 rounded-md border border-border bg-bg px-3 text-sm text-fg"/><Button type="submit" disabled={loading}>{loading ? "Loading…" : "Load readings"}</Button></form>
      <p className="mt-2 text-xs text-muted">The current API exposes readings by serial, but does not expose a sensor catalogue. Enter a real registered serial; map placeholders are not treated as real devices.</p>
      {error && <p role="alert" className="mt-3 text-xs text-red-300">{error}</p>}
      {serial && <div className="mt-5"><div className="mb-3 flex items-center gap-2"><h3 className="text-sm font-medium text-fg">History · {serial}</h3><Badge tone="neutral">{readings.length} readings</Badge></div><div className="overflow-x-auto rounded-lg border border-border"><table className="w-full text-left text-sm"><thead className="bg-surface-2 text-xs text-muted"><tr><th className="p-3">Recorded</th><th className="p-3">Value</th><th className="p-3">Unit</th></tr></thead><tbody>{readings.map((r, i) => <tr key={r.id || `${r.recorded_at}-${i}`} className="border-t border-border"><td className="p-3 text-muted">{r.recorded_at || r.received_at ? new Date(String(r.recorded_at || r.received_at)).toLocaleString() : "—"}</td><td className="p-3 font-mono text-fg">{r.value}</td><td className="p-3 text-muted">{r.unit}</td></tr>)}</tbody></table>{readings.length === 0 && <p className="p-4 text-sm text-muted">No readings returned.</p>}</div></div>}
    </>}
  </StagePage>;
}
