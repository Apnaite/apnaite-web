import { Link } from "@/components/ui/link";
import { routes } from "@/config/routes";

export function CatalogueNotice({ unavailable = false }: { unavailable?: boolean }) {
  return (
    <main id="main" className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-serif text-3xl text-primary">
        {unavailable ? "We couldn’t load the designs" : "No designs available right now"}
      </h1>
      <p className="mt-3 text-muted-foreground">Please try again in a moment.</p>
      <Link className="mt-6 inline-block font-semibold underline" href={routes.home}>
        Back to Apnaite
      </Link>
    </main>
  );
}
