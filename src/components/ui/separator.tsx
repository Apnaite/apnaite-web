import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type SeparatorProps = ComponentProps<"hr"> & { orientation?: "horizontal" | "vertical" };

/** Thin divider line. */
export function Separator({ orientation = "horizontal", className, ...props }: SeparatorProps) {
  return (
    <hr
      aria-orientation={orientation}
      className={cn(
        "shrink-0 border-0 bg-border",
        orientation === "horizontal" ? "h-px w-full" : "h-auto w-px self-stretch",
        className,
      )}
      {...props}
    />
  );
}
