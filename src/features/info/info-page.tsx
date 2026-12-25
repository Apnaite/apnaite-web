import { Link } from "@/components/ui/link";
import { Container } from "@/components/layout";

type Item = { title: string; text: React.ReactNode };
export function InfoPage({
  eyebrow,
  title,
  intro,
  items,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  items: Item[];
}) {
  return (
    <div className="bg-background text-foreground">
      <section className="scope-inverse bg-inverse py-16 sm:py-24">
        <Container>
          <p className="text-xs font-bold tracking-[.18em] text-accent uppercase">{eyebrow}</p>
          <h1 className="mt-3 max-w-3xl font-serif text-[clamp(3rem,7vw,6rem)] leading-none tracking-[-.05em]">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {intro}
          </p>
        </Container>
      </section>
      <Container className="grid gap-8 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-16 md:py-20">
        <aside className="h-fit rounded-2xl border border-border bg-surface p-6">
          <p className="font-serif text-2xl text-inverse">Explore Apnaite</p>
          <nav
            aria-label="Information pages"
            className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm font-bold text-accent-text"
          >
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/help">Help</Link>
          </nav>
        </aside>
        <div className="space-y-9">
          {items.map((item) => (
            <section key={item.title} className="border-b border-border pb-8">
              <h2 className="font-serif text-2xl tracking-tight text-inverse sm:text-3xl">
                {item.title}
              </h2>
              <p className="mt-3 max-w-prose leading-relaxed text-muted-foreground">{item.text}</p>
            </section>
          ))}
        </div>
      </Container>
    </div>
  );
}
