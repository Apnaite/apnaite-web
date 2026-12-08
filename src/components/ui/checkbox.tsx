import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

type CheckboxProps = Omit<ComponentProps<"input">, "type"> & { label: ReactNode };

/** Checkbox with its label, with a 44px tall tap area. */
export function Checkbox({ label, className, ...props }: CheckboxProps) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-center gap-2.5 text-sm", className)}>
      <input type="checkbox" className="m-0 size-4 accent-primary" {...props} />
      <span>{label}</span>
    </label>
  );
}
