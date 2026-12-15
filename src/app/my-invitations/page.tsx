import type { Metadata } from "next";

import { Container, Section, SiteHeader } from "@/components/layout";
import { Heading, Text } from "@/components/ui";
import { MyInvitations } from "@/features/invitations/events/my-invitations";

export const metadata: Metadata = {
  title: "My invitations",
  robots: { index: false, follow: false },
};

export default function MyInvitationsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Section spacing="sm" aria-labelledby="my-invitations-title">
          <Container>
            <div className="mx-auto max-w-3xl">
              <header className="mb-7">
                <Heading as="h1" id="my-invitations-title" size="lg" className="text-primary">
                  My invitations
                </Heading>
                <Text tone="muted" className="mt-3">
                  Edit an invitation, manage its guests or share its link again.
                </Text>
              </header>
              <MyInvitations />
            </div>
          </Container>
        </Section>
      </main>
    </>
  );
}
