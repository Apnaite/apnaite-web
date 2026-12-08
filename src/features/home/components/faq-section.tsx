import { Container, Section } from "@/components/layout";
import { Accordion, AccordionItem, Heading } from "@/components/ui";

import { faq } from "../content";

/** "Good to know.": title on the left, questions on the right. */
export function FaqSection() {
  return (
    <Section tone="subtle" spacing="sm" aria-labelledby="faq-title">
      <Container className="grid gap-x-16 gap-y-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <Heading id="faq-title" as="h2" size="lg">
          {faq.title}
        </Heading>
        <Accordion>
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
