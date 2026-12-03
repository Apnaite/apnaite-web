import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const avatarVariants = cva(
  "inline-grid shrink-0 place-items-center rounded-full font-bold uppercase select-none",
  {
    variants: {
      variant: {
        accent: "bg-accent text-accent-foreground",
        primary: "bg-primary-subtle text-foreground",
      },
      size: {
        sm: "size-7 text-[0.625rem]",
        md: "size-9 text-xs",
        lg: "size-12 text-sm",
      },
    },
    defaultVariants: { variant: "accent", size: "md" },
  },
);

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/);
  return (
    (parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")
  ).toUpperCase();
}

type AvatarProps = Omit<ComponentProps<"span">, "children"> &
  VariantProps<typeof avatarVariants> & { name: string };

/** Initials in a circle: <Avatar name="Aditi Mehta" /> shows "AM". */
export function Avatar({ name, variant, size, className, ...props }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(avatarVariants({ variant, size }), className)}
      {...props}
    >
      {initialsOf(name)}
    </span>
  );
}
