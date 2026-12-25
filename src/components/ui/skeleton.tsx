import { cn } from "@/lib/utils";

/** A grey block that stands in for content that is still loading. Size it with `className`. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden data-skeleton className={cn("rounded-md", className)} />;
}
