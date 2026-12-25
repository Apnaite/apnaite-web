import { Skeleton } from "@/components/ui";

/** Shown while an invitation editor opens: preview and sheet on phones, side by side on desktop. */
export function EditorSkeleton() {
  return (
    <main
      id="main"
      aria-busy
      className="flex h-dvh flex-col overflow-hidden lg:mx-auto lg:grid lg:max-w-[72rem] lg:grid-cols-[1fr_22rem] lg:gap-16 lg:px-5 lg:pt-16"
    >
      <Skeleton className="h-[44dvh] shrink-0 rounded-none lg:order-2 lg:mt-8 lg:h-[39rem] lg:rounded-xl" />
      <div className="relative -mt-4 flex-1 rounded-t-xl bg-surface p-4 lg:mt-0 lg:bg-transparent lg:p-0">
        <Skeleton className="h-7 w-32 lg:h-16 lg:w-96" />
        <div className="mt-8 grid grid-cols-2 gap-x-2.5 gap-y-7 lg:mt-14">
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="col-span-2 h-10" />
          <Skeleton className="col-span-2 h-10" />
          <Skeleton className="col-span-2 h-10" />
        </div>
      </div>
      <p role="status" className="sr-only">
        Opening the editor…
      </p>
    </main>
  );
}
