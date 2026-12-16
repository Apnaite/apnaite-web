import type { Metadata } from "next";
import { InfoPage } from "@/features/info/info-page";
export const metadata: Metadata = { title: "Terms of use" };
export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Using Apnaite"
      title="Terms of use."
      intro="These terms describe the responsibilities that come with using Apnaite to create and share invitations."
      items={[
        {
          title: "Using the service",
          text: "Use Apnaite lawfully and provide accurate information when creating an account or event. Keep sign-in codes and management links secure, and do not access another person’s event without permission.",
        },
        {
          title: "Your invitations and content",
          text: "You are responsible for the details, images and other content you add. Only upload or share content and guest information you have permission to use. Check event details before sending an invitation.",
        },
        {
          title: "Sharing and responses",
          text: "Invitations can be shared using a link. Anyone who receives a link may be able to access its contents or forward it. Guests should respond accurately and contact the host about changes or event questions.",
        },
        {
          title: "Respectful use",
          text: "Do not use the service for spam, harassment, unlawful content, malicious code or attempts to disrupt the service. Do not misuse personal information obtained through an event.",
        },
        {
          title: "Availability and changes",
          text: "Features may change or become unavailable. Review your invitation and guest details regularly, and keep your own copies of information that is important to your event.",
        },
      ]}
    />
  );
}
