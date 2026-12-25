import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { Section } from "@/components/layout";
import { Button, Heading, Highlight } from "@/components/ui";
import { routes } from "@/config/routes";
import { planPanel } from "../content";

export function PlanSection() {
  return (
    <Section
      tone="inverse"
      spacing="lg"
      className="relative isolate overflow-hidden px-5 text-center"
      aria-labelledby="plan-title"
    >
      <Image
        src="/images/landing/courtyard.webp"
        fill
        sizes="100vw"
        alt=""
        className="-z-20 object-cover object-center"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-b from-inverse/45 via-inverse/80 to-inverse"
      />
      <Heading id="plan-title" as="h2" size="xl">
        {planPanel.title} <Highlight>{planPanel.highlight}</Highlight>
      </Heading>
      <p className="mx-auto mt-4 mb-7 max-w-[42ch] leading-relaxed">{planPanel.description}</p>
      <Button href={routes.catalogue("home_plan")} shape="pill" variant="accent" size="lg">
        {planPanel.action}
        <ArrowUpRight aria-hidden />
      </Button>
    </Section>
  );
}
