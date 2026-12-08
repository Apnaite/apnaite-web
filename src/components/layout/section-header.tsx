import type { ReactNode } from "react";

import { Eyebrow, Heading } from "@/components/ui";
import { cn } from "@/lib/utils";

type SectionHeaderProps = {
  /** Small uppercase label above the title. */
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Short text shown to the right of the title on larger screens. */
  description?: ReactNode;
  /** Button or link shown on the right, under the description. */
  action?: ReactNode;
  /** Heading tag. Sections use h2; the page title is the only h1. */
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
};

/**
 * Title block at the top of a section: eyebrow + big serif title on the left,
 * description (and optional action) on the right, aligned to the bottom.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  as = "h2",
  id,
  className,
}: SectionHeaderProps) {
  return (
    <header
      className={cn(
        "mb-6 grid items-end gap-3.5 sm:mb-[2.375rem] md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:gap-x-12 md:gap-y-6",
        className,
      )}
    >
      <span className="flex flex-col gap-4">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <Heading as={as} id={id} size="xl">
          {title}
        </Heading>
      </span>
      {description || action ? (
        <span className="flex flex-col items-start gap-4 pb-1">
          {description ? (
            <p className="max-w-[30ch] text-[clamp(0.9375rem,1.35vw,1.125rem)] leading-[1.57] text-muted-foreground">
              {description}
            </p>
          ) : null}
          {action}
        </span>
      ) : null}
    </header>
  );
}
