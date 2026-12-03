import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const iconTileVariants = cva("inline-grid shrink-0 place-items-center", {
  variants: {
    variant: {
      /** Soft teal square: stat tiles, feature lists. */
      subtle: "bg-primary-subtle text-foreground",
      /** Solid teal square with a number: "1 Send a private invite". */
      solid: "bg-primary text-primary-foreground",
      accent: "bg-accent text-accent-foreground",
      success: "bg-success-subtle text-success",
      warning: "bg-warning-subtle text-warning",
      danger: "bg-danger-subtle text-danger",
    },
    size: {
      sm: "size-6 rounded-sm text-xs font-bold [&_svg]:size-3.5",
      md: "size-8 rounded-md text-sm font-bold [&_svg]:size-4",
      lg: "size-10 rounded-md text-base font-bold [&_svg]:size-5",
    },
  },
  defaultVariants: { variant: "subtle", size: "md" },
});

type IconTileProps = ComponentProps<"span"> & VariantProps<typeof iconTileVariants>;

/**
 * A small square holding an icon or a step number.
 * <IconTile><Users aria-hidden /></IconTile>   <IconTile variant="solid" size="sm">1</IconTile>
 */
export function IconTile({ variant, size, className, ...props }: IconTileProps) {
  return <span className={cn(iconTileVariants({ variant, size }), className)} {...props} />;
}
