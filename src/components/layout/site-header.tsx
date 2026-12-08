import { Menu, X } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui";
import { mainNav } from "@/config/navigation";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

import { Container } from "./container";

const navLinkClasses =
  "inline-flex min-h-11 items-center text-sm font-bold text-foreground/90 underline-offset-[5px] transition-colors hover:text-foreground hover:underline";

type SiteHeaderProps = {
  /**
   * solid:   dark bar, for normal pages. Collapses to a ☰ menu on phones.
   * overlay: transparent, drawn over a hero photo. Links move to a second row on phones.
   */
  variant?: "solid" | "overlay";
  /** Main call to action on the right. Defaults to "Plan an event" → sign in. */
  action?: ReactNode;
  /** Show the "Sign in" link next to the action. */
  showSignIn?: boolean;
  className?: string;
};

const defaultAction = (
  <Button href={routes.signIn} variant="accent" shape="pill">
    Plan an event
  </Button>
);

/** Top bar for public pages: logo, main links and the main action. */
export function SiteHeader({
  variant = "solid",
  action = defaultAction,
  showSignIn = true,
  className,
}: SiteHeaderProps) {
  const signIn = showSignIn ? (
    <Link href={routes.signIn} className={navLinkClasses}>
      Sign in
    </Link>
  ) : null;

  if (variant === "overlay") {
    return (
      <header
        className={cn(
          "scope-inverse relative z-10 grid w-full grid-cols-2 items-center gap-x-3 gap-y-1 px-[18px] pt-3.5 md:grid-cols-[1fr_auto_1fr] md:gap-6 md:px-[clamp(22px,5vw,80px)] md:py-5",
          className,
        )}
      >
        <Logo />
        <nav
          aria-label="Main"
          className="col-span-2 row-start-2 justify-self-center md:col-span-1 md:row-start-auto"
        >
          <ul className="flex gap-[clamp(20px,4vw,54px)]">
            {mainNav.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={navLinkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <span className="col-start-2 row-start-1 flex items-center gap-6 justify-self-end md:col-start-3">
          {signIn}
          {action}
        </span>
      </header>
    );
  }

  return (
    <header className={cn("scope-inverse relative border-b border-border bg-inverse", className)}>
      <Container className="flex h-16 items-center justify-between gap-6">
        <Logo />

        {/* Desktop */}
        <nav aria-label="Main" className="hidden flex-1 items-center justify-end gap-8 md:flex">
          <ul className="flex items-center gap-8">
            {mainNav.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={navLinkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <span className="flex items-center gap-6 pl-10">
            {signIn}
            {action}
          </span>
        </nav>

        {/* Phone: native <details> menu, works without JavaScript */}
        <details className="group md:hidden">
          <summary
            aria-label="Menu"
            className="grid size-10 cursor-pointer list-none place-items-center rounded-md text-foreground hover:bg-inverse-hover [&::-webkit-details-marker]:hidden"
          >
            <Menu aria-hidden className="size-5 group-open:hidden" />
            <X aria-hidden className="hidden size-5 group-open:block" />
          </summary>
          <nav
            aria-label="Main"
            className="absolute inset-x-0 top-16 z-50 border-b border-border bg-inverse shadow-popover"
          >
            <Container as="ul" className="flex flex-col gap-1 py-4">
              {mainNav.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={cn(navLinkClasses, "flex")}>
                    {link.label}
                  </Link>
                </li>
              ))}
              {showSignIn ? (
                <li>
                  <Link href={routes.signIn} className={cn(navLinkClasses, "flex")}>
                    Sign in
                  </Link>
                </li>
              ) : null}
              <li className="pt-2">{action}</li>
            </Container>
          </nav>
        </details>
      </Container>
    </header>
  );
}
