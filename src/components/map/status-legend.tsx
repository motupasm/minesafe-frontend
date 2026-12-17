import { Badge, type StatusTone } from "@/components/ui/badge";

const ITEMS: { tone: StatusTone; label: string }[] = [
  { tone: "normal", label: "Normal" },
  { tone: "warning", label: "Warning" },
  { tone: "danger", label: "Danger" },
  { tone: "evacuate", label: "Evacuate" },
  { tone: "offline", label: "Offline" },
];

export function StatusLegend() {
  return (
    <ul className="flex flex-wrap gap-1" aria-label="Status colours">
      {ITEMS.map((item) => (
        <li key={item.tone}>
          <Badge tone={item.tone}>{item.label}</Badge>
        </li>
      ))}
    </ul>
  );
}
