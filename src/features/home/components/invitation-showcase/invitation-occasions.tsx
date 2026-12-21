"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Section } from "@/components/layout";
import { invitationOccasions } from "../../content";
import styles from "./invitation-occasions.module.css";

const { options } = invitationOccasions;
const initialOrder = options.map((_, index) => index);

function toFront(order: number[], index: number) {
  return order[0] === index ? order : [index, ...order.filter((i) => i !== index)];
}

export function InvitationOccasions() {
  const [order, setOrder] = useState(initialOrder);
  const start = useRef<{ x: number; y: number } | null>(null);
  const content = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  // Keyboard focus in the section: the visitor is choosing, so don't move it under them.
  const [held, setHeld] = useState(false);
  const selected = order[0];

  useEffect(() => {
    const element = content.current;
    if (!element) return;
    let onScreen = false;
    const sync = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  function select(index: number) {
    setOrder((previous) => toFront(previous, index));
  }

  function step(direction: number) {
    return (selected + direction + options.length) % options.length;
  }

  return (
    <Section
      id="invitation-occasions"
      tone="inverse"
      spacing="none"
      aria-labelledby="invitation-occasions-title"
      className={styles.album}
    >
      <div
        className={styles.content}
        ref={content}
        // Not a tap: its focus would stay on the button and stop the shuffle for good.
        onFocus={(event) => event.target.matches(":focus-visible") && setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <h2 id="invitation-occasions-title">
          {invitationOccasions.heading.lead} <em>{invitationOccasions.heading.highlight}</em>
        </h2>
        <div
          className={styles.book}
          data-shuffled={order !== initialOrder || undefined}
          aria-hidden="true"
          onTouchStart={(event) => {
            const touch = event.touches[0];
            start.current =
              event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
          }}
          onTouchCancel={() => {
            start.current = null;
          }}
          onTouchEnd={(event) => {
            const origin = start.current;
            start.current = null;
            if (!origin) return;
            const touch = event.changedTouches[0];
            const dx = touch.clientX - origin.x;
            if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(touch.clientY - origin.y) * 1.3)
              select(step(dx < 0 ? 1 : -1));
          }}
        >
          {/* Keep each print mounted so the same photo can move between layers. */}
          {options.map(({ id, label, photo }, index) => {
            const depth = order.indexOf(index);
            return (
              <div
                key={id}
                data-depth={depth}
                style={{ zIndex: options.length - depth }}
                className={styles.print}
              >
                <div className={styles.photo}>
                  <Image
                    src={photo}
                    alt=""
                    fill
                    sizes="(max-width:740px) 59vw, (max-width:1300px) 44vw, 540px"
                    className="object-cover"
                    draggable={false}
                  />
                </div>
                <div className={styles.caption}>
                  {label} invitations
                  <svg viewBox="0 0 60 38" stroke="currentColor" strokeWidth="1.5" fill="none">
                    <path d="M30 33Q14 18 30 2Q46 18 30 33ZM27 32Q10 31 9 10Q18 12 23 19M33 32Q50 31 51 10Q42 12 37 19M12 23L2 20Q8 37 29 33M48 23L58 20Q52 37 31 33M30 32V15" />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
        <div role="group" aria-labelledby="invitation-occasions-title" className={styles.choices}>
          {options.map(({ id, label }, index) => (
            <button
              type="button"
              key={id}
              aria-pressed={selected === index}
              onClick={() => select(index)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                event.preventDefault();
                const next =
                  (index + (event.key === "ArrowLeft" ? -1 : 1) + options.length) % options.length;
                select(next);
                event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
              }}
            >
              {label}
              <span>
                {index === selected && (
                  <>
                    <Check aria-hidden="true" />
                    {/* The ring is the shuffle's clock. Pausing it keeps the time left, and it
                        only exists on the selected row, so every change starts it again. */}
                    <svg className={styles.timer} viewBox="0 0 36 36" aria-hidden="true">
                      <circle cx="18" cy="18" r="16" />
                      <circle
                        cx="18"
                        cy="18"
                        r="16"
                        pathLength="1"
                        style={{ animationPlayState: visible && !held ? "running" : "paused" }}
                        onAnimationEnd={() => select(step(1))}
                      />
                    </svg>
                  </>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
    </Section>
  );
}
