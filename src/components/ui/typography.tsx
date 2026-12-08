import { cva, type VariantProps } from "class-variance-authority";
import type { ElementType } from "react";

import type { PolymorphicProps } from "@/lib/polymorphic";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------- Heading */

const headingVariants = cva("font-serif font-medium text-balance", {
  variants: {
    size: {
      // Homepage hero: "Bring everyone together."
      display: "text-[clamp(3.2rem,8.14vw,8.25rem)] leading-[0.92] tracking-[-0.055em]",
      // Section titles: "From invite to headcount."
      xl: "text-[clamp(2.3rem,5.35vw,4.875rem)] leading-[1.02] tracking-[-0.045em]",
      // Page titles, panels: "Start with an invitation."
      lg: "text-[clamp(2.1rem,4.5vw,4.25rem)] leading-[1] tracking-[-0.045em]",
      // Card titles: "Create your invitation"
      md: "text-[clamp(1.4rem,2.1vw,1.875rem)] leading-[1.13] tracking-[-0.025em]",
      sm: "text-xl leading-snug tracking-[-0.015em]",
    },
  },
  defaultVariants: { size: "lg" },
});

const defaultHeadingTag = {
  display: "h1",
  xl: "h2",
  lg: "h1",
  md: "h3",
  sm: "h4",
} as const;

type HeadingProps<E extends ElementType> = PolymorphicProps<
  E,
  VariantProps<typeof headingVariants>
>;

/** Serif heading. `size` sets the look; `as` sets the tag (h1–h6) for correct page structure. */
export function Heading<E extends ElementType = "h2">({
  as,
  size,
  className,
  ...props
}: HeadingProps<E>) {
  const Component = as ?? defaultHeadingTag[size ?? "lg"];
  return <Component className={cn(headingVariants({ size }), className)} {...props} />;
}

/** The italic lime word in headings: "Bring your people <Highlight>together.</Highlight>" */
export function Highlight({ className, ...props }: React.ComponentProps<"em">) {
  return <em className={cn("font-serif text-highlight italic", className)} {...props} />;
}

/* ----------------------------------------------------------------- Text */

const textVariants = cva("", {
  variants: {
    size: {
      lg: "text-lg leading-relaxed",
      md: "text-base leading-relaxed",
      sm: "text-sm leading-normal",
      xs: "text-xs leading-normal",
    },
    tone: {
      default: "",
      muted: "text-muted-foreground",
      accent: "text-accent-text",
      success: "text-success",
      warning: "text-warning",
      danger: "text-danger",
    },
    weight: {
      regular: "font-normal",
      medium: "font-semibold",
      bold: "font-bold",
    },
  },
  defaultVariants: { size: "md", tone: "default", weight: "regular" },
});

type TextProps<E extends ElementType> = PolymorphicProps<E, VariantProps<typeof textVariants>>;

/** Body text. Renders a <p> by default; use as="span" for inline text. */
export function Text<E extends ElementType = "p">({
  as,
  size,
  tone,
  weight,
  className,
  ...props
}: TextProps<E>) {
  const Component = as ?? "p";
  return <Component className={cn(textVariants({ size, tone, weight }), className)} {...props} />;
}

/* -------------------------------------------------------------- Eyebrow */

/** Small uppercase label above a heading: "HOW IT WORKS". */
export function Eyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "text-[0.6875rem] leading-[1.3] font-[750] tracking-[0.16em] text-highlight uppercase",
        className,
      )}
      {...props}
    />
  );
}
