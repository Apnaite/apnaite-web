import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { cardDesigns, findCardDesign } from "@/features/invitations/two-page/content";
import { CardInvitation } from "@/features/invitations/two-page/invitation";

type Props = { params: Promise<{ design: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return cardDesigns.map(({ id }) => ({ design: id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const design = findCardDesign((await params).design);
  if (!design) notFound();

  return {
    title: design.title,
    description: design.description,
    referrer: "no-referrer",
    robots: { index: false, follow: false },
    openGraph: {
      title: "You’re invited · Apnaite",
      description: design.occasion + " invitation",
      type: "website",
      images: [{ url: design.artwork, alt: design.title + " invitation artwork" }],
    },
  };
}

export default async function CardInvitationPage({ params }: Props) {
  const design = findCardDesign((await params).design);
  if (!design) notFound();

  return <CardInvitation design={design} />;
}
