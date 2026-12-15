import { scenes, findScene, previewInstruction } from "@/features/invitations/scenes/content";
import { BloomEditor } from "@/features/invitations/bloom/editor";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { cardDesigns, findCardDesign } from "@/features/invitations/two-page/content";
import { CardEditor } from "@/features/invitations/two-page/editor";

type Props = { params: Promise<{ design: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...cardDesigns, ...scenes].map(({ id }) => ({ design: id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { design: id } = await params;
  const design = findCardDesign(id) ?? findScene(id);
  if (!design) notFound();

  return {
    title: "Customize " + design.title,
    description: "Personalize this invitation and share it with your guests.",
    robots: { index: false, follow: false },
  };
}

export default async function CustomizeCardPage({ params }: Props) {
  const { design: id } = await params;
  const scene = findScene(id);
  if (scene)
    return (
      <BloomEditor
        design={scene}
        sample={scene.sample}
        previewInstruction={previewInstruction(scene.id)}
      />
    );
  const design = findCardDesign(id);
  if (!design) notFound();

  return <CardEditor design={design} />;
}
