import { ArrowUpRight, Check } from "lucide-react";
import { Container, Section } from "@/components/layout";
import { Eyebrow, Heading, Highlight } from "@/components/ui";
import { sampleRsvp } from "../content";
import { OpenSampleButton } from "./sample-dialog/open-sample-button";

export function SampleRsvpSection() {
  const { preview } = sampleRsvp;
  return (
    <Section tone="tint" spacing="md" aria-labelledby="sample-rsvp-title">
      <Container className="grid items-center gap-9 md:grid-cols-2 md:gap-[6vw]">
        <div className="text-center md:text-left">
          <Heading id="sample-rsvp-title" as="h2" className="text-inverse">
            {sampleRsvp.title} <Highlight>{sampleRsvp.highlight}</Highlight>
          </Heading>
          <p className="mx-auto mt-4 mb-6 max-w-[39ch] leading-relaxed text-muted-foreground md:mx-0">
            {sampleRsvp.description}
          </p>
          <OpenSampleButton mode="rsvp" size="lg" shape="pill">
            {sampleRsvp.action} <ArrowUpRight aria-hidden />
          </OpenSampleButton>
        </div>
        <figure className="scope-inverse mx-auto w-full max-w-lg rounded-3xl bg-inverse p-[clamp(20px,3vw,40px)] shadow-float">
          <figcaption>
            <Eyebrow>{preview.label}</Eyebrow>
            <Heading as="h3" size="md" className="mt-2">
              {preview.title}
            </Heading>
          </figcaption>
          <dl className="my-5 divide-y divide-border border-y border-border">
            {preview.counts.map((count) => (
              <div key={count.name} className="flex items-center justify-between gap-2 py-3">
                <dt className="text-sm">{count.name}</dt>
                <dd className="font-serif text-3xl leading-none whitespace-nowrap">
                  {"before" in count ? (
                    <>
                      <span className="text-xl text-muted-foreground">{count.before} → </span>
                      <span className="text-accent">{count.after}</span>
                    </>
                  ) : (
                    count.after
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <p className="flex items-start gap-2 text-sm leading-relaxed">
            <Check
              aria-hidden
              className="mt-0.5 size-5 shrink-0 rounded-full bg-accent p-1 text-inverse"
              strokeWidth={3}
            />
            {preview.note}
          </p>
        </figure>
      </Container>
    </Section>
  );
}
