import { Container, Section, SectionHeader } from "@/components/layout";
import { Heading } from "@/components/ui";

import { howItWorks, sections } from "../../content";
import { StepArt } from "./step-art";

/** "From invite to headcount." Three illustrated steps. Target of the "How it works" link. */
export function HowItWorksSection() {
  return (
    <Section id={sections.howItWorks} tone="subtle" aria-labelledby="how-it-works-title">
      <Container>
        <SectionHeader
          id="how-it-works-title"
          eyebrow={howItWorks.eyebrow}
          title={howItWorks.title}
          description={howItWorks.description}
        />
        <ol className="grid grid-cols-1 gap-3.5 md:grid-cols-3 md:gap-[clamp(12px,2vw,26px)]">
          {howItWorks.steps.map((step) => (
            <li
              key={step.title}
              className="group rounded-[17px] border border-border bg-surface p-2.5 pb-5 transition-shadow duration-300 hover:shadow-popover sm:p-3.5 sm:pb-6"
            >
              <StepArt kind={step.art} />
              <Heading as="h3" size="md" className="mt-4 px-1.5 text-primary sm:mt-5">
                {step.title}
              </Heading>
              <p className="mt-2.5 max-w-[34ch] px-1.5 text-sm leading-[1.55] text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
