import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { cardDesigns, findCardDesign } from "@/features/invitations/two-page/content";
import { CardEditor } from "@/features/invitations/two-page/editor";

type Props = { params: Promise<{ design: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return cardDesigns.map(({ id }) => ({ design: id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const design = findCardDesign((await params).design);
  if (!design) notFound();

  return {
    title: "Customize " + design.title,
    description: "Personalize this two-page invitation and share it with your guests.",
    robots: { index: false, follow: false },
  };
}

export default async function CustomizeCardPage({ params }: Props) {
  const design = findCardDesign((await params).design);
  if (!design) notFound();

  return <CardEditor design={design} />;
}
