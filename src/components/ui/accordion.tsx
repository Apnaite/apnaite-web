import { Plus } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** List of questions ("Good to know."). Uses native <details>, so it works without JavaScript. */
export function Accordion({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col border-t border-border", className)} {...props} />;
}

type AccordionItemProps = Omit<ComponentProps<"details">, "title"> & {
  title: ReactNode;
  /** Items with the same name close each other, so only one stays open. */
  name?: string;
};

export function AccordionItem({ title, children, className, ...props }: AccordionItemProps) {
  return (
    <details className={cn("group border-b border-border", className)} {...props}>
      <summary
        className={cn(
          "flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-semibold",
          "[&::-webkit-details-marker]:hidden",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        )}
      >
        {title}
        <Plus
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-45"
        />
      </summary>
      <div className="pb-4 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </details>
  );
}
