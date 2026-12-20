import { notFound } from "next/navigation";
import { getCatalogue } from "@/features/templates/server";
import { CatalogueNotice } from "@/features/templates/catalogue-notice";
import { films, filmTracks } from "@/features/films/story";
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
  const tracks = filmTracks(choice, template.audioTracks);
  const music = tracks.find((track) => track.isDefault)?.slug ?? "silent";
  return (
    <main id="main">
      <Studio
        key={template.id}
        templateId={template.id}
        tracks={tracks}
        film={{ ...choice, name: template.title, sample: { ...choice.sample, music } }}
      />
    </main>
  );
}
