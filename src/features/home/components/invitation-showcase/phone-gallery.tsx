"use client";

import { track } from "@/lib/analytics";
import Image from "next/image";
import { Link } from "@/components/ui/link";
import { useState } from "react";

import { Button, Heading } from "@/components/ui";
import { routes } from "@/config/routes";
import { CardCover } from "@/features/invitations/two-page/cover";
import { cn } from "@/lib/utils";

import { phoneHome } from "../../content";
import type { PhoneFormat, PhoneGallery as Gallery } from "../../phone-designs";
import { ArchFrame } from "../palace/arch-frame";
import { LotusLine } from "../palace/lotus-line";
import styles from "./phone-gallery.module.css";

/** Phones: a plain two-column grid of designs with a filter and palace arches, in place of the desktop fan. */
export function PhoneGallery({ gallery }: { gallery: Gallery }) {
  const [format, setFormat] = useState<PhoneFormat>("all");
  const current = gallery.find((group) => group.format === format) ?? gallery[0];
  if (!current) return null;

  return (
    <div className={cn(styles.gallery, "md:hidden")}>
      <div className="px-5 pt-9 pb-7">
        <LotusLine className={styles.lotus} />
        <Heading as="h2" size="lg" className="mt-3 text-center">
          {phoneHome.gallery.title}
        </Heading>
        <div role="group" aria-label="Invitation format" className={cn(styles.tabs, "mt-3")}>
          {gallery.map((group) => (
            <button
              key={group.format}
              type="button"
              aria-pressed={group.format === current.format}
              onClick={() => {
                track("Clicked Format Tab", { source: "home_gallery", format: group.format });
                setFormat(group.format);
              }}
            >
              {phoneHome.formats[group.format].filter}
            </button>
          ))}
        </div>
        <ul className="mt-7 grid grid-cols-2 items-start gap-x-7 gap-y-7 px-1.5 text-center">
          {current.items.map((item) => (
            <li key={item.templateId}>
              <Link
                href={routes.templateReel(item.design.id, "home_gallery")}
                prefetch={false}
                className="block"
              >
                <ArchFrame shape="short">
                  {item.kind === "paper" ? (
                    <span className={styles.paper}>
                      <CardCover
                        design={item.design}
                        details={item.design.sample}
                        titleAs="span"
                        thumbnail
                      />
                    </span>
                  ) : (
                    <Image
                      src={item.design.poster}
                      alt=""
                      fill
                      sizes="50vw"
                      className="object-cover"
                    />
                  )}
                </ArchFrame>
                <span className="mt-4 block font-serif text-lg leading-tight font-medium">
                  {item.title}
                </span>
                <span className={cn(styles.kind, "mt-1 block text-[0.8125rem] font-semibold")}>
                  {phoneHome.formats[item.kind].label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div
        className={cn(
          styles.bar,
          "sticky bottom-0 z-10 px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]",
        )}
      >
        <Button
          href={routes.catalogue("home_gallery", current.format)}
          size="lg"
          fullWidth
          className={cn(styles.seeAll, "h-14 text-base font-extrabold")}
        >
          {phoneHome.gallery.seeAll}
        </Button>
      </div>
    </div>
  );
}
