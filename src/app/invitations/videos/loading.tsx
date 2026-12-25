import { Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <main id="main" aria-busy className="min-h-dvh px-[clamp(1.125rem,5vw,5.5rem)]">
      <div className="flex h-[4.75rem] items-center justify-between border-b border-border">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-5 w-28" />
      </div>
      <div className="grid justify-items-center gap-4 py-8">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((card) => (
          <Skeleton key={card} className="aspect-[4/5] rounded-xl" />
        ))}
      </div>
      <p role="status" className="sr-only">
        Loading videos…
      </p>
    </main>
  );
}
