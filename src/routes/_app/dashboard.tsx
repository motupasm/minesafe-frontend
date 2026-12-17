import { createFileRoute } from "@tanstack/react-router";
import { StagePage } from "@/components/shell/stage-page";

export const Route = createFileRoute("/_app/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <StagePage kicker="Overview" title="Operations summary is not live">
      <p>
        This page will summarise open alerts and sensor coverage after sign-in. It does not show readings,
        counts, or zone safety yet.
      </p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <dt className="text-xs text-faint">Mine model</dt>
          <dd className="mt-1 text-fg">Not loaded</dd>
        </div>
        <div>
          <dt className="text-xs text-faint">API</dt>
          <dd className="mt-1 text-fg">Not connected</dd>
        </div>
        <div>
          <dt className="text-xs text-faint">Session</dt>
          <dd className="mt-1 text-fg">Signed out</dd>
        </div>
      </dl>
    </StagePage>
  );
}
