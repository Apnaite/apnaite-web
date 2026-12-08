import { Container, Section } from "@/components/layout";
import { Badge, Heading } from "@/components/ui";

import { sampleRsvp } from "../content";
import { OpenSampleButton } from "./sample-dialog/open-sample-button";

/** "See it in action": text and a button on the left, a host headcount card on the right. */
export function SampleRsvpSection() {
  const { preview } = sampleRsvp;

  return (
    <Section
      tone="tint"
      spacing="md"
      className="border-t border-border"
      aria-labelledby="sample-rsvp-title"
    >
      <Container className="grid items-center gap-[clamp(24px,8vw,104px)] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]">
        <div>
          <Heading id="sample-rsvp-title" as="h2" size="lg">
            {sampleRsvp.title}
          </Heading>
          <p className="mt-3.5 mb-[22px] max-w-[35ch] leading-[1.55] text-muted-foreground">
            {sampleRsvp.description}
          </p>
          <OpenSampleButton mode="rsvp" size="lg">
            {sampleRsvp.action}
          </OpenSampleButton>
        </div>

        <figure className="scope-inverse rounded-[19px] border border-border-strong bg-primary p-[clamp(19px,3.3vw,34px)] shadow-float">
          <figcaption className="flex items-start justify-between gap-3">
            <span>
              <span className="mb-[7px] block text-xs text-muted-foreground">{preview.label}</span>
              <Heading
                as="span"
                size="md"
                className="block text-[clamp(1.45rem,2.9vw,2.25rem)] leading-none"
              >
                {preview.title}
              </Heading>
            </span>
            <Badge variant="accent" size="sm">
              {preview.badge}
            </Badge>
          </figcaption>

          <dl className="mt-[22px] mb-3.5 grid grid-cols-2 gap-2.5">
            {preview.counts.map((count) => (
              <div
                key={count.name}
                className="rounded-lg border border-border-strong bg-surface-subtle p-3.5"
              >
                <dt className="min-h-[2.65em] text-xs leading-tight font-[650] text-foreground/90">
                  {count.name}
                </dt>
                <dd className="font-serif text-[clamp(1.55rem,3.3vw,2.7rem)] leading-none whitespace-nowrap">
                  {"before" in count ? (
                    <span className="text-[0.68em] text-muted-foreground">{count.before} → </span>
                  ) : null}
                  {count.after}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-xs leading-normal text-muted-foreground">{preview.note}</p>
        </figure>
      </Container>
    </Section>
  );
}
