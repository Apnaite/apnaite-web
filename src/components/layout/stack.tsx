import { cva, type VariantProps } from "class-variance-authority";
import type { ElementType } from "react";

import type { PolymorphicProps } from "@/lib/polymorphic";
import { cn } from "@/lib/utils";

const gap = {
  0: "gap-0",
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
  8: "gap-8",
  10: "gap-10",
  12: "gap-12",
  16: "gap-16",
} as const;

const align = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
} as const;

const justify = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
} as const;

/* ---------------------------------------------------------------- Stack */

const stackVariants = cva("flex flex-col", {
  variants: { gap, align, justify },
  defaultVariants: { gap: 4 },
});

type StackProps<E extends ElementType> = PolymorphicProps<E, VariantProps<typeof stackVariants>>;

/** Puts children in a column with even spacing. */
export function Stack<E extends ElementType = "div">({
  as,
  gap,
  align,
  justify,
  className,
  ...props
}: StackProps<E>) {
  const Component = as ?? "div";
  return <Component className={cn(stackVariants({ gap, align, justify }), className)} {...props} />;
}

/* --------------------------------------------------------------- Inline */

const inlineVariants = cva("flex", {
  variants: {
    gap,
    align,
    justify,
    wrap: { true: "flex-wrap", false: "flex-nowrap" },
  },
  defaultVariants: { gap: 2, align: "center", wrap: true },
});

type InlineProps<E extends ElementType> = PolymorphicProps<E, VariantProps<typeof inlineVariants>>;

/** Puts children in a row (buttons, badges, icon + text). Wraps by default. */
export function Inline<E extends ElementType = "div">({
  as,
  gap,
  align,
  justify,
  wrap,
  className,
  ...props
}: InlineProps<E>) {
  const Component = as ?? "div";
  return (
    <Component
      className={cn(inlineVariants({ gap, align, justify, wrap }), className)}
      {...props}
    />
  );
}

/* ----------------------------------------------------------------- Grid */

const gridVariants = cva("grid grid-cols-1", {
  variants: {
    gap,
    cols: {
      1: "",
      2: "sm:grid-cols-2",
      3: "sm:grid-cols-2 lg:grid-cols-3",
      4: "grid-cols-2 lg:grid-cols-4",
    },
  },
  defaultVariants: { gap: 4, cols: 1 },
});

type GridProps<E extends ElementType> = PolymorphicProps<E, VariantProps<typeof gridVariants>>;

/** Responsive grid: 1 column on phones, `cols` columns on larger screens. */
export function Grid<E extends ElementType = "div">({
  as,
  gap,
  cols,
  className,
  ...props
}: GridProps<E>) {
  const Component = as ?? "div";
  return <Component className={cn(gridVariants({ gap, cols }), className)} {...props} />;
}
