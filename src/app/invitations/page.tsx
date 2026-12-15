import { ArrowDown, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

import { Container, Section, SiteHeader } from "@/components/layout";
import { Button, Heading, Highlight, Text } from "@/components/ui";
import { routes } from "@/config/routes";
import { invitationTemplates } from "@/features/invitations/gallery/content";
import { TemplateGrid } from "@/features/invitations/gallery/template-grid";
import { CardGallery } from "@/features/invitations/two-page/gallery";

export const metadata: Metadata = {
  title: "Invitation templates",
  description: "Personalize a two-page invitation or explore Apnaite’s animated wedding designs.",
};

export default function InvitationsPage() {
  return (
    <>
      <SiteHeader action={null} />
      <main id="main">
        <Section id="two-page-invitations" spacing="sm" aria-labelledby="two-page-title">
          <Container>
            <header className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 sm:mb-9">
              <div>
                <Heading as="h1" id="two-page-title" size="xl" className="text-primary">
                  Two-page <Highlight>invitations.</Highlight>
                </Heading>
                <Text tone="muted" className="mt-3">
                  A personalized cover and a card with the details your guests need.
                </Text>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button href={routes.allInvitations} shape="pill">
                  See every invitation <ArrowRight aria-hidden />
                </Button>
                <Button href={routes.animatedInvitations} variant="outline" shape="pill">
                  See animated invitations <ArrowDown aria-hidden />
                </Button>
              </div>
            </header>
            <CardGallery />
          </Container>
        </Section>

        <Section
          id="animated-invitations"
          tone="inverse"
          spacing="sm"
          aria-labelledby="animated-invitations-title"
        >
          <Container>
            <header className="mx-auto mb-8 max-w-[67rem] sm:mb-10">
              <Heading as="h2" id="animated-invitations-title" size="xl">
                Animated invitations
              </Heading>
            </header>
            <TemplateGrid templates={invitationTemplates} />
          </Container>
        </Section>
      </main>
    </>
  );
}
