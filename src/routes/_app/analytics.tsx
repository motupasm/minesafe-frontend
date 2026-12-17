import { createFileRoute } from "@tanstack/react-router";
import { StagePage } from "@/components/shell/stage-page";

export const Route = createFileRoute("/_app/analytics")({
  component: AnalyticsPage,
});

function AnalyticsPage() {
  return (
    <StagePage kicker="Analytics" title="No series to chart">
      <p>
        History charts will plot readings from a known sensor serial. There is no serial linked, and this
        stage does not draw a sample series.
      </p>
    </StagePage>
  );
}
