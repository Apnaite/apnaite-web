import Image from "next/image";

import type { CardDesign } from "./content";
import { coverDate, type CardDetails } from "./details";
import styles from "./paper.module.css";

export function CardCover({
  design,
  details,
  titleAs: Title = "h1",
  thumbnail = false,
}: {
  design: CardDesign;
  details: Pick<CardDetails, "title" | "date">;
  titleAs?: "h1" | "p" | "span";
  thumbnail?: boolean;
}) {
  return (
    <div className={styles.sheet + " " + styles.cover} data-design={design.id}>
      <Image
        src={design.artwork}
        alt=""
        fill
        sizes={thumbnail ? "(max-width: 40rem) 72vw, 17rem" : "(max-width: 45rem) 92vw, 30rem"}
        className={styles.coverArt}
        loading={thumbnail ? "lazy" : "eager"}
      />
      <div className={styles.coverCopy}>
        <span className={styles.coverLabel}>{design.coverLabel}</span>
        <Title className={styles.coverTitle} data-long={details.title.length > 30 || undefined}>
          {details.title}
        </Title>
        <span aria-hidden className={styles.rule} />
        <time dateTime={details.date} className={styles.coverDate}>
          {coverDate(details.date)}
        </time>
      </div>
    </div>
  );
}
