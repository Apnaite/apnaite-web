import type { Metadata } from "next";

import { CustomizeDesign } from "@/features/templates/customize";

export const metadata: Metadata = {
  title: "Customize Rosewater Folio",
  description:
    "Personalize the illustrated wedding invitation with your family, schedule and venue.",
  robots: { index: false, follow: false },
};

export default function CustomizeRosewaterPage() {
  return <CustomizeDesign slug="rosewater-folio" />;
}
