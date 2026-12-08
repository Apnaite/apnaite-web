import { Minus, Plus } from "lucide-react";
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
          "flex min-h-[3.8rem] cursor-pointer list-none items-center justify-between gap-4 py-3 pl-px text-[0.9375rem] leading-[1.4] font-bold",
          "[&::-webkit-details-marker]:hidden",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
        )}
      >
        {title}
        <Plus aria-hidden className="mr-1.5 size-5 shrink-0 text-primary group-open:hidden" />
        <Minus
          aria-hidden
          className="mr-1.5 hidden size-5 shrink-0 text-primary group-open:block"
        />
      </summary>
      <div className="max-w-[68ch] pr-7 pb-5 pl-px text-sm leading-[1.65] text-muted-foreground">
        {children}
      </div>
    </details>
  );
}
