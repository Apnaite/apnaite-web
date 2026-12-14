"use client";

import { BookOpen, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { Section } from "@/components/layout";
import { Heading, Highlight } from "@/components/ui";
import { invitationTemplates } from "@/features/invitations/gallery/content";
import { TemplateGrid } from "@/features/invitations/gallery/template-grid";
import { cardDesigns } from "@/features/invitations/two-page/content";

import { invitationShowcase, sections } from "../../content";

const formats = [
  { id: "animated", icon: Sparkles, templates: invitationTemplates },
  { id: "paper", icon: BookOpen, templates: cardDesigns },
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
      tone="inverse"
      spacing="none"
      className="scroll-mt-0 pt-[clamp(2rem,4.4svh,4.5rem)] pb-[clamp(1.5rem,4svh,3.5rem)]"
      aria-labelledby="invitation-showcase-title"
    >
      <header className="mb-4 text-center sm:mb-6">
        <Heading
          as="h2"
          id="invitation-showcase-title"
          size="lg"
          className="max-sm:text-[clamp(2.125rem,10vw,2.75rem)]"
        >
          {invitationShowcase.heading.lead}{" "}
          <Highlight className="text-accent">{invitationShowcase.heading.highlight}</Highlight>
        </Heading>
        <div
          role="group"
          aria-label="Invitation format"
          className="mt-3 inline-flex gap-6 text-sm font-bold sm:mt-4 sm:gap-8 sm:text-base"
        >
          {formats.map((choice) => (
            <button
              key={choice.id}
              type="button"
              aria-pressed={choice.id === format.id}
              onClick={() => setFormat(choice)}
              className="flex min-h-11 cursor-pointer items-center gap-2 border-b-2 border-transparent px-1 text-muted-foreground transition-colors hover:text-foreground aria-pressed:border-accent aria-pressed:text-accent motion-reduce:transition-none"
            >
              <choice.icon size={17} aria-hidden />
              {invitationShowcase.formats[choice.id]}
            </button>
          ))}
        </div>
      </header>
      <TemplateGrid
        key={format.id}
        templates={format.templates}
        scrollPreviewId={format.id === "animated" ? "sheesh-mahal" : undefined}
      />
    </Section>
  );
}
