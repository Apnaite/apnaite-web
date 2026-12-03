import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit items-center gap-1 rounded-full font-semibold whitespace-nowrap [&_svg]:size-3.5",
  {
    variants: {
      variant: {
        /** Lime, strong: "+3 guests". */
        accent: "bg-accent text-accent-foreground",
        /** Lime, soft: "Accepting RSVPs", "Sample event". */
        "accent-subtle": "bg-accent-subtle text-accent-text",
        /** Teal, soft: neutral tags. */
        primary: "bg-primary-subtle text-foreground",
        outline: "border border-border text-muted-foreground",
        success: "bg-success-subtle text-success",
        warning: "bg-warning-subtle text-warning",
        danger: "bg-danger-subtle text-danger",
      },
      size: {
        sm: "px-2 py-0.5 text-[0.6875rem]",
        md: "px-2.5 py-1 text-xs",
      },
    },
    defaultVariants: { variant: "accent-subtle", size: "md" },
  },
);

type BadgeProps = ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

/** Small status pill. */
export function Badge({ variant, size, className, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}
