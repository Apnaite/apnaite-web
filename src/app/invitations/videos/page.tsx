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
  const { film } = await searchParams;
  const choice = films.find((f) => f.slug === film);
  return <main id="main">{choice ? <Studio key={choice.slug} film={choice} /> : <Gallery />}</main>;
}
