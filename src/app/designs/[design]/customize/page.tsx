import { CustomizeDesign } from "@/features/templates/customize";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { findCardDesign } from "@/features/invitations/two-page/content";
import { findJaipur } from "@/features/invitations/jaipur/content";
import { findScene } from "@/features/invitations/scenes/content";

type Props = { params: Promise<{ design: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { design: id } = await params;
  const design = findCardDesign(id) ?? findScene(id) ?? findJaipur(id);
  if (!design) notFound();

  return {
    title: "Customize " + design.title,
    description: "Personalize this invitation and share it with your guests.",
    robots: { index: false, follow: false },
  };
}

export default async function CustomizeCardPage({ params }: Props) {
  const { design: id } = await params;
  return <CustomizeDesign slug={id} />;
}
