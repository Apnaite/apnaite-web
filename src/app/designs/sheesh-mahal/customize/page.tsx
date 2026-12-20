import type { Metadata } from "next";

import { CustomizeDesign } from "@/features/templates/customize";
import { sheeshMahalDesign } from "@/features/invitations/sheesh-mahal/content";

export const metadata: Metadata = {
  title: `Customize ${sheeshMahalDesign.title}`,
  description:
    "Personalize the Sheesh Mahal wedding invitation with your names, schedule and venue.",
  robots: { index: false, follow: false },
};

export default function CustomizeSheeshMahalPage() {
  return <CustomizeDesign slug="sheesh-mahal" />;
}
