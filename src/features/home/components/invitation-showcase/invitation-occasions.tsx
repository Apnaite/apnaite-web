"use client";

import Image from "next/image";
import { useState } from "react";

import { Container, Section } from "@/components/layout";
import { Heading, Text } from "@/components/ui";
import { cn } from "@/lib/utils";

import { invitationOccasions, type InvitationOccasionId } from "../../content";

const photoSizes = "(min-width: 90rem) 18rem, (min-width: 48rem) 22vw, 44vw";

export function InvitationOccasions() {
  const [selectedOccasion, setSelectedOccasion] = useState<InvitationOccasionId | null>(null);

  return (
    <Section
      id="invitation-occasions"
      spacing="md"
      aria-labelledby="invitation-occasions-title"
      className="border-b border-border"
    >
      <Container className="grid gap-7 sm:gap-9">
        <header className="grid items-end gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:gap-8">
          <Heading as="h2" id="invitation-occasions-title" size="lg" className="text-primary">
            {invitationOccasions.title}
          </Heading>
          <Text tone="muted" className="max-w-[38ch]">
            {invitationOccasions.description}
          </Text>
        </header>
        <div
          role="group"
          aria-labelledby="invitation-occasions-title"
          className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 lg:gap-5"
        >
          {invitationOccasions.options.map(({ id, label, photo }) => {
            const isSelected = id === selectedOccasion;

            return (
              <button
                key={id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedOccasion(id)}
                className={cn(
                  "min-w-0 cursor-pointer rounded-xl border p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring motion-reduce:transition-none md:p-2",
                  isSelected
                    ? "border-primary bg-accent-subtle text-primary ring-1 ring-primary"
                    : "border-border bg-surface text-foreground hover:border-border-strong hover:bg-surface-subtle",
                )}
              >
                <span className="relative block aspect-[8/5] overflow-hidden rounded-lg bg-tint">
                  <Image src={photo} alt="" fill sizes={photoSizes} className="object-cover" />
                </span>
                <span className="block px-2.5 pt-3 pb-2 text-sm leading-snug font-semibold md:px-3 md:pt-3.5 md:pb-2.5 md:text-base">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
