import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export type ProgressTone = "primary" | "accent" | "muted" | "success" | "warning" | "danger";

const toneClasses: Record<ProgressTone, string> = {
  primary: "bg-primary",
  accent: "bg-accent",
  muted: "bg-border-strong/40",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

export type ProgressSegment = { label: string; value: number; tone: ProgressTone };

type ProgressBarProps = Omit<ComponentProps<"div">, "children"> & {
  segments: ProgressSegment[];
  /** Defaults to the sum of the segments. */
  total?: number;
};

/**
 * Bar split into coloured parts ("Family replies": attending / awaiting / declined).
 * Pair it with <ProgressLegend segments={...} /> for the list underneath.
 */
export function ProgressBar({ segments, total, className, ...props }: ProgressBarProps) {
  const sum = total ?? segments.reduce((acc, s) => acc + s.value, 0);
  const summary = segments.map((s) => `${s.label}: ${s.value}`).join(", ");

  return (
    <div
      role="img"
      aria-label={summary}
      className={cn("flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-border", className)}
      {...props}
    >
      {segments.map((segment) =>
        segment.value > 0 ? (
          <span
            key={segment.label}
            className={cn(
              "h-full first:rounded-l-full last:rounded-r-full",
              toneClasses[segment.tone],
            )}
            style={{ width: `${(segment.value / Math.max(sum, 1)) * 100}%` }}
          />
        ) : null,
      )}
    </div>
  );
}

type ProgressLegendProps = Omit<ComponentProps<"ul">, "children"> & { segments: ProgressSegment[] };

/** Dot + label + count rows under a ProgressBar. */
export function ProgressLegend({ segments, className, ...props }: ProgressLegendProps) {
  return (
    <ul className={cn("flex flex-col gap-1.5 text-sm", className)} {...props}>
      {segments.map((segment) => (
        <li key={segment.label} className="flex items-center gap-2">
          <span aria-hidden className={cn("size-2 rounded-full", toneClasses[segment.tone])} />
          <span className="text-muted-foreground">{segment.label}</span>
          <span className="ml-auto font-semibold tabular-nums">{segment.value}</span>
        </li>
      ))}
    </ul>
  );
}
