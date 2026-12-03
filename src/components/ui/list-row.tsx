import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

const listRowVariants = cva("flex items-center gap-3 rounded-md px-3 py-2.5", {
  variants: {
    variant: {
      /** Tinted row ("Welcome lunch ✓ Attending"). */
      tinted: "bg-primary-subtle",
      /** White row with a border. */
      outline: "border border-border bg-surface",
      plain: "px-0",
    },
  },
  defaultVariants: { variant: "outline" },
});

type ListRowProps = Omit<ComponentProps<"div">, "title"> &
  VariantProps<typeof listRowVariants> & {
    /** Icon or avatar on the left. */
    leading?: ReactNode;
    title: ReactNode;
    /** Small grey line under the title: "19 Dec · 12:30 pm". */
    description?: ReactNode;
    /** Status, count or action on the right. */
    trailing?: ReactNode;
  };

/**
 * One row in a list: function in an RSVP, function headcount, guest.
 * <ListRow title="Family dinner" description="20 Dec · 7:30 pm" trailing={<Badge>Attending</Badge>} />
 */
export function ListRow({
  variant,
  leading,
  title,
  description,
  trailing,
  className,
  ...props
}: ListRowProps) {
  return (
    <div className={cn(listRowVariants({ variant }), className)} {...props}>
      {leading}
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-semibold">{title}</span>
        {description ? (
          <span className="truncate text-xs text-muted-foreground">{description}</span>
        ) : null}
      </div>
      {trailing ? <div className="shrink-0 text-sm">{trailing}</div> : null}
    </div>
  );
}
