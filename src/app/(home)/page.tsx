import { SiteHeader } from "@/components/layout";
import {
  ArrivalHero,
  FaqSection,
  HowItWorksSection,
  InvitationOccasions,
  InvitationShowcase,
  OpenSampleButton,
  PlanSection,
  SampleDialogProvider,
  SampleRsvpSection,
  weddingHouseScene,
} from "@/features/home";

/**
 * Homepage. Each section lives in src/features/home; its text lives in content.ts.
 * To use the other hero, swap `weddingHouseScene` for `underTheLightsScene`.
 */
export default function HomePage() {
  return (
    <SampleDialogProvider>
      <a
        href="#how-it-works"
        className="fixed top-3 left-3 z-50 -translate-y-[160%] bg-accent px-4 py-3 text-accent-foreground focus:translate-y-0"
      >
        Skip to how it works
      </a>
      <ArrivalHero
        scene={weddingHouseScene}
        header={
          <SiteHeader
            variant="overlay"
            showSignIn={false}
            action={
              <OpenSampleButton
                mode="plan"
                variant="accent"
                shape="pill"
                className="font-extrabold"
              >
                Plan an event
              </OpenSampleButton>
            }
          />
        }
      />
      <InvitationShowcase />
      <InvitationOccasions />
      <HowItWorksSection />
      <SampleRsvpSection />
      <FaqSection />
      <PlanSection />
    </SampleDialogProvider>
  );
}
