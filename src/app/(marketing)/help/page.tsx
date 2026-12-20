import type { Metadata } from "next";
import { InfoPage } from "@/features/info/info-page";
export const metadata: Metadata = { title: "Help" };
export default function HelpPage() {
  return (
    <InfoPage
      eyebrow="Here for your celebrations"
      title="How can we help?"
      intro="A few helpful steps for creating, sharing and responding to an invitation."
      items={[
        {
          title: "Create an invitation",
          text: "Explore the designs, choose one you like and select Use this design. Add your event details and preview the invitation before sharing it.",
        },
        {
          title: "Share with your guests",
          text: "Once your invitation is saved, use its share link to invite guests on WhatsApp or another messaging app. Check the link before sending and share management links only with trusted people.",
        },
        {
          title: "Respond to an invitation",
          text: "Open the link sent by your host, review the event details and follow the RSVP prompts. If you have a question about the event or need a new link, contact your host.",
        },
        {
          title: "Sign in or find your invitations",
          text: "Hosts can sign in with their phone number and verification code. If a code does not arrive, check the number and try again. Your invitations are available from your account when signed in.",
        },
        {
          title: "Music in invitations",
          text: (
            <>
              Tu, Aaj Se and Shayar (Reimagined) by Abhishek Chaudhary, Naraina by Kevin MacLeod and
              Bombay Summer by Shane Ivers are used under Creative Commons Attribution 4.0. See the{" "}
              <a className="underline" href="/music/credits.txt">
                recording sources, licences and edits
              </a>
              .
            </>
          ),
        },
        {
          title: "Need more help?",
          text: "For questions about an event or invitation, please contact its host. Apnaite support contact details will be added here when available.",
        },
      ]}
    />
  );
}
