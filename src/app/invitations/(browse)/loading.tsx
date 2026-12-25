import { Container, Section, SiteHeader } from "@/components/layout";
import { Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <>
      <SiteHeader action={null} />
      <main id="main" aria-busy>
        <Section spacing="sm">
          <Container>
            <Skeleton className="h-10 w-72 max-w-full" />
            <Skeleton className="mt-4 h-4 w-80 max-w-full" />
            <Skeleton className="mt-7 h-11 w-48 rounded-full" />
            <div className="mt-9 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((card) => (
                <div key={card}>
                  <Skeleton className="aspect-[6/5] rounded-lg" />
                  <Skeleton className="mt-4 h-6 w-40" />
                </div>
              ))}
            </div>
            <p role="status" className="sr-only">
              Loading designs…
            </p>
          </Container>
        </Section>
      </main>
    </>
  );
}
