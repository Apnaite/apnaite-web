import { Container, Section } from "@/components/layout";
import { Accordion, AccordionItem, Heading, Highlight } from "@/components/ui";

import { faq } from "../content";

/** "Good to know.": title on the left, questions on the right. */
export function FaqSection() {
  return (
    <Section id="faq" spacing="md" aria-labelledby="faq-title">
      <Container className="grid gap-x-16 gap-y-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <Heading id="faq-title" as="h2" size="lg" className="text-inverse max-md:text-center">
          {faq.title} <Highlight>{faq.highlight}</Highlight>
        </Heading>
        <Accordion className="[&_summary]:py-5 sm:[&_summary]:text-lg">
          {faq.items.map((item) => (
            <AccordionItem key={item.question} name="home-faq" title={item.question}>
              {item.answer}
            </AccordionItem>
          ))}
        </Accordion>
      </Container>
    </Section>
  );
}
