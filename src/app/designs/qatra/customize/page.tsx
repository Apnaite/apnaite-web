import type { Metadata } from "next";
import { CustomizeDesign } from "@/features/templates/customize";
import { qatraDesign } from "@/features/invitations/qatra/content";

export const metadata: Metadata = {
  title: "Customize " + qatraDesign.title,
  description:
    "Personalize the Qatra engagement invitation with your names, celebrations and venue.",
  robots: { index: false, follow: false },
};

export default function CustomizeQatraPage() {
  return <CustomizeDesign slug={qatraDesign.id} />;
}
