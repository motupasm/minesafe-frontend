import { createFileRoute } from "@tanstack/react-router";
import { MapStage } from "@/components/map/map-stage";

export const Route = createFileRoute("/_app/")({
  component: MineMapPage,
});

function MineMapPage() {
  return <MapStage />;
}
