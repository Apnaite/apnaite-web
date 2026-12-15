"use client";

import { ArrowUpRight, Shuffle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { invitationTemplates, type InvitationTemplate } from "../gallery/content";
import { cardDesigns, type CardDesign } from "../two-page/content";
import { CardCover } from "../two-page/cover";
import styles from "./collection.module.css";

type Item =
  { kind: "animated"; design: InvitationTemplate } | { kind: "paper"; design: CardDesign };

type Format = "all" | "animated" | "paper";

type Lane = { id: string; title: string; note: string; items: Item[] };

/** Animated designs grouped by where the celebration feels like it takes place. */
const settings: { id: string; title: string; note: string; designs: string[] }[] = [
  {
    id: "palaces",
    title: "Palaces & havelis",
    note: "Courtyards, royal arrivals and Jaipur pink.",
    designs: [
      "rambagh-palace",
      "lotus-dawn",
      "palace-express",
      "gulmohar-house",
      "pink-city-post",
      "rang-rez",
    ],
  },
  {
    id: "tradition",
    title: "Temples & tradition",
    note: "Brass, marigolds and the mandap.",
    designs: ["devalaya-temple", "champaa-temple", "shubh-vivah", "kesar-baraat", "malabar-gold"],
  },
  {
    id: "night",
    title: "After dark",
    note: "Diyas, fireworks and a moonlit dance floor.",
    designs: [
      "sheesh-mahal",
      "jashn-noir",
      "fort-of-stars",
      "deep-ganga",
      "chand-bagh",
      "vinyl-vows",
    ],
  },
  {
    id: "gardens",
    title: "Gardens in bloom",
    note: "Peacocks, roses and hand-painted florals.",
    designs: ["bloom-and-brass", "rosewater-folio", "mor-bagh", "gulab-silk"],
  },
  {
    id: "far",
    title: "By the water, up the hills",
    note: "Beaches, lakes, pines and tea country.",
    designs: [
      "mogra-tide",
      "shikara-lake",
      "konkan-tide",
      "cedar-snow",
      "blue-hour",
      "nilgiri-mist",
    ],
  },
];

function buildLanes(): Lane[] {
  const animated = new Map(invitationTemplates.map((design) => [design.id as string, design]));
  const lanes: Lane[] = settings.map(({ designs, ...lane }) => ({
    ...lane,
    items: designs.flatMap((id) => {
      const design = animated.get(id);
      if (!design) return [];
      animated.delete(id);
      return [{ kind: "animated" as const, design }];
    }),
  }));
  // New designs appear here until they are given a setting above.
  lanes.push({
    id: "different",
    title: "Something different",
    note: "For couples who like to surprise their guests.",
    items: [...animated.values()].map((design) => ({ kind: "animated", design })),
  });
  lanes.push({
    id: "paper",
    title: "Two-page cards",
    note: "A cover and a details card, for every function.",
    items: cardDesigns.map((design) => ({ kind: "paper", design })),
  });
  return lanes.filter(({ items }) => items.length > 0);
}

const lanes = buildLanes();
const allItems = lanes.flatMap(({ items }) => items);
const counts: Record<Format, number> = {
  all: allItems.length,
  animated: allItems.filter(({ kind }) => kind === "animated").length,
  paper: allItems.filter(({ kind }) => kind === "paper").length,
};
const formatLabels: Record<Format, string> = {
  all: "All",
  animated: "Animated",
  paper: "Two-page",
};

/** How far the wire hangs at a point along it, in px (matches the SVG curve). */
function sag(t: number) {
  return 4 + 104 * t * (1 - t);
}

function chunk<T>(items: T[], size: number) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, i * size + size),
  );
}

function itemKey(item: Item) {
  return item.kind + "-" + item.design.id;
}

function Hanging({
  item,
  index,
  count,
  chosen,
  live,
  onLive,
}: {
  item: Item;
  index: number;
  count: number;
  chosen: boolean;
  live: boolean;
  onLive: (key: string | null) => void;
}) {
  const t = (index + 0.5) / count;
  const { design } = item;
  const key = itemKey(item);
  // Cards hang a little crooked, each its own way, and sway out of step.
  const tilt = ((design.id.length * 7 + index * 5) % 7) - 3;
  const style = {
    "--drop": sag(t) + "px",
    "--tilt": tilt * 0.6 + "deg",
    "--sway": 5 + ((index * 3) % 4) + "s",
    "--sway-delay": -((index * 1.7) % 5) + "s",
  } as CSSProperties;
  const subtitle = item.kind === "animated" ? item.design.style : item.design.occasion;

  return (
    <li
      id={"hang-" + key}
      className={styles.hanging}
      style={style}
      data-kind={item.kind}
      data-chosen={chosen || undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onLive(key);
      }}
      onPointerLeave={() => onLive(null)}
    >
      <span className={styles.peg} aria-hidden />
      <article className={styles.card}>
        <Link
          href={design.guest}
          className={styles.preview}
          aria-label={`Preview ${design.title}`}
          onFocus={() => onLive(key)}
          onBlur={() => onLive(null)}
        >
          {item.kind === "animated" ? (
            <>
              <Image
                src={item.design.poster}
                alt=""
                fill
                sizes="(max-width: 40rem) 45vw, 12rem"
                className={styles.poster}
              />
              {live && (
                <video
                  className={styles.video}
                  src={item.design.video}
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-hidden
                />
              )}
            </>
          ) : (
            <CardCover design={item.design} details={item.design.sample} titleAs="span" thumbnail />
          )}
        </Link>
        <div className={styles.tag}>
          <h3>{design.title}</h3>
          <p>{subtitle}</p>
          <Link href={design.editor} className={styles.use}>
            Use this design <ArrowUpRight aria-hidden size={13} />
          </Link>
        </div>
      </article>
    </li>
  );
}

function Garland({
  items,
  perRow,
  chosen,
  live,
  onLive,
}: {
  items: Item[];
  perRow: number;
  chosen: string | null;
  live: string | null;
  onLive: (key: string | null) => void;
}) {
  const count = items.length;
  const bulbs = Array.from({ length: count * 3 - 1 }, (_, j) => (j + 1) / (count * 3));
  const lit = items.some((item) => itemKey(item) === chosen);

  return (
    <div
      className={styles.garland}
      style={{ "--count": count, "--per-row": perRow } as CSSProperties}
      data-lit={lit || undefined}
    >
      <svg className={styles.wire} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
        <path d="M0 4 Q50 56 100 4" vectorEffect="non-scaling-stroke" />
      </svg>
      {bulbs.map((t, j) => (
        <i
          key={j}
          className={styles.bulb}
          aria-hidden
          style={
            {
              left: t * 100 + "%",
              top: sag(t) + "px",
              "--twinkle": 2.4 + (j % 5) * 0.55 + "s",
              "--twinkle-delay": -((j * 0.37) % 3) + "s",
              "--chase": j * 45 + "ms",
            } as CSSProperties
          }
        />
      ))}
      <ul className={styles.row}>
        {items.map((item, index) => (
          <Hanging
            key={itemKey(item)}
            item={item}
            index={index}
            count={count}
            chosen={chosen === itemKey(item)}
            live={live === itemKey(item)}
            onLive={onLive}
          />
        ))}
      </ul>
    </div>
  );
}

/** Every invitation, hung on strings of lights like a sangeet night, grouped by setting. */
export function InvitationCollection() {
  const wall = useRef<HTMLDivElement>(null);
  const [format, setFormat] = useState<Format>("all");
  const [perRow, setPerRow] = useState(4);
  const [chosen, setChosen] = useState<string | null>(null);
  const [live, setLive] = useState<string | null>(null);
  const [motion, setMotion] = useState(true);

  useEffect(() => {
    const element = wall.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      setPerRow(Math.max(2, Math.min(6, Math.floor(width / (width < 640 ? 150 : 200)))));
    });
    observer.observe(element);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setMotion(!reduced.matches && hover.matches);
    update();
    reduced.addEventListener("change", update);
    hover.addEventListener("change", update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", update);
      hover.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!chosen) return;
    const timer = window.setTimeout(() => setChosen(null), 2600);
    return () => window.clearTimeout(timer);
  }, [chosen]);

  const shown = lanes
    .map((lane) => ({
      ...lane,
      items: lane.items.filter(({ kind }) => format === "all" || kind === format),
    }))
    .filter(({ items }) => items.length > 0);

  function surprise() {
    const pool = shown.flatMap(({ items }) => items);
    const options = pool.length > 1 ? pool.filter((item) => itemKey(item) !== chosen) : pool;
    const pick = options[Math.floor(Math.random() * options.length)];
    if (!pick) return;
    const key = itemKey(pick);
    setChosen(key);
    const element = document.getElementById("hang-" + key);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element?.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "center" });
    element?.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
  }

  return (
    <div className={styles.collection}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>The whole collection</p>
        <h1>
          Every invitation, <em>lit up.</em>
        </h1>
        <p className={styles.lede}>
          {counts.all} designs, strung up like the lights at a sangeet. Open any of them to see
          exactly what your guests will see.
        </p>
        <div className={styles.controls}>
          <div role="group" aria-label="Show" className={styles.switches}>
            {(Object.keys(formatLabels) as Format[]).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={format === value}
                onClick={() => setFormat(value)}
              >
                {formatLabels[value]} <span>{counts[value]}</span>
              </button>
            ))}
          </div>
          <button type="button" className={styles.surprise} onClick={surprise}>
            <Shuffle aria-hidden size={16} /> Surprise me
          </button>
        </div>
      </header>

      <div ref={wall} className={styles.wall}>
        {shown.map((lane) => (
          <section key={lane.id} className={styles.lane} aria-labelledby={"lane-" + lane.id}>
            <header>
              <h2 id={"lane-" + lane.id}>{lane.title}</h2>
              <p>
                {lane.note} <span>{lane.items.length}</span>
              </p>
            </header>
            {chunk(lane.items, perRow).map((items, row) => (
              <Garland
                key={row}
                items={items}
                perRow={perRow}
                chosen={chosen}
                live={motion ? live : null}
                onLive={setLive}
              />
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
