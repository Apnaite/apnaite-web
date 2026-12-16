"use client";

import { useEffect, useState } from "react";

import { Section } from "@/components/layout";
import { Heading, Highlight } from "@/components/ui";
import { routes } from "@/config/routes";
import { invitationTemplates } from "@/features/invitations/gallery/content";
import { TemplateGrid } from "@/features/invitations/gallery/template-grid";
import { cardDesigns } from "@/features/invitations/two-page/content";

import { invitationShowcase, sections } from "../../content";

import styles from "./entrance.module.css";

const featured = invitationShowcase.featured.flatMap((id) =>
  invitationTemplates.filter((design) => design.id === id),
);

const formats = [
  { id: "animated", templates: featured },
  { id: "paper", templates: cardDesigns },
] as const;

export function InvitationShowcase() {
  const [format, setFormat] = useState<(typeof formats)[number]>(formats[0]);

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
      spacing="none"
      tabIndex={-1}
      className={`${styles.showcase} scroll-mt-0 pt-[clamp(2rem,4.4svh,4.5rem)] pb-[clamp(1.5rem,4svh,3.5rem)]`}
      aria-labelledby="invitation-showcase-title"
    >
      <div className={styles.runway}>
        <div className={styles.stage} data-fan-stage>
          <header className="mb-[clamp(1rem,2.6svh,2rem)] text-center">
            <Heading
              as="h2"
              id="invitation-showcase-title"
              size="lg"
              className="max-sm:text-[clamp(2.125rem,10vw,2.75rem)]"
            >
              {invitationShowcase.heading.lead}{" "}
              <Highlight className={styles.highlight}>
                {invitationShowcase.heading.highlight}
              </Highlight>
            </Heading>
            <div
              role="group"
              aria-label="Invitation format"
              className="mt-[clamp(0.875rem,2.2svh,1.5rem)] inline-flex rounded-full border border-border bg-surface p-1 text-sm font-bold"
            >
              {formats.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={choice.id === format.id}
                  onClick={() => setFormat(choice)}
                  className="min-h-10 cursor-pointer rounded-full px-4 text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-inverse aria-pressed:text-inverse-foreground motion-reduce:transition-none sm:px-6"
                >
                  {invitationShowcase.formats[choice.id]}
                </button>
              ))}
            </div>
          </header>
          <div className="h-full" data-fan-cards>
            <TemplateGrid
              key={format.id}
              templates={format.templates}
              collection={{
                href: `${routes.allInvitations}?format=${format.id}`,
                label: invitationShowcase.seeAll,
              }}
            />
          </div>
        </div>
      </div>
    </Section>
  );
}
