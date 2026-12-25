import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { LoginGallery } from "@/features/auth/login-gallery";
import { videoItems } from "@/features/films/previews";
import { invitationTemplates } from "@/features/invitations/gallery/content";
import { cardDesigns } from "@/features/invitations/two-page/content";
import { redirect } from "next/navigation";

import { Container } from "@/components/layout/container";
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

  const destination = authReturnTo(returnTo);
  const editor = new URL(destination, "https://apnaite.local").pathname.match(
    /^\/designs\/([^/]+)\/customize$/,
  );
  const templates = [
    ...invitationTemplates.map(({ id, title, poster }) => ({ id, title, poster })),
    ...cardDesigns.map(({ id, title, artwork }) => ({ id, title, poster: artwork })),
    ...videoItems.map(({ design: { id, title, poster } }) => ({ id, title, poster })),
  ];

  return (
    <main id="main" className={styles.page}>
      <header className="scope-inverse col-span-full border-b border-border bg-inverse">
        <Container className="flex h-16 items-center justify-between gap-3">
          <Logo />
          <Button href={routes.home} variant="link" className="min-h-11">
            <ArrowLeft aria-hidden /> Back to home
          </Button>
        </Container>
      </header>
      <LoginGallery templates={templates} editor={editor?.[1]} />
      <LoginForm returnTo={destination} />
    </main>
  );
}
