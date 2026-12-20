import { Plus } from "lucide-react";
import type { Metadata } from "next";

import { Container, Section, SiteHeader } from "@/components/layout";
import { Button, Heading, Text } from "@/components/ui";
import { routes } from "@/config/routes";
import { Dashboard } from "@/features/dashboard/dashboard";
import { getCatalogue } from "@/features/templates/server";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  const templates = await getCatalogue();
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Section spacing="sm" aria-labelledby="dashboard-title">
          <Container>
            <div className="mx-auto max-w-5xl">
              <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
                <div>
                  <Heading as="h1" id="dashboard-title" size="lg" className="text-primary">
                    Your dashboard
                  </Heading>
                  <Text tone="muted" className="mt-3">
                    Your invitations, drafts and designs you’ve liked, saved or viewed.
                  </Text>
                </div>
                <Button href={routes.invitations} shape="pill">
                  <Plus aria-hidden /> New invitation
                </Button>
              </header>
              <Dashboard templates={templates} />
            </div>
          </Container>
        </Section>
      </main>
    </>
  );
}
