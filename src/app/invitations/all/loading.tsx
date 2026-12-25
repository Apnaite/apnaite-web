import { Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <main id="main" aria-busy className="min-h-dvh bg-(--collection-page)">
      <div className="scope-inverse flex h-[25.6rem] flex-col justify-between bg-(--collection-shade) px-[1.125rem] py-5 md:h-[28.5rem] md:px-16">
        <Skeleton className="h-7 w-28" />
        <div className="grid gap-4">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-12 w-64 md:h-20 md:w-[32rem]" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24 rounded-full" />
            <Skeleton className="h-10 w-36 rounded-full" />
          </div>
        </div>
      </div>
      <div className="px-[1.125rem] py-4 md:px-16">
        <div className="flex gap-3">
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-16 rounded-full" />
          <Skeleton className="h-9 w-20 rounded-full" />
        </div>
        <Skeleton className="mt-12 h-7 w-52" />
        <div className="mt-6 flex gap-3 overflow-hidden md:gap-[1.125rem]">
          {[0, 1, 2, 3, 4].map((card) => (
            <Skeleton
              key={card}
              className="aspect-[4/5] w-[9.5rem] shrink-0 rounded-lg md:w-[17.2rem]"
            />
          ))}
        </div>
      </div>
      <p role="status" className="sr-only">
        Loading designs…
      </p>
    </main>
  );
}
