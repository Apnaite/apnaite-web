"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { recentTemplate } from "./login-template";
import styles from "./login.module.css";

type Template = { id: string; title: string; poster: string };

// Selection changes on other pages. Take a fresh snapshot each time login mounts.
const subscribe = () => () => {};

export function LoginGallery({ templates, editor }: { templates: Template[]; editor?: string }) {
  const recent = useSyncExternalStore(subscribe, recentTemplate, () => null);
  const selected = templates.find((t) => t.id !== "sheesh-mahal" && t.id === (editor ?? recent));
  const defaults = ["noor-bagh", "mor-bagh", "pink-city-post"].map((id) =>
    templates.find((t) => t.id === id)!,
  );
  const [left, center, right] = defaults;
  const sides = [left, right, center].filter((t) => t !== selected);

  return (
    <figure className={styles.gallery}>
      <div className={styles.cards}>
        {[sides[0], selected ?? center, sides[1]].map((card, index) => (
          <div key={card.id} data-design={card.id}>
            <Image
              fill
              src={card.poster}
              alt={index === 1 ? card.title : ""}
              sizes="(max-width: 760px) 120px, (max-width: 1400px) 17vw, 270px"
              loading="eager"
            />
            {card.id === "noor-bagh" && (
              <video muted playsInline autoPlay aria-hidden="true">
                <source
                  src="/videos/login-noor-bagh.mp4"
                  type="video/mp4"
                  media="(prefers-reduced-motion: no-preference)"
                />
              </video>
            )}
          </div>
        ))}
      </div>
      <figcaption>
        {selected ? (
          selected.title
        ) : (
          <>
            Pick your <em>design.</em>
          </>
        )}
      </figcaption>
    </figure>
  );
}
