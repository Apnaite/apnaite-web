import type { Metadata } from "next";
import { DesignSample } from "@/features/templates/sample";
import { qatraDesign } from "@/features/invitations/qatra/content";
import { QatraInvitation } from "@/features/invitations/qatra/invitation";

export const metadata: Metadata = {
  title: qatraDesign.title,
  description: "A lotus rises from the lake to reveal two rings and an engagement invitation.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: {
    images: [{ url: "/images/invitation-previews/qatra.webp", alt: "Qatra engagement invitation" }],
  },
};

export default function QatraPage() {
  return (
    <DesignSample slug={qatraDesign.id} format="ANIMATED">
      <QatraInvitation />
    </DesignSample>
  );
}
