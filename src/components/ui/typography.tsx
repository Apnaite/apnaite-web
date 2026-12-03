import { cva, type VariantProps } from "class-variance-authority";
import type { ElementType } from "react";

import type { PolymorphicProps } from "@/lib/polymorphic";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------- Heading */

const headingVariants = cva("font-serif font-medium tracking-tight text-balance", {
  variants: {
    size: {
      display: "text-5xl leading-[1.05] sm:text-6xl lg:text-7xl", // homepage hero
      xl: "text-4xl leading-tight sm:text-5xl", // section titles: "See it in action."
      lg: "text-3xl leading-tight sm:text-4xl", // page titles: "Mehta Family Reunion"
      md: "text-2xl leading-snug", // card titles: "Family RSVP"
      sm: "text-xl leading-snug",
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

/** Small uppercase label above a heading: "INVITATIONS & EVENT PLANNING". */
export function Eyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      className={cn("text-xs font-semibold tracking-[0.08em] text-highlight uppercase", className)}
      {...props}
    />
  );
}
