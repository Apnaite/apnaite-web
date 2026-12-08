"use client";

import { useEffect } from "react";

import { Container, Section } from "@/components/layout";
import { Heading, Highlight, Text } from "@/components/ui";
import { invitationTemplates } from "@/features/invitations/gallery/content";
import { TemplateGrid } from "@/features/invitations/gallery/template-grid";

import { invitationShowcase, sections } from "../../content";

export function InvitationShowcase() {
  useEffect(() => {
    if (window.location.hash !== `#${sections.invitations}`) return;

    // Align deep links after the scroll-linked hero has hydrated and measured its height.
    const frame = requestAnimationFrame(() => {
      document.getElementById(sections.invitations)?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <Section
      id={sections.invitations}
      tone="inverse"
      spacing="md"
      aria-labelledby="invitation-showcase-title"
    >
      <Container>
        <header className="mx-auto mb-8 max-w-[67rem] sm:mb-10">
          <Heading as="h2" id="invitation-showcase-title" size="xl">
            {invitationShowcase.heading.lead}{" "}
            <Highlight className="text-accent">{invitationShowcase.heading.highlight}</Highlight>
          </Heading>
          <Text tone="muted" className="mt-3">
            {invitationShowcase.description}
          </Text>
        </header>
        <TemplateGrid templates={invitationTemplates} scrollPreviewId="sheesh-mahal" />
      </Container>
    </Section>
  );
}
