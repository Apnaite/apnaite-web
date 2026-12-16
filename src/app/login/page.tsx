import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui";
import { signInEnabled } from "@/config/features";
import { routes } from "@/config/routes";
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
  if (!signInEnabled) redirect(routes.home);
  const { returnTo } = await searchParams;

  return (
    <main id="main" className={styles.page}>
      <div className={styles.scene} aria-hidden>
        <Image
          src="/images/auth/sangeet-evening.webp"
          alt=""
          fill
          sizes="100vw"
          fetchPriority="high"
        />
      </div>

      <header className={styles.header + " scope-inverse"}>
        <Logo className={styles.logo} size="lg" />
        <Button href={routes.home} variant="link" className={styles.homeLink}>
          <ArrowLeft aria-hidden /> Back to Apnaite
        </Button>
      </header>

      <div className={styles.shell}>
        <div className={styles.story}>
          <p className={styles.storyTitle}>
            The celebration <em>starts here.</em>
          </p>
        </div>
        <LoginForm returnTo={authReturnTo(returnTo)} />
      </div>
    </main>
  );
}
