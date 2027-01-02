import Image from "next/image";
import { Link } from "@/components/ui/link";

import { routes } from "@/config/routes";

import { homeStart } from "../../content";
import type { HeroPick } from "../../home-designs";
import { ArchFrame } from "../palace/arch-frame";
import styles from "./arrival.module.css";

/** Three real invitations on the first screen, the first pick in the middle. */
export function HeroPicks({ picks }: { picks: HeroPick[] }) {
  return (
    <figure className={styles.previews}>
      <ul className={styles.picks}>
        {picks.map((pick) => (
          <li key={pick.id}>
            <Link
              href={routes.templateReel(pick.id, "home_picks")}
              prefetch={false}
              aria-label={`Preview ${pick.title} invitation`}
            >
              <ArchFrame shape="tall">
                <Image
                  src={pick.poster}
                  alt=""
                  fill
                  sizes="(min-width: 48rem) 24vw, 50vw"
                  className="object-cover"
                />
              </ArchFrame>
            </Link>
          </li>
        ))}
      </ul>
      <figcaption>
        <span className="md:hidden">{homeStart.tapPreview}</span>
        <span className="max-md:hidden">{homeStart.preview}</span>
      </figcaption>
    </figure>
  );
}
