import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { IconTile } from "./icon-tile";

type StatTileProps = Omit<ComponentProps<"div">, "children"> & {
  icon?: ReactNode;
  value: ReactNode;
  label: string;
};

/** Number tile from the Event overview: icon, big number, label ("84 Confirmed guests"). */
export function StatTile({ icon, value, label, className, ...props }: StatTileProps) {
  return (
    <div
      className={cn(
        "scope-default flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-card",
        className,
      )}
      {...props}
    >
      {icon ? (
        <IconTile size="sm" aria-hidden>
          {icon}
        </IconTile>
      ) : null}
      <dl className="flex flex-col-reverse gap-0.5">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="text-3xl font-semibold tracking-tight tabular-nums">{value}</dd>
      </dl>
    </div>
  );
}
