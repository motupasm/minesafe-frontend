import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const tones = {
  normal: "border-normal/30 bg-normal/15 text-normal",
  warning: "border-warning/30 bg-warning/15 text-warning",
  danger: "border-danger/30 bg-danger/15 text-danger",
  evacuate: "border-evacuate/40 bg-evacuate/15 text-evacuate",
  offline: "border-border-strong bg-surface-2 text-muted",
  neutral: "border-border bg-surface text-muted",
} as const;

export type StatusTone = keyof typeof tones;

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: StatusTone;
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
