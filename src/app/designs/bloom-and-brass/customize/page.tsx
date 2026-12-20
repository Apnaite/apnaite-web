import type { Metadata } from "next";

import { CustomizeDesign } from "@/features/templates/customize";

export const metadata: Metadata = {
  title: "Customize Bloom & Brass",
  description: "Add your wedding details and create a shareable invitation.",
  robots: { index: false, follow: false },
};

export default function CustomizeBloomPage() {
  return <CustomizeDesign slug="bloom-and-brass" />;
}
