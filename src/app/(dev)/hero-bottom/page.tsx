import Image from "next/image";
import type { Metadata } from "next";

import styles from "./hero-bottom.module.css";

export const metadata: Metadata = {
  title: "Homepage hero · Bottom explorations",
  robots: { index: false, follow: false },
};

const iterations = [
  {
    number: "01",
    variant: "ribbon",
    title: "The celebration ribbon",
    description:
      "A quiet Mehendi → Wedding → Reception line makes the empty floor feel intentional.",
    tag: "Recommended",
  },
  {
    number: "02",
    variant: "journey",
    title: "One link, three steps",
    description:
      "A compact product story: create the invitation, collect family replies, plan each function.",
    tag: "Clear product value",
  },
  {
    number: "03",
    variant: "invitation",
    title: "A glimpse of an invite",
    description:
      "A small invitation card gives the hero a tangible product moment and points toward the gallery.",
    tag: "Most visual",
  },
] as const;

function HeroPreview({ variant }: { variant: (typeof iterations)[number]["variant"] }) {
  return (
    <div className={`${styles.stage} ${styles[variant]}`}>
      <Image
        className={styles.photo}
        src="/images/landing/gate.webp"
        alt=""
        fill
        sizes="(max-width: 760px) 90vw, 31vw"
      />
      <div className={styles.shade} />
      <div className={styles.nav}>
        <div className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            A
          </span>
          <span>Apnaite</span>
        </div>
        <span className={styles.navLinks}>
          How it works <i /> Invitations
        </span>
        <span className={styles.plan}>Plan an event</span>
      </div>
      <div className={styles.copy}>
        <p className={styles.kicker}>Invitations &amp; event planning</p>
        <h2>
          Bring everyone <em>together.</em>
        </h2>
        <p className={styles.description}>
          Design your invitation, send it to your people, and plan every function in one place.
        </p>
      </div>

      {variant === "ribbon" ? (
        <div className={styles.ribbonContent}>
          <p className={styles.bottomEyebrow}>THE WEDDING WEEKEND</p>
          <div className={styles.events}>
            <span>Mehendi</span>
            <i />
            <span>Wedding</span>
            <i />
            <span>Reception</span>
          </div>
        </div>
      ) : null}

      {variant === "journey" ? (
        <div className={styles.journeyContent}>
          <div>
            <span>01</span>
            <b>Create</b>
            <small>Your invitation</small>
          </div>
          <i aria-hidden="true">→</i>
          <div>
            <span>02</span>
            <b>Share</b>
            <small>With your family</small>
          </div>
          <i aria-hidden="true">→</i>
          <div>
            <span>03</span>
            <b>Plan</b>
            <small>Every function</small>
          </div>
        </div>
      ) : null}

      {variant === "invitation" ? (
        <div className={styles.invitationContent}>
          <span className={styles.inviteLabel}>A SAMPLE INVITATION</span>
          <p className={styles.inviteNames}>
            Ananya <i>&amp;</i> Rohan
          </p>
          <span className={styles.inviteDetails}>WEDDING WEEKEND · JAIPUR</span>
          <span className={styles.inviteRule} />
          <span className={styles.inviteLink}>
            Explore invitation styles <b aria-hidden="true">↗</b>
          </span>
        </div>
      ) : null}
    </div>
  );
}

export default function HeroBottomIterationsPage() {
  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <p className={styles.pageEyebrow}>Apnaite · Homepage explorations</p>
        <h1>A little more purpose at the bottom.</h1>
        <p>
          The gate and headline already carry the hero. These three options add just enough context
          to make the lower space feel considered, without bringing back a “scroll to open” button.
        </p>
      </header>

      <section className={styles.grid} aria-label="Three bottom-of-hero design iterations">
        {iterations.map((iteration) => (
          <article className={styles.option} key={iteration.number}>
            <HeroPreview variant={iteration.variant} />
            <div className={styles.optionInfo}>
              <div className={styles.optionHeading}>
                <span>{iteration.number}</span>
                <h2>{iteration.title}</h2>
              </div>
              <p>{iteration.description}</p>
              <span className={styles.tag}>{iteration.tag}</span>
            </div>
          </article>
        ))}
      </section>

      <p className={styles.note}>
        My read: the celebration ribbon is the calmest fit. It uses the wedding imagery already on
        screen, gives the lower edge a purpose, and leaves the invitation gallery to do the showing.
      </p>
    </main>
  );
}
