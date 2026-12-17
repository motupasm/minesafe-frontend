import type { MineAlert } from "@/monitoring/api";
import type { LevelId } from "@/mine/levels";

export type ZoneIdentity = {
  levelId: LevelId;
  id: string;
  code: string;
  name: string;
};

const normalize = (value: unknown) => String(value ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

/** Explicit demo-only mapping: the API provides a zone label, not spatial coordinates. */
const DEMO_ZONE_ALIASES: Record<string, string[]> = {
  "L2:proto-chamber": ["level2section4", "l2section4", "level2section04"],
};

export function alertMatchesZone(alert: MineAlert, zone: ZoneIdentity): boolean {
  if (alert.status === "resolved") return false;
  const value = normalize(alert.zone);
  if (!value) return false;

  const aliases = DEMO_ZONE_ALIASES[`${zone.levelId}:${zone.id.replace(/^l2-/, "")}`] ?? [];
  const candidates = [zone.name, zone.code, zone.id, ...aliases].map(normalize).filter(Boolean);
  return candidates.some((candidate) => value === candidate || (candidate.length >= 5 && value.includes(candidate)));
}

export function alertsForZone(alerts: MineAlert[], zone: ZoneIdentity): MineAlert[] {
  return alerts.filter((alert) => alertMatchesZone(alert, zone));
}

export function alertsForSensor(alerts: MineAlert[], serial: string): MineAlert[] {
  const key = normalize(serial);
  return alerts.filter((alert) => alert.status !== "resolved" && normalize(alert.sensor) === key);
}

export function severityForAlerts(alerts: MineAlert[]): "warning" | "danger" | "evacuate" | null {
  if (alerts.some((alert) => alert.severity === "evacuate")) return "evacuate";
  if (alerts.some((alert) => alert.severity === "danger")) return "danger";
  if (alerts.length) return "warning";
  return null;
}
