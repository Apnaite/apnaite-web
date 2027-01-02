"use client";

import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/components/ui/link";

import { routes } from "@/config/routes";

import type { BloomInvitation } from "../bloom/content";
import { useIsInvitationFrame } from "../components/editor-preview";
import { InvitationMusic } from "../components/invitation-music";
import { useInvitationDetails } from "../components/use-invitation-details";
import { useInvitationReveal } from "../components/use-invitation-reveal";
import { PalaceJourney } from "../scenes/palace-journey";
import s from "./invitation.module.css";
import { shubhVivahDesign, shubhVivahSample } from "./content";

export function ShubhVivahInvitation({
  saved,
  previewNav,
}: { saved?: BloomInvitation; previewNav?: React.ReactNode } = {}) {
  const { payload, invitation, isSample, pending, unsupported } = useInvitationDetails(
    shubhVivahSample,
    saved,
  );

  if (pending) {
    return (
      <main className="grid min-h-dvh place-content-center bg-[#fffbf1] px-5 text-center text-[#343b28]">
        <p role="status">Opening the invitation…</p>
      </main>
    );
  }

  if (!invitation) {
    return (
      <main className="grid min-h-dvh place-content-center gap-3 bg-[#fffbf1] px-5 text-center text-[#343b28]">
        <h1 className="font-serif text-3xl">
          {unsupported
            ? "Open this invitation in another browser"
            : "This invitation link is incomplete"}
        </h1>
        <p>
          {unsupported
            ? "Copy the link into an up-to-date browser."
            : "Ask the hosts to send you the full link."}
        </p>
        <Link href={shubhVivahDesign.guest} className="font-semibold underline underline-offset-4">
          View the sample
        </Link>
      </main>
    );
  }

  return (
    <Stationery
      key={payload ?? "sample"}
      invitation={invitation}
      sample={isSample}
      previewNav={previewNav}
    />
  );
}

// Keep the original envelope and camera move in the same scroll surface as the rest of the invitation.
function Stationery({
  invitation,
  sample,
  previewNav,
}: {
  invitation: BloomInvitation;
  sample: boolean;
  previewNav?: React.ReactNode;
}) {
  const framed = useIsInvitationFrame();
  const { stage, title, open, openFromTap, locked, skip, play, replay } = useInvitationReveal(3670);
  const names = invitation.names.join(" & ");
  const monogram = invitation.names
    .map((name) => Array.from(name)[0]?.toLocaleUpperCase())
    .join(" | ");
  function enter() {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("journey")?.scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
  }
  return (
    <main>
      <InvitationMusic design={shubhVivahDesign.id} choice={invitation.music} sample={sample} />
      <section
        key={play}
        ref={stage}
        className={s.cover}
        data-editor-section="cover"
        data-locked={locked || undefined}
        data-waiting={!open || undefined}
        data-opening={(locked && open) || undefined}
        data-long={names.length > 32 ? "extra" : names.length > 20 ? "long" : undefined}
      >
        {sample && !framed && (
          <header className={s.navigation}>
            {previewNav ?? (
              <>
                <Link href={routes.invitations}>All designs</Link>
                <Link href={shubhVivahDesign.editor}>
                  Use this design <ArrowUpRight size={14} aria-hidden />
                </Link>
              </>
            )}
          </header>
        )}
        {locked && (
          <>
            <svg className={s.svgDefs} aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id="goldFoil" x1="0" x2="1">
                  <stop stopColor="var(--gold)" />
                  <stop offset=".48" stopColor="var(--gold-bright)" />
                  <stop offset="1" stopColor="var(--gold)" />
                </linearGradient>
                <symbol id="weddingLotus" viewBox="0 0 60 48">
                  <path
                    d="M30 36C14 25 24 12 30 5c6 7 16 20 0 31ZM30 36C13 41 5 30 5 19c12 1 21 8 25 17Zm0 0c17 5 25-6 25-17-12 1-21 8-25 17ZM17 43h26"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </symbol>
              </defs>
            </svg>
            <section
              className={s.prelude}
              onPointerMove={
                open
                  ? undefined
                  : (e) => {
                      if (
                        e.pointerType !== "mouse" ||
                        matchMedia("(prefers-reduced-motion: reduce)").matches
                      )
                        return;
                      e.currentTarget.style.setProperty(
                        "--tilt-x",
                        (e.clientX / innerWidth - 0.5) * 12 + "deg",
                      );
                      e.currentTarget.style.setProperty(
                        "--tilt-y",
                        (e.clientY / innerHeight - 0.5) * -10 + "deg",
                      );
                    }
              }
              aria-label="Wedding invitation envelope"
            >
              <div className={s.velvetNoise} aria-hidden="true"></div>

              <div className={s.particleField} aria-hidden="true">
                {Array.from({ length: 20 }, (_, i) => (
                  <i
                    key={i}
                    className={s.dust}
                    style={
                      {
                        left: ((i * 43) % 100) + "%",
                        top: ((i * 37) % 100) + "%",
                        width: 2 + (i % 4),
                        height: 2 + (i % 4),
                        opacity: 0.25 + 0.1 * (i % 5),
                        animationDuration: 5 + (i % 6) + "s",
                        animationDelay: -i * 1.37 + "s",
                        "--dx": ((i * 53) % 80) - 40 + "px",
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
              <div className={s.preludeTitle}>
                <p className={s.invocation} lang="hi">
                  श्री गणेशाय नमः
                </p>
                <p>{names}</p>
              </div>
              <div className={s.envelopeWrap}>
                <div className={s.envelopeShadow} aria-hidden="true"></div>
                <div className={s.envelopeFloat}>
                  <div className={s.envelope}>
                    <div className={s.envelopeBack}>
                      <span className={s.velvetNoise + " " + s.envelopeMaterial}></span>
                    </div>
                    <svg
                      className={s.envelopeEngraving}
                      viewBox="0 0 600 380"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <rect
                        x="9"
                        y="9"
                        width="582"
                        height="362"
                        rx="6"
                        fill="none"
                        stroke="url(#goldFoil)"
                        strokeWidth="1.6"
                      />
                      <rect
                        x="16"
                        y="16"
                        width="568"
                        height="348"
                        rx="4"
                        fill="none"
                        stroke="var(--gold)"
                        strokeWidth="1"
                        strokeDasharray="2 3"
                      />
                    </svg>
                    <div className={s.envelopeLiner} aria-hidden="true">
                      <svg viewBox="0 0 60 48">
                        <use href="#weddingLotus" />
                      </svg>
                      <p className={s.invocation} lang="hi">
                        शुभ विवाह
                      </p>
                      <strong>{names}</strong>
                    </div>
                    <div className={s.envelopeFront}></div>
                    <div className={s.envelopeAddress}>
                      <p className={s.addressSmall}>SHUBH VIVAH</p>
                      <p className={s.addressScript}>
                        <span>{sample ? "Dear Gupta Family" : "With love, to our guests"}</span>
                      </p>
                    </div>
                    <div className={s.envelopeCorner} aria-hidden="true">
                      <svg
                        className={s.envelopeEmblem}
                        viewBox="0 0 60 60"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      >
                        <circle cx="30" cy="30" r="27" strokeDasharray="1 3" />
                        <path d="M30 42C15 30 25 23 30 14c5 9 15 16 0 28ZM30 42C13 43 9 30 10 25c10 2 18 6 20 17Zm0 0c17 1 21-12 20-17-10 2-18 6-20 17ZM18 47h24" />
                      </svg>
                    </div>
                    <div className={s.mauli} aria-hidden="true">
                      <svg viewBox="0 0 600 380" preserveAspectRatio="none">
                        <path
                          d="M-20 209C95 211 190 194 300 208S500 230 620 203M-20 218C99 210 204 221 300 208S512 197 620 212M300 208q-32 31-66 29m66-29q31 33 67 36"
                          fill="none"
                          stroke="var(--gold)"
                          strokeWidth="3.5"
                        />
                        <path
                          d="M-20 207C95 209 190 192 300 206S500 228 620 201M-20 216C99 208 204 219 300 206S512 195 620 210M300 206q-32 31-66 29m66-29q31 33 67 36"
                          fill="none"
                          stroke="var(--gold-bright)"
                          strokeWidth="1.2"
                          strokeDasharray="5 3"
                        />
                      </svg>
                    </div>
                    <div className={s.envelopeFlap}>
                      <div className={s.envelopeFlapFace}>
                        <span className={s.velvetNoise + " " + s.envelopeMaterial}></span>
                      </div>
                      <svg
                        className={s.envelopeEngraving}
                        viewBox="0 0 600 230"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M4 3C114 80 238 195 300 211C362 195 486 80 596 3"
                          fill="none"
                          stroke="url(#goldFoil)"
                          strokeWidth="2.2"
                        />
                        <path
                          className={s.flapStitch}
                          d="M24 8Q193 120 300 195Q407 120 576 8"
                          fill="none"
                          stroke="var(--gold)"
                          strokeWidth="1.5"
                        />
                      </svg>
                    </div>
                    <span className={s.waxSeal} aria-hidden="true">
                      {monogram}
                    </span>
                    <span className={s.sealPieces} aria-hidden="true">
                      <i className={s.sealPiece}></i>
                      <i className={s.sealPiece}></i>
                      <i className={s.sealPiece}></i>
                      <i className={s.sealSpark}></i>
                      <i className={s.sealSpark}></i>
                      <i className={s.sealSpark}></i>
                      <i className={s.sealSpark}></i>
                      <i className={s.sealSpark}></i>
                      <i className={s.sealSpark}></i>
                    </span>
                  </div>
                </div>
                <div className={s.envelopeHint} aria-hidden="true">
                  <p>Tap or scroll to open</p>
                  <div className={s.sealPulse}></div>
                </div>
                <button
                  className={s.envelopeOpen}
                  data-open-invitation
                  onClick={openFromTap}
                  disabled={open}
                  type="button"
                  aria-label="Open the wedding invitation"
                ></button>
              </div>
            </section>
            <button className={s.skipIntro} type="button" data-open-invitation onClick={skip}>
              Skip opening
            </button>
          </>
        )}
        <section className={s.heroWorld} inert={locked}>
          <div className={s.courtyardArt}>
            <picture>
              <source
                media="(max-width: 680px)"
                srcSet="/images/invitation-templates/shubh-vivah/mandap-mobile.webp"
              />
              <img
                src="/images/invitation-templates/shubh-vivah/mandap.webp"
                width="1672"
                height="941"
                fetchPriority="high"
                alt="Marigold garlands frame a cream wedding mandap, with brass diyas along its stone aisle"
              />
            </picture>
            <svg
              className={s.thresholdPier + " " + s.thresholdPierLeft}
              viewBox="0 0 121 461"
              preserveAspectRatio="xMaxYMin slice"
              aria-hidden="true"
            >
              <defs>
                <clipPath id="shubh-left-pier">
                  <path d="M0 0H122L119 29 124 70 121 121 124 152 121 168 129 175 124 184 110 184 110 231 108 277 110 329 108 382 106 461H0Z" />
                </clipPath>
              </defs>
              <image
                href="/images/invitation-templates/shubh-vivah/mandap.webp"
                width="820"
                height="461"
                clipPath="url(#shubh-left-pier)"
              />
            </svg>
            <svg
              className={s.thresholdPier + " " + s.thresholdPierRight}
              viewBox="679 0 141 461"
              preserveAspectRatio="xMinYMin slice"
              aria-hidden="true"
            >
              <defs>
                <clipPath id="shubh-right-pier">
                  <path d="M679 0H820V461H710L707 395 709 330 700 304 697 245 695 191 673 190 669 181 673 163 676 94 670 71 674 39Z" />
                </clipPath>
              </defs>
              <image
                href="/images/invitation-templates/shubh-vivah/mandap.webp"
                width="820"
                height="461"
                clipPath="url(#shubh-right-pier)"
              />
            </svg>
          </div>
          <div className={s.heroCopy}>
            <p className={s.invocation} lang="hi">
              शुभ विवाह
            </p>
            <p className={s.kicker}>{invitation.family?.hosts || "Together with our families"}</p>
            <p className={s.heroInviteLine}>invite you to celebrate the wedding of</p>
            <h1 ref={title} tabIndex={-1}>
              <span>{names}</span>
            </h1>
            <p className={s.heroDate}>
              <span>{invitation.weddingDate.split("-").reverse().join(" · ")}</span>
              <span> · </span>
              <span>{sample ? "New Delhi" : invitation.venue}</span>
            </p>
          </div>
          {!locked && (
            <button onClick={enter} className={s.heroScroll} type="button">
              <span>View wedding details</span>
              <span aria-hidden="true">↓</span>
            </button>
          )}
        </section>
      </section>
      <div hidden={locked}>
        <PalaceJourney design="shubh" invitation={invitation} sample={sample} replay={replay} />
      </div>
    </main>
  );
}
