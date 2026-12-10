import type { Metadata } from "next";
import Image from "next/image";

import { Logo } from "@/components/brand/logo";
import { LoginForm } from "@/features/auth/login-form";
import styles from "@/features/auth/login.module.css";
import { authReturnTo } from "@/features/auth/return-to";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Apnaite host account.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ returnTo?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  const { returnTo } = await searchParams;

  return (
    <main id="main" className={styles.page}>
      <div className={styles.shell}>
        <div className={styles.brand + " scope-inverse"}>
          <Logo className={styles.logo} size="lg" />
          <figure className={styles.picture}>
            <Image
              src="/images/auth/family-dinner.webp"
              alt="A family sharing dinner in a warmly lit courtyard"
              fill
              sizes="(min-width: 74rem) 29rem, (min-width: 48rem) 41vw, 1px"
              className="object-cover"
            />
            <figcaption>A place for your people.</figcaption>
          </figure>
        </div>
        <LoginForm returnTo={authReturnTo(returnTo)} />
      </div>
    </main>
  );
}
