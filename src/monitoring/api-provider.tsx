
import { useEffect } from "react";
import { useApiStore } from "@/monitoring/api-store";

export function ApiProvider() {
  const access = useApiStore((s) => s.access);
  const syncAlerts = useApiStore((s) => s.syncAlerts);
  const syncSensors = useApiStore((s) => s.syncSensors);

  useEffect(() => {
    if (!access) return;

    const sync = () => {
      void syncAlerts();
      void syncSensors();
    };

    sync();

    const timer = window.setInterval(sync, 20_000);

    return () => window.clearInterval(timer);
  }, [access, syncAlerts, syncSensors]);

  return null;
}
