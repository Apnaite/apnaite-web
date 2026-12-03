import type { ElementType } from "react";

import type { PolymorphicProps } from "@/lib/polymorphic";
import { cn } from "@/lib/utils";

/** Centres content at the 1120px page width from Figma, with responsive side padding. */
export function Container<E extends ElementType = "div">({
  as,
  className,
  ...props
}: PolymorphicProps<E>) {
  const Component = as ?? "div";
  return <Component className={cn("container-page", className)} {...props} />;
}
