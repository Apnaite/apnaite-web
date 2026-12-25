"use client";

import { Link } from "@/components/ui/link";
import { track } from "@/lib/analytics";
import { useEffect } from "react";

import { enabledDesigns, type CatalogueTemplate } from "@/features/templates/catalogue";
import { Section } from "@/components/layout";
import { Heading, Highlight } from "@/components/ui";
import { routes } from "@/config/routes";
import { invitationTemplates } from "@/features/invitations/gallery/content";
import { TemplateGrid } from "@/features/invitations/gallery/template-grid";

import { invitationShowcase, sections } from "../../content";
import type { PhoneGallery as Gallery } from "../../phone-designs";
import { usePhone } from "../../use-phone";

import styles from "./entrance.module.css";
import { PhoneGallery } from "./phone-gallery";

export function InvitationShowcase({
  templates,
  phoneGallery,
}: {
  templates: CatalogueTemplate[];
  phoneGallery: Gallery;
}) {
  const phone = usePhone();
  const enabled = enabledDesigns(invitationTemplates, templates, "ANIMATED");
  const curated = invitationShowcase.featured.flatMap((id) =>
    enabled.filter((design) => design.id === id),
  );
  const featured = curated.length ? curated : enabled;
  useEffect(() => {
    if (window.location.hash !== `#${sections.invitations}`) return;

    // Align deep links after the scroll-linked hero has hydrated and measured its height.
    const frame = requestAnimationFrame(() => {
      document.getElementById(sections.invitations)?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!featured.length) return null;

  return (
    <Section
      id={sections.invitations}
      spacing="none"
      tabIndex={-1}
      className={`${styles.showcase} scroll-mt-0 pt-[clamp(2rem,4.4svh,4.5rem)] pb-[clamp(1.5rem,4svh,3.5rem)] max-md:py-0`}
      aria-labelledby="invitation-showcase-title"
    >
      <PhoneGallery gallery={phoneGallery} />
      <div className={`${styles.runway} max-md:hidden`}>
        <div className={styles.stage} data-fan-stage>
          <header className="mb-[clamp(1rem,2.6svh,2rem)] text-center">
            <Heading
              as="h2"
              id="invitation-showcase-title"
              size="lg"
              className="max-sm:text-[clamp(2.125rem,10vw,2.75rem)]"
            >
              {invitationShowcase.heading.lead}{" "}
              <Highlight className={styles.highlight}>
                {invitationShowcase.heading.highlight}
              </Highlight>
            </Heading>
            <nav
              aria-label="Browse invitation designs"
              className={`${styles.formats} mt-[clamp(0.875rem,2.2svh,1.5rem)] flex flex-wrap items-center justify-center gap-3`}
            >
              <Link
                href={routes.catalogue("home_formats", "animated")}
                onClick={() =>
                  track("Clicked Format Tab", { source: "home_formats", format: "animated" })
                }
                className="shadow-soft inline-flex min-h-11 items-center rounded-full border border-border-strong bg-inverse px-6 text-sm font-bold text-inverse-foreground transition-transform hover:-translate-y-0.5"
              >
                {invitationShowcase.formats.animated}
              </Link>
              <Link
                href={routes.catalogue("home_formats", "paper")}
                onClick={() =>
                  track("Clicked Format Tab", { source: "home_formats", format: "paper" })
                }
                className={`${styles.desktopOnly} hover:bg-muted inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-6 text-sm font-bold text-foreground transition-colors`}
              >
                {invitationShowcase.formats.paper}
              </Link>
              <Link
                href={routes.catalogue("home_formats")}
                onClick={() =>
                  track("Clicked Format Tab", { source: "home_formats", format: "all" })
                }
                className={`${styles.allDesigns} inline-flex min-h-11 items-center px-3 text-sm font-bold text-accent-text underline decoration-accent/50 underline-offset-4 transition-colors hover:text-foreground`}
              >
                <span className={styles.mobileOnly}>{invitationShowcase.formats.all}</span>
                <span className={styles.desktopOnly}>{invitationShowcase.seeAll}</span>
              </Link>
            </nav>
          </header>
          <div className="h-full" data-fan-cards>
            {/* Not on phones: hidden there, its preview video would still download and play. */}
            {!phone && (
              <TemplateGrid
                templates={featured}
                collection={{
                  href: routes.catalogue("home_carousel", "animated"),
                  label: invitationShowcase.seeAll,
                }}
              />
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
