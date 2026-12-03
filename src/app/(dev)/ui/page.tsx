import { ArrowRight, Check, Clock, Minus, Send, UserCheck, Users, X } from "lucide-react";
import type { Metadata } from "next";

import { Logo } from "@/components/brand/logo";
import { Container, Grid, Inline, Section, Stack } from "@/components/layout";
import {
  Accordion,
  AccordionItem,
  Avatar,
  Badge,
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Eyebrow,
  Field,
  Heading,
  Highlight,
  IconTile,
  Input,
  ListRow,
  NumberStepper,
  ProgressBar,
  ProgressLegend,
  Select,
  Separator,
  StatTile,
  Text,
  Textarea,
  type ProgressSegment,
} from "@/components/ui";

export const metadata: Metadata = {
  title: "UI components",
  robots: { index: false, follow: false },
};

const familyReplies: ProgressSegment[] = [
  { label: "Attending", value: 23, tone: "primary" },
  { label: "Awaiting reply", value: 7, tone: "accent" },
  { label: "Declined", value: 2, tone: "muted" },
];

/** Every reusable component on one page. Visit /ui while building screens. */
export default function UiPreviewPage() {
  return (
    <>
      {/* Dark hero */}
      <Section tone="inverse" spacing="lg">
        <Container>
          <Stack gap={8}>
            <Logo />
            <Stack gap={4} className="max-w-xl">
              <Eyebrow>Invitations &amp; event planning</Eyebrow>
              <Heading size="display">
                Bring your people <Highlight>together.</Highlight>
              </Heading>
              <Text size="lg" tone="muted">
                A beautiful invitation for every family, and a live headcount for every function.
              </Text>
              <Inline gap={4}>
                <Button variant="accent" size="lg" href="#">
                  Plan an event
                </Button>
                <Button variant="link" href="#">
                  See invitations <ArrowRight aria-hidden />
                </Button>
              </Inline>
            </Stack>
          </Stack>
        </Container>
      </Section>

      <Section>
        <Container>
          <Stack gap={12}>
            {/* Typography */}
            <Stack gap={3}>
              <Badge variant="accent-subtle" size="sm">
                Sample event
              </Badge>
              <Heading size="xl">See it in action.</Heading>
              <Text tone="muted">See how one family&apos;s reply updates the plan.</Text>
            </Stack>

            {/* Buttons and badges */}
            <Stack gap={4}>
              <Heading size="md" as="h2">
                Buttons and badges
              </Heading>
              <Inline gap={3}>
                <Button>Manage guests</Button>
                <Button variant="accent">Plan an event</Button>
                <Button variant="outline">View invitation</Button>
                <Button variant="ghost">Save as a draft</Button>
                <Button variant="danger">Delete event</Button>
                <Button size="sm" variant="outline">
                  Small
                </Button>
                <Button size="icon" variant="outline" aria-label="Send">
                  <Send aria-hidden />
                </Button>
                <Button disabled>Disabled</Button>
              </Inline>
              <Inline gap={2}>
                <Badge variant="accent">+3 guests</Badge>
                <Badge>Accepting RSVPs</Badge>
                <Badge variant="primary">Draft</Badge>
                <Badge variant="success">
                  <Check aria-hidden /> Attending
                </Badge>
                <Badge variant="warning">Awaiting reply</Badge>
                <Badge variant="danger">Declined</Badge>
                <Badge variant="outline">Sample</Badge>
              </Inline>
            </Stack>

            {/* The three "See it in action" cards */}
            <Grid cols={3} gap={6}>
              <Stack gap={3}>
                <Inline gap={3}>
                  <IconTile variant="solid" size="sm">
                    1
                  </IconTile>
                  <Stack gap={0}>
                    <Text size="sm" weight="medium">
                      Send a private invite
                    </Text>
                    <Text size="xs" tone="muted">
                      One link for the Sharma family.
                    </Text>
                  </Stack>
                </Inline>
                <Card as="article" interactive>
                  <CardHeader>
                    <Text size="xs" tone="muted">
                      Private invitation
                    </Text>
                    <CardTitle>Mehta Family Reunion</CardTitle>
                    <CardDescription>19–20 December · Jaipur</CardDescription>
                  </CardHeader>
                  <Text size="sm">Sharma family, you&apos;re invited.</Text>
                  <CardFooter>
                    <Button variant="outline" fullWidth>
                      Open sample invite
                    </Button>
                  </CardFooter>
                </Card>
              </Stack>

              <Stack gap={3}>
                <Inline gap={3}>
                  <IconTile variant="solid" size="sm">
                    2
                  </IconTile>
                  <Stack gap={0}>
                    <Text size="sm" weight="medium">
                      Collect a family RSVP
                    </Text>
                    <Text size="xs" tone="muted">
                      One reply for both functions.
                    </Text>
                  </Stack>
                </Inline>
                <Card as="form">
                  <CardHeader>
                    <CardTitle>Family RSVP</CardTitle>
                    <CardDescription>Sharma family</CardDescription>
                  </CardHeader>
                  <Stack gap={2}>
                    <ListRow
                      variant="tinted"
                      title="Welcome lunch"
                      description="19 Dec · 12:30 pm"
                      trailing={
                        <Badge variant="success" size="sm">
                          <Check aria-hidden /> Attending
                        </Badge>
                      }
                    />
                    <ListRow
                      title="Family dinner"
                      description="20 Dec · 7:30 pm"
                      trailing={
                        <Badge variant="outline" size="sm">
                          <Minus aria-hidden /> Declined
                        </Badge>
                      }
                    />
                  </Stack>
                  <Grid cols={2} gap={3}>
                    <Field label="Adults">
                      <NumberStepper name="adults" defaultValue={2} />
                    </Field>
                    <Field label="Children">
                      <NumberStepper name="children" defaultValue={1} />
                    </Field>
                  </Grid>
                  <Button type="submit" fullWidth>
                    Send sample reply
                  </Button>
                </Card>
              </Stack>

              <Stack gap={3}>
                <Inline gap={3}>
                  <IconTile variant="solid" size="sm">
                    3
                  </IconTile>
                  <Stack gap={0}>
                    <Text size="sm" weight="medium">
                      See the updated headcount
                    </Text>
                    <Text size="xs" tone="muted">
                      Ready for the host to plan.
                    </Text>
                  </Stack>
                </Inline>
                <Card variant="inverse">
                  <Text size="xs" tone="muted">
                    Host overview
                  </Text>
                  <Card variant="subtle" padding="sm">
                    <Inline justify="between">
                      <Text size="sm" weight="medium">
                        Welcome lunch
                      </Text>
                      <Badge variant="accent" size="sm">
                        +3 guests
                      </Badge>
                    </Inline>
                    <Heading size="lg" as="p">
                      81 to 84
                    </Heading>
                  </Card>
                  <ListRow
                    variant="plain"
                    leading={
                      <IconTile variant="accent" size="sm">
                        <Check aria-hidden />
                      </IconTile>
                    }
                    title="Sharma family replied"
                    description="2 adults · 1 child"
                  />
                </Card>
              </Stack>
            </Grid>

            <Separator />

            {/* Dashboard pieces */}
            <Stack gap={4}>
              <Heading size="md" as="h2">
                Guest overview
              </Heading>
              <Grid cols={4}>
                <StatTile icon={<Users />} value={84} label="Confirmed guests" />
                <StatTile icon={<UserCheck />} value={25} label="Families replied" />
                <StatTile icon={<Clock />} value={7} label="Pending replies" />
                <StatTile icon={<X />} value={2} label="Declined families" />
              </Grid>
              <Grid cols={2}>
                <Card>
                  <CardHeader>
                    <CardTitle as="h3" className="font-sans text-sm font-semibold">
                      Family replies
                    </CardTitle>
                    <CardDescription>25 of 32 families replied</CardDescription>
                  </CardHeader>
                  <ProgressBar segments={familyReplies} />
                  <ProgressLegend segments={familyReplies} />
                </Card>
                <Card>
                  <CardTitle as="h3" className="font-sans text-sm font-semibold">
                    Function headcounts
                  </CardTitle>
                  <ListRow
                    variant="plain"
                    leading={<IconTile size="sm">🍽</IconTile>}
                    title="Welcome lunch"
                    description="19 Dec · 12:30 pm"
                    trailing={<Text weight="bold">60</Text>}
                  />
                  <ListRow
                    variant="plain"
                    leading={<IconTile size="sm">🌙</IconTile>}
                    title="Family dinner"
                    description="20 Dec · 7:30 pm"
                    trailing={<Text weight="bold">73</Text>}
                  />
                </Card>
              </Grid>
              <Inline gap={3}>
                <Avatar name="Aditi Mehta" />
                <Avatar name="Rohan Sharma" variant="primary" />
                <Avatar name="Anjali" size="lg" />
              </Inline>
            </Stack>

            <Separator />

            {/* Form */}
            <Grid cols={2} gap={8}>
              <Card as="form" padding="lg">
                <CardTitle>Event details</CardTitle>
                <Field label="Event name">
                  <Input name="name" defaultValue="Mehta Family Reunion" />
                </Field>
                <Field label="Event type">
                  <Select name="type" defaultValue="family">
                    <option value="family">Family gathering</option>
                    <option value="wedding">Wedding</option>
                    <option value="birthday">Birthday</option>
                  </Select>
                </Field>
                <Field label="City" error="Enter a city.">
                  <Input name="city" placeholder="Jaipur, Rajasthan" />
                </Field>
                <Grid cols={2} gap={3}>
                  <Field label="Start date">
                    <Input type="date" name="start" defaultValue="2026-12-19" />
                  </Field>
                  <Field label="End date">
                    <Input type="date" name="end" defaultValue="2026-12-20" />
                  </Field>
                </Grid>
                <Field label="Note for guests" hint="Set exact times and locations in Functions.">
                  <Textarea name="note" />
                </Field>
                <CardFooter className="justify-between">
                  <Button variant="ghost">Save as a draft</Button>
                  <Button type="submit">Continue to functions</Button>
                </CardFooter>
              </Card>

              <Stack gap={4}>
                <Heading size="xl">Good to know.</Heading>
                <Accordion>
                  <AccordionItem name="faq" title="Do guests need an account?">
                    No. Each family gets a private link and replies without signing in.
                  </AccordionItem>
                  <AccordionItem name="faq" title="Can one family reply for everyone?">
                    Yes. One reply covers every member and every function they&apos;re invited to.
                  </AccordionItem>
                  <AccordionItem name="faq" title="Can I change details after sending?">
                    Yes. Guests always see the latest details on their invitation.
                  </AccordionItem>
                </Accordion>
              </Stack>
            </Grid>
          </Stack>
        </Container>
      </Section>
    </>
  );
}
