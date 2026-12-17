
import { create } from "zustand";
import {
  apiRequest,
  ApiError,
  unwrapList,
  type MineAlert,
  type MineSensor,
  type SensorReading,
  type TokenPair,
} from "@/monitoring/api";

type ApiState = {
  access: string | null;
  refresh: string | null;
  username: string | null;
  alerts: MineAlert[];
  sensors: MineSensor[];
  sensorsLastSynced: string | null;
  readings: SensorReading[];
  readingsSerial: string | null;
  loading: boolean;
  error: string | null;
  lastSynced: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  syncAlerts: () => Promise<void>;
  syncSensors: () => Promise<void>;
  acknowledge: (id: string) => Promise<void>;
  resolve: (id: string) => Promise<void>;
  loadReadings: (serial: string) => Promise<void>;
};

function savedTokens() {
  if (typeof window === "undefined") return {} as Partial<TokenPair>;

  try {
    return JSON.parse(
      sessionStorage.getItem("minesafe.jwt") || "{}",
    ) as Partial<TokenPair>;
  } catch {
    return {};
  }
}

const initial = savedTokens();

async function authorizedRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const state = useApiStore.getState();

  if (!state.access) throw new Error("Sign in first.");

  try {
    return await apiRequest<T>(path, state.access, init);
  } catch (error) {
    if (
      !(error instanceof ApiError) ||
      error.status !== 401 ||
      !state.refresh
    ) {
      throw error;
    }

    const next = await apiRequest<TokenPair>(
      "/api/token/refresh/",
      undefined,
      {
        method: "POST",
        body: JSON.stringify({ refresh: state.refresh }),
      },
    );

    sessionStorage.setItem(
      "minesafe.jwt",
      JSON.stringify({
        access: next.access,
        refresh: next.refresh || state.refresh,
      }),
    );

    useApiStore.setState({
      access: next.access,
      refresh: next.refresh || state.refresh,
    });

    return apiRequest<T>(path, next.access, init);
  }
}

export const useApiStore = create<ApiState>((set, get) => ({
  access: initial.access || null,
  refresh: initial.refresh || null,
  username: null,

  alerts: [],
  sensors: [],
  sensorsLastSynced: null,

  readings: [],
  readingsSerial: null,

  loading: false,
  error: null,
  lastSynced: null,

  login: async (username, password) => {
    set({ loading: true, error: null });

    try {
      const tokens = await apiRequest<TokenPair>(
        "/api/token/",
        undefined,
        {
          method: "POST",
          body: JSON.stringify({ username, password }),
        },
      );

      if (!tokens.access || !tokens.refresh) {
        throw new Error(
          "The token endpoint did not return both access and refresh tokens.",
        );
      }

      sessionStorage.setItem(
        "minesafe.jwt",
        JSON.stringify(tokens),
      );

      set({
        access: tokens.access,
        refresh: tokens.refresh,
        username,
        loading: false,
        error: null,
      });

      await Promise.all([
        get().syncAlerts(),
        get().syncSensors(),
      ]);
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error
          ? error.message
          : "Login failed.",
      });

      throw error;
    }
  },

  logout: () => {
    sessionStorage.removeItem("minesafe.jwt");

    set({
      access: null,
      refresh: null,
      username: null,
      alerts: [],
      sensors: [],
      sensorsLastSynced: null,
      readings: [],
      readingsSerial: null,
      lastSynced: null,
      error: null,
    });
  },

  syncAlerts: async () => {
    const token = get().access;
    if (!token) return;

    set({ loading: true, error: null });

    try {
      const payload = await authorizedRequest<
        MineAlert[] | { results?: MineAlert[] }
      >("/api/alerts/");

      set({
        alerts: unwrapList(payload),
        loading: false,
        lastSynced: new Date().toISOString(),
        error: null,
      });
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error
          ? error.message
          : "Could not load alerts.",
      });
    }
  },

  syncSensors: async () => {
    const token = get().access;
    if (!token) return;

    try {
      const payload = await authorizedRequest<
        MineSensor[] | { results?: MineSensor[]; count?: number }
      >("/api/sensors/");

      set({
        sensors: unwrapList(payload),
        sensorsLastSynced: new Date().toISOString(),
      });
    } catch (error) {
      set({
        error: error instanceof Error
          ? error.message
          : "Could not load sensors.",
      });
    }
  },

  acknowledge: async (id) => {
    const token = get().access;
    if (!token) throw new Error("Sign in first.");

    try {
      await authorizedRequest(
        `/api/alerts/${encodeURIComponent(id)}/acknowledge/`,
        { method: "POST" },
      );

      await get().syncAlerts();
    } catch (error) {
      set({
        error: error instanceof Error
          ? error.message
          : "Could not acknowledge alert.",
      });

      throw error;
    }
  },

  resolve: async (id) => {
    const token = get().access;
    if (!token) throw new Error("Sign in first.");

    try {
      await authorizedRequest(
        `/api/alerts/${encodeURIComponent(id)}/resolve/`,
        { method: "POST" },
      );

      await get().syncAlerts();
    } catch (error) {
      set({
        error: error instanceof Error
          ? error.message
          : "Could not resolve alert.",
      });

      throw error;
    }
  },

  loadReadings: async (serial) => {
    const token = get().access;
    if (!token) throw new Error("Sign in first.");

    set({ loading: true, error: null });

    try {
      const payload = await authorizedRequest<
        SensorReading[] | { results?: SensorReading[] }
      >(
        `/api/sensors/${encodeURIComponent(serial)}/readings/`,
      );

      set({
        readings: unwrapList(payload),
        readingsSerial: serial,
        loading: false,
        error: null,
      });

      await get().syncAlerts();
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error
          ? error.message
          : "Could not load readings.",
      });
    }
  },
}));
