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
      <div className="px-5 py-4 md:px-16">
        <div className="flex gap-7">
          {[0, 1, 2].map((tab) => (
            <Skeleton key={tab} className="h-5 w-16" />
          ))}
        </div>
        <div className="mt-5 flex gap-2 overflow-hidden">
          {[0, 1, 2, 3, 4].map((style) => (
            <Skeleton key={style} className="h-9 w-20 shrink-0 rounded-full" />
          ))}
        </div>
        <Skeleton className="mt-8 mb-4 h-4 w-20" />
        <div className="grid grid-cols-2 gap-4 min-[601px]:grid-cols-3 min-[961px]:grid-cols-4 min-[1201px]:grid-cols-5 min-[1660px]:grid-cols-6">
          {[0, 1, 2, 3, 4, 5].map((card) => (
            <Skeleton key={card} className="aspect-[3/4] rounded-[14px]" />
          ))}
        </div>
      </div>
      <p role="status" className="sr-only">
        Loading designs…
      </p>
    </main>
  );
}
