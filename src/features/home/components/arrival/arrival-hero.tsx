"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode } from "react";

import { Button, Heading, Highlight, Text } from "@/components/ui";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

import { sections } from "../../content";
import styles from "./arrival.module.css";
import { PhotoFxLayer } from "./atmosphere/photo-fx-layer";
import { WindPetals } from "./atmosphere/wind-petals";
import { motionAllowed } from "./atmosphere/wind";
import type { ArrivalScene } from "./types";
import { scrollToSceneEnd, useArrivalProgress } from "./use-arrival-progress";

type ArrivalHeroProps = {
  scene: ArrivalScene;
  /** The site header, drawn over the photo. */
  header: ReactNode;
};

/**
 * Full-screen hero that plays a scroll animation: the gate opens, the camera walks into the
 * courtyard and a caption card fades in. Pick the scene with the `scene` prop.
 */
export function ArrivalHero({ scene, header }: ArrivalHeroProps) {
  // Photos are served as-is (`unoptimized`): they are already compressed 1536px WebP files,
  // and on-the-fly resizing would only delay the first frame.
  const wrapperRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useArrivalProgress(wrapperRef, stageRef, { hasGate: Boolean(scene.gate) });

  // Swaying flowers and petals: only for visitors who allow motion.
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || !motionAllowed()) return;
    wrapper.dataset.fx = "";
    return () => {
      delete wrapper.dataset.fx;
    };
  }, []);

  const onTriggerClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (!wrapper || !stage || !wrapper.hasAttribute("data-ready")) return;
    if (wrapper.dataset.phase === "arrived") {
      const gallery = document.getElementById(sections.invitations);
      if (!gallery || event.currentTarget.hash !== "#" + gallery.id) return;
      event.preventDefault();
      if (window.location.hash !== event.currentTarget.hash)
        window.history.pushState(null, "", event.currentTarget.hash);
      gallery.focus({ preventScroll: true });
      gallery.scrollIntoView({ behavior: "smooth" });
      return;
    }
    event.preventDefault();
    scrollToSceneEnd(wrapper, stage);
  };

  const isLightCard = scene.id === "under-the-lights";
  const { createInvitation } = scene.arrival;
  const nextSection = createInvitation ? sections.invitations : sections.howItWorks;

  return (
    <section
      ref={wrapperRef}
      id="top"
      data-scene={scene.id}
      aria-labelledby="hero-title"
      className={cn(styles.arrival, "scope-inverse")}
    >
      <div ref={stageRef} className={styles.stage}>
        <div aria-hidden className={styles.media}>
          <Image
            src={scene.interior.src}
            width={scene.interior.width}
            height={scene.interior.height}
            sizes="100vw"
            alt=""
            unoptimized
            loading="eager"
            className={cn(styles.photo, styles.interior)}
          />
          <div className={styles.threshold}>
            {scene.gate ? (
              <Image
                src={scene.approach.src}
                width={scene.approach.width}
                height={scene.approach.height}
                sizes="150vw"
                alt=""
                unoptimized
                loading="eager"
                className={cn(styles.photo, styles.thresholdPhoto)}
              />
            ) : null}
            <Image
              src={scene.approach.src}
              width={scene.approach.width}
              height={scene.approach.height}
              sizes="100vw"
              alt=""
              unoptimized
              preload
              className={cn(styles.photo, styles.approach)}
            />
            {scene.approach.fx ? <PhotoFxLayer fx={scene.approach.fx} /> : null}
          </div>
          {scene.gate ? (
            <div className={styles.leaves}>
              <div
                className={cn(styles.leaf, styles.leafLeft)}
                style={{ "--leaf-image": `url(${scene.gate.left})` } as CSSProperties}
              />
              <div
                className={cn(styles.leaf, styles.leafRight)}
                style={{ "--leaf-image": `url(${scene.gate.right})` } as CSSProperties}
              />
            </div>
          ) : null}
          <div className={styles.shade} />
          <WindPetals className={cn(styles.fxLayer, styles.petals)} />
        </div>

        {header}

        <div className={styles.copy}>
          <Heading id="hero-title" size="display">
            {scene.heading.lead} <Highlight>{scene.heading.highlight}</Highlight>
          </Heading>
          <Text size="lg" weight="medium" className="text-foreground">
            {scene.description}
          </Text>
          {scene.createInvitation && (
            <Button
              href={routes.allInvitations}
              variant="accent"
              size="lg"
              shape="pill"
              data-copy-action
              className={cn(styles.copyAction, "px-7 font-extrabold md:h-14 md:px-9 md:text-base")}
            >
              {scene.createInvitation}
            </Button>
          )}
        </div>

        <div
          className={cn(
            styles.arrivalCard,
            "border",
            isLightCard
              ? "scope-default border-border bg-background/95"
              : "border-border bg-inverse/90",
          )}
        >
          {scene.arrival.label && (
            <p className="text-[0.8125rem] font-extrabold tracking-[0.1em] text-accent-text uppercase">
              {scene.arrival.label}
            </p>
          )}
          <Heading as="p" size="lg" className={cn("max-w-[13ch]", scene.arrival.label && "mt-2")}>
            {scene.arrival.title}
          </Heading>
          <Text className="mt-3 max-w-[36ch]">{scene.arrival.description}</Text>
          {createInvitation && (
            <Button
              href={routes.allInvitations}
              variant="accent"
              size="lg"
              className={cn(styles.arrivalAction, "mt-5 font-extrabold")}
            >
              {createInvitation}
            </Button>
          )}
        </div>

        {scene.id !== "wedding-house" && (
          <a
            href={`#${nextSection}`}
            onClick={onTriggerClick}
            className={cn(
              styles.trigger,
              "inline-flex min-h-[2.875rem] items-center justify-center gap-3 rounded-full border border-border-strong bg-inverse/90 px-5 py-3 text-sm font-extrabold transition-colors hover:bg-primary",
            )}
          >
            {scene.prompts.start ? (
              <span className={styles.promptStart}>{scene.prompts.start}</span>
            ) : null}
            {scene.prompts.travel ? (
              <span className={styles.promptTravel}>{scene.prompts.travel}</span>
            ) : null}
            <span className={styles.promptEnd}>{scene.prompts.end}</span>
          </a>
        )}
      </div>
    </section>
  );
}
