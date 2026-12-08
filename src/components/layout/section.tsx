import { cva, type VariantProps } from "class-variance-authority";
import type { ElementType } from "react";

import type { PolymorphicProps } from "@/lib/polymorphic";
import { cn } from "@/lib/utils";

const sectionVariants = cva("w-full scroll-mt-[88px]", {
  variants: {
    tone: {
      default: "bg-background text-foreground",
      /** Lighter cream band ("How it works", "Good to know"). */
      subtle: "bg-surface-subtle text-foreground",
      /** Soft green band ("See it in action"). */
      tint: "bg-tint text-foreground",
      surface: "bg-surface text-surface-foreground",
      /** Brand teal: hero, closing call to action. */
      brand: "scope-inverse bg-primary",
      /** Darkest teal: header, footer. */
      inverse: "scope-inverse bg-inverse",
    },
    spacing: {
      none: "",
      sm: "py-[clamp(2.8rem,6vw,5.6rem)]",
      md: "py-[clamp(2.8rem,6.7vw,5.45rem)]",
      lg: "py-[clamp(4rem,8vw,7rem)]",
    },
  },
  defaultVariants: { tone: "default", spacing: "lg" },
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
