import type { Metadata } from "next";

import { BloomEditor } from "@/features/invitations/bloom/editor";

export const metadata: Metadata = {
  title: "Customize Bloom & Brass",
  description: "Add your wedding details and create a shareable invitation.",
  robots: { index: false, follow: false },
};

export default function CustomizeBloomPage() {
  return <BloomEditor />;
}
