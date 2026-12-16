import type { Metadata } from "next";
import { InfoPage } from "@/features/info/info-page";
export const metadata: Metadata = { title: "Privacy policy" };
export default function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Your information"
      title="Privacy policy."
      intro="How information is used when you create an invitation or respond to one on Apnaite."
      items={[
        {
          title: "Information you provide",
          text: "Hosts may provide a phone number, event details, guest names and contact details. Guests may provide RSVP information, including their attendance and household size. Information entered into an invitation may be visible to its host.",
        },
        {
          title: "How information is used",
          text: "We use this information to provide sign-in, create and manage invitations, display event details and record responses. Hosts should share guest information only when they have a suitable reason to do so.",
        },
        {
          title: "Invitation links",
          text: "Anyone with an invitation link may be able to view the information available through that link. Hosts and guests should take care when forwarding links. Management links and access keys should be kept private.",
        },
        {
          title: "Device storage and service providers",
          text: "The site may use cookies for sign-in and browser storage for features such as saved designs. Service providers may process information to operate the website, authentication and delivery services.",
        },
        {
          title: "Your information and choices",
          text: "Contact the event host about an invitation or RSVP they manage. For account or privacy requests, use the support contact provided by Apnaite when it becomes available.",
        },
      ]}
    />
  );
}
