import { Container, Section } from "@/components/layout";
import { Heading } from "@/components/ui";

import { planPanel } from "../content";
import { OpenSampleButton } from "./sample-dialog/open-sample-button";

/** Closing panel: "Start with an invitation." with the Plan an event button. */
export function PlanSection() {
  return (
    <Section
      tone="subtle"
      spacing="none"
      className="pb-[clamp(28px,5vw,72px)]"
      aria-labelledby="plan-title"
    >
      <Container>
        <div className="scope-inverse relative isolate flex flex-col items-start justify-between gap-[22px] overflow-hidden rounded-2xl bg-primary p-[clamp(28px,5.6vw,78px)] min-[851px]:flex-row min-[851px]:items-center min-[851px]:gap-7 sm:rounded-[24px]">
          {/* Two rotated outlines in the corner, purely decorative */}
          <span
            aria-hidden
            className="pointer-events-none absolute right-[-20px] bottom-[-76%] -z-10 aspect-square w-[clamp(170px,27vw,420px)] rotate-45 rounded-[52px_12px_52px_12px] border border-border"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute right-4 bottom-[-72%] -z-10 aspect-square w-[clamp(170px,27vw,420px)] rotate-45 rounded-[52px_12px_52px_12px] border border-border"
          />

          <div>
            <Heading id="plan-title" as="h2" size="lg">
              {planPanel.title}
            </Heading>
            <p className="mt-[15px] max-w-[45ch] text-[0.9375rem] leading-[1.55] text-foreground/85">
              {planPanel.description}
            </p>
          </div>
          <OpenSampleButton
            mode="plan"
            template="wedding"
            variant="accent"
            size="lg"
            className="w-full sm:w-auto"
          >
            {planPanel.action}
          </OpenSampleButton>
        </div>
      </Container>
    </Section>
  );
}
