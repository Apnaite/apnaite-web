import Image from "next/image";
import { Link } from "@/components/ui/link";

import { routes } from "@/config/routes";

import type { PhonePick } from "../../phone-designs";
import { ArchFrame } from "../palace/arch-frame";
import styles from "./arrival.module.css";

/** Phones: three real invitations on the first screen, the first pick in the middle. */
export function PhonePicks({ picks }: { picks: PhonePick[] }) {
  return (
    <ul className={styles.picks}>
      {picks.map((pick) => (
        <li key={pick.id}>
          <Link
            href={routes.templateReel(pick.id, "home_picks")}
            prefetch={false}
            aria-label={`Open ${pick.title} invitation`}
          >
            <ArchFrame shape="tall">
              <Image src={pick.poster} alt="" fill sizes="50vw" className="object-cover" />
            </ArchFrame>
          </Link>
        </li>
      ))}
    </ul>
  );
}
