import type { Metadata } from "next";
import { CustomizeDesign } from "@/features/templates/customize";
import { kashtiDesign } from "@/features/invitations/kashti/content";

export const metadata: Metadata = {
  title: "Customize " + kashtiDesign.title,
  description: "Personalize the Kashti wedding invitation with your names, celebrations and venue.",
  robots: { index: false, follow: false },
};

export default function CustomizeKashtiPage() {
  return <CustomizeDesign slug={kashtiDesign.id} />;
}
