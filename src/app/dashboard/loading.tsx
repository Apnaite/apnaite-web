import { Container, Section, SiteHeader } from "@/components/layout";
import { Heading, Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <>
      <SiteHeader />
      <main id="main" aria-busy>
        <Section spacing="sm">
          <Container>
            <div className="mx-auto max-w-5xl">
              <Heading as="h1" size="lg" className="text-primary">
                Your dashboard
              </Heading>
              <Skeleton className="mt-4 h-4 w-80 max-w-full" />
              <Skeleton className="mt-6 h-11 w-40 rounded-full" />
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-52 rounded-lg" />
                <Skeleton className="h-52 rounded-lg" />
              </div>
              <p role="status" className="sr-only">
                Loading your dashboard…
              </p>
            </div>
          </Container>
        </Section>
      </main>
    </>
  );
}
