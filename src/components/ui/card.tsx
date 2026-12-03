import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ElementType } from "react";

import type { PolymorphicProps } from "@/lib/polymorphic";
import { cn } from "@/lib/utils";

const cardVariants = cva("flex flex-col overflow-hidden rounded-lg", {
  variants: {
    variant: {
      /** White card with a hairline border: most cards. */
      default: "scope-default border border-border bg-surface shadow-card",
      /** Cream card, for nested areas and side panels. */
      subtle: "scope-default border border-border bg-surface-subtle",
      /** Dark teal card ("Host overview"). Content inside switches to light colours. */
      inverse: "scope-inverse border border-transparent bg-inverse",
      /** No border or background, only the layout. */
      plain: "",
    },
    padding: {
      none: "",
      sm: "gap-3 p-3",
      md: "gap-4 p-5",
      lg: "gap-6 p-6 sm:p-8",
    },
    interactive: {
      true: "transition-shadow hover:shadow-popover focus-within:shadow-popover",
    },
  },
  defaultVariants: { variant: "default", padding: "md" },
});

type CardProps<E extends ElementType> = PolymorphicProps<E, VariantProps<typeof cardVariants>>;

/**
 * Card container. Compose with CardHeader, CardTitle, CardDescription, CardMedia, CardFooter.
 * <Card as="article" interactive>...</Card>
 */
export function Card<E extends ElementType = "div">({
  as,
  variant,
  padding,
  interactive,
  className,
  ...props
}: CardProps<E>) {
  const Component = as ?? "div";
  return (
    <Component
      className={cn(cardVariants({ variant, padding, interactive }), className)}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: ComponentProps<"header">) {
  return <header className={cn("flex flex-col gap-1", className)} {...props} />;
}

export function CardTitle<E extends ElementType = "h3">({
  as,
  className,
  ...props
}: PolymorphicProps<E>) {
  const Component = as ?? "h3";
  return (
    <Component
      className={cn("font-serif text-xl leading-snug font-medium tracking-tight", className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

/** Image area at the top of a card. Pass a next/image with `fill` as the child. */
export function CardMedia({
  className,
  ratio = "landscape",
  ...props
}: ComponentProps<"figure"> & { ratio?: "landscape" | "square" | "portrait" }) {
  return (
    <figure
      className={cn(
        "relative overflow-hidden rounded-md bg-surface-subtle [&_img]:object-cover",
        ratio === "landscape" && "aspect-[4/3]",
        ratio === "square" && "aspect-square",
        ratio === "portrait" && "aspect-[3/4]",
        className,
      )}
      {...props}
    />
  );
}

export function CardFooter({ className, ...props }: ComponentProps<"footer">) {
  return <footer className={cn("mt-auto flex items-center gap-2", className)} {...props} />;
}
