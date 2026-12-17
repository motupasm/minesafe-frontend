export const MINESAFE_API_BASE = (import.meta.env.VITE_MINESAFE_API_URL || "https://mine-safe.onrender.com").replace(/\/$/, "");

export type MineAlert = {
  id: string;
  severity: "warning" | "danger" | "evacuate" | string;
  status: "open" | "acknowledged" | "resolved" | string;
  sensor: string;
  zone: string;
  value: number | string;
  unit: string;
  created_at?: string;
  triggered_at?: string;
  timestamp?: string;
  acknowledged_by?: string | null;
  acknowledged_at?: string | null;
  resolved_by?: string | null;
  resolved_at?: string | null;
  [key: string]: unknown;
};


export type MineSensor = {
  id: string;
  serial_number: string;
  sensor_type: string;
  sensor_type_display: string;
  zone: string;
  zone_name: string;
  status: "active" | "inactive" | "faulty" | string;
  last_seen_at: string | null;
};


export type SensorReading = {
  id?: string;
  value: number | string;
  unit: string;
  recorded_at?: string;
  received_at?: string;
};

export type TokenPair = { access: string; refresh: string };

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); this.name = "ApiError"; }
}

export async function apiRequest<T>(path: string, token?: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${MINESAFE_API_BASE}${path}`, { ...init, headers });
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    let detail = body;
    try {
      const parsed = JSON.parse(body) as { detail?: string; non_field_errors?: string[] };
      detail = parsed.detail || parsed.non_field_errors?.join(" ") || body;
    } catch { /* keep response text */ }
    throw new ApiError(detail || `API request failed (${response.status})`, response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function unwrapList<T>(payload: T[] | { results?: T[] }): T[] {
  return Array.isArray(payload) ? payload : Array.isArray(payload.results) ? payload.results : [];
}
