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
          title: "Saved designs and drafts",
          text: "We save shortlisted designs, recent views and invitation drafts, including video edits, on our servers. A cookie connects this browser to your account even before you sign in. Anyone using this browser may be able to see your drafts.",
        },
        {
          title: "Video exports",
          text: "When you create an MP4, we process your details and any music you select from your device. We delete the temporary export and uploaded audio after the request finishes. Download the file to keep a copy.",
        },
        {
          title: "Website analytics",
          text: "We use Amplitude to understand which designs people explore, how they create and share invitations, and which campaigns bring visitors here. Amplitude uses a browser identifier and, after sign-in, an internal account ID. We save the first and most recent campaign tags and advertising click IDs in browser local storage and send them to Amplitude as user properties. They persist across visits until sign-out or site data is cleared. We record actions such as opening a template reel or choosing WhatsApp to share a guest link. We exclude invitation text, private links, phone numbers and reply contents from these events.",
        },
        {
          title: "Device and network information",
          text: "We record IP addresses and browser information when you create an account or start a session. We use them to manage access and limit abuse. Our service providers may process this information to operate the website and its sign-in features.",
        },
        {
          title: "Your information and choices",
          text: "Contact the event host about an invitation or RSVP they manage. For account or privacy requests, use the support contact provided by Apnaite when it becomes available.",
        },
      ]}
    />
  );
}
