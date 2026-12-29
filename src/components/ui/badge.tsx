import * as React from "react";
import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-subtle text-muted",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

export type BadgeTone = keyof typeof tones;

export function Badge({
  tone = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium capitalize",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}

/** Same status colours everywhere (the phone app uses the same mapping). */
export function statusTone(status: string): BadgeTone {
  const s = status.toLowerCase().replace(/[\s-]/g, "_");
  if (s === "resolved") return "success";
  if (s === "in_progress" || s === "pending") return "warning";
  if (s === "rejected" || s === "reopened") return "danger";
  if (s === "closed") return "neutral";
  return "info";
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={statusTone(status)}>{status.replace(/[_-]/g, " ")}</Badge>
  );
}
