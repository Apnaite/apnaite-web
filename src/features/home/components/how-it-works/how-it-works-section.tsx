import { Container, Section } from "@/components/layout";
import { Eyebrow, Heading, Highlight } from "@/components/ui";
import { howItWorks, sections } from "../../content";
import { StepArt } from "./step-art";

export function HowItWorksSection() {
  return (
    <Section id={sections.howItWorks} spacing="md" aria-labelledby="how-it-works-title">
      <Container>
        <header className="text-center">
          <Eyebrow>{howItWorks.eyebrow}</Eyebrow>
          <Heading id="how-it-works-title" as="h2" className="mt-3 text-inverse">
            {howItWorks.title} <Highlight>{howItWorks.highlight}</Highlight>
          </Heading>
        </header>
        <ol className="mt-10 grid gap-9 md:grid-cols-3 md:gap-6">
          {howItWorks.steps.map((step, index) => (
            <li key={step.art} className="group mx-auto w-full max-w-md">
              <StepArt kind={step.art} />
              <div className="mt-5 flex items-start gap-3">
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-inverse font-serif text-lg text-accent"
                >
                  {index + 1}
                </span>
                <div>
                  <Heading as="h3" size="md" className="text-inverse">
                    {step.title}
                  </Heading>
                  <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
