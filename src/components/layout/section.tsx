import { cva, type VariantProps } from "class-variance-authority";
import type { ElementType } from "react";

import type { PolymorphicProps } from "@/lib/polymorphic";
import { cn } from "@/lib/utils";

const sectionVariants = cva("w-full", {
  variants: {
    tone: {
      default: "bg-background text-foreground",
      surface: "bg-surface text-surface-foreground",
      inverse: "scope-inverse bg-inverse",
    },
    spacing: {
      none: "",
      sm: "py-8 sm:py-10",
      md: "py-12 sm:py-16",
      lg: "py-16 sm:py-24",
    },
  },
  defaultVariants: { tone: "default", spacing: "md" },
});

type SectionProps<E extends ElementType> = PolymorphicProps<
  E,
  VariantProps<typeof sectionVariants>
>;

/** A full-width page band (homepage blocks, dark hero, footer). Put a <Container> inside. */
export function Section<E extends ElementType = "section">({
  as,
  tone,
  spacing,
  className,
  ...props
}: SectionProps<E>) {
  const Component = as ?? "section";
  return <Component className={cn(sectionVariants({ tone, spacing }), className)} {...props} />;
}
