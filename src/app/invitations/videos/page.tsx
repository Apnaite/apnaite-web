import { notFound } from "next/navigation";
import { getCatalogue } from "@/features/templates/server";
import { CatalogueNotice } from "@/features/templates/catalogue-notice";
import { films } from "@/features/films/story";
import { Gallery, Studio } from "@/features/films/studio";

export const metadata = {
  title: "Video invitations",
  description:
    "Personalize a wedding film with your names, celebrations and music, then download your MP4.",
};

export default async function Videos({
  searchParams,
}: {
  searchParams: Promise<{ film?: string }>;
}) {
  const [{ film }, catalogue] = await Promise.all([searchParams, getCatalogue()]);
  if (!catalogue) return <CatalogueNotice unavailable />;
  const templates = catalogue.filter((row) => row.format === "VIDEO");
  if (!film)
    return templates.length ? (
      <main id="main">
        <Gallery templates={templates} />
      </main>
    ) : (
      <CatalogueNotice />
    );
  const template = templates.find((row) => row.slug === film);
  const choice = films.find((f) => f.slug === film);
  if (!template || !choice) notFound();
  return (
    <main id="main">
      <Studio
        key={template.id}
        templateId={template.id}
        film={{ ...choice, name: template.title }}
      />
    </main>
  );
}
