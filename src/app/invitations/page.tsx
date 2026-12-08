import type { Metadata } from "next";
import Link from "next/link";

import { Container, Section, SiteHeader } from "@/components/layout";
import { Heading } from "@/components/ui";
import { routes } from "@/config/routes";
import { invitationTemplates } from "@/features/invitations/gallery/content";
import { TemplateGrid } from "@/features/invitations/gallery/template-grid";

export const metadata: Metadata = {
  title: "Invitation templates",
  description: "Browse Apnaite’s wedding invitation templates and open the live guest invitations.",
};

export default function InvitationsPage() {
  return (
    <>
      <SiteHeader showSignIn={false} action={null} />
      <main id="main">
        <Section tone="inverse" aria-labelledby="invitation-catalog-title">
          <Container>
            <header className="mx-auto mb-9 max-w-[67rem] sm:mb-12">
              <Link
                href={routes.home}
                className="inline-block text-sm font-semibold underline underline-offset-4"
              >
                Back to home
              </Link>
              <Heading
                as="h1"
                id="invitation-catalog-title"
                size="xl"
                className="mt-5 text-inverse-foreground"
              >
                Invitation templates
              </Heading>
            </header>
            <TemplateGrid templates={invitationTemplates} />
          </Container>
        </Section>
      </main>
    </>
  );
}
