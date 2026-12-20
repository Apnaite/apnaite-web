import type { Metadata } from "next";

import { CustomizeDesign } from "@/features/templates/customize";
import { shubhVivahDesign } from "@/features/invitations/shubh-vivah/content";

export const metadata: Metadata = {
  title: `Customize ${shubhVivahDesign.title}`,
  description:
    "Personalize the Shubh Vivah wedding invitation with your names, schedule and venue.",
  robots: { index: false, follow: false },
};

export default function CustomizeShubhVivahPage() {
  return <CustomizeDesign slug="shubh-vivah" />;
}
