import { getCatalogue } from "@/features/templates/server";
import { SiteHeader } from "@/components/layout";
import {
  ArrivalHero,
  FaqSection,
  HowItWorksSection,
  HostReviews,
  InvitationOccasions,
  InvitationShowcase,
  PlanSection,
  SampleDialogProvider,
  SampleRsvpSection,
  weddingHouseScene,
} from "@/features/home";

/**
 * Homepage. Each section lives in src/features/home; its text lives in content.ts.
 * To use the other hero, swap `weddingHouseScene` for `underTheLightsScene`.
 */
export default async function HomePage() {
  const templates = await getCatalogue();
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
        header={<SiteHeader variant="overlay" action={null} />}
      />
      {templates && <InvitationShowcase templates={templates} />}
      <InvitationOccasions />
      <HostReviews />
      <HowItWorksSection />
      <SampleRsvpSection />
      <FaqSection />
      <PlanSection />
    </SampleDialogProvider>
  );
}
