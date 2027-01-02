import { ArrowUpRight, Menu } from "lucide-react";
import { Link } from "@/components/ui/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/brand/logo";
import { routes } from "@/config/routes";
import { mainNav } from "@/config/navigation";
import { AccountAction } from "@/features/auth/account-action";
import { cn } from "@/lib/utils";

import { Container } from "./container";
import { PhoneMenu } from "./phone-menu";

const navLinkClasses =
  "inline-flex min-h-11 items-center text-sm font-bold text-foreground/90 underline-offset-[5px] transition-colors hover:text-foreground hover:underline";

type SiteHeaderProps = {
  /**
   * solid:   dark bar, for normal pages.
   * overlay: transparent, drawn over a hero photo.
   * Both collapse to a ☰ menu on phones.
   */
  variant?: "solid" | "overlay";
  /** Main call to action on the right. None by default. */
  action?: ReactNode;
  /** Show the "Sign in" link next to the action (only when sign-in is switched on). */
  showSignIn?: boolean;
  className?: string;
};

/** Top bar for public pages: logo, main links and the main action. */
export function SiteHeader({
  variant = "solid",
  action = null,
  showSignIn = true,
  className,
}: SiteHeaderProps) {
  // Renders nothing for a visitor with no account while sign-in is switched off.
  const account = showSignIn ? (
    <AccountAction className={navLinkClasses} showDashboard={variant !== "overlay"} />
  ) : null;

  const phoneLinks = (
    <>
      {mainNav.map((link) => (
        <li key={link.href}>
          <Link
            href={
              link.href === routes.catalogue("header") ? routes.catalogue("phone_menu") : link.href
            }
            className={cn(navLinkClasses, "flex")}
          >
            {link.label}
          </Link>
        </li>
      ))}
      {account && <li className="empty:hidden">{account}</li>}
    </>
  );

  if (variant === "overlay") {
    return (
      <header
        className={cn(
          "scope-inverse relative z-10 grid min-h-16 w-full grid-cols-[1fr_auto_auto] items-center gap-1 px-3 sm:px-[18px] md:grid-cols-[1fr_auto_1fr] md:gap-6 md:px-[clamp(22px,5vw,80px)] md:py-5",
          className,
        )}
      >
        <Logo />
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-[clamp(16px,4vw,54px)]">
            {mainNav.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={navLinkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
            {account && <li className="empty:hidden">{account}</li>}
          </ul>
        </nav>
        <div className="flex items-center gap-6 justify-self-end">
          <Link
            href={routes.dashboard}
            prefetch={false}
            className={cn(navLinkClasses, "gap-1 whitespace-nowrap max-md:text-xs")}
          >
            My invitations <ArrowUpRight aria-hidden className="size-4" />
          </Link>
          {action && <span className="hidden md:inline-flex">{action}</span>}
        </div>
        <PhoneMenu
          icon={
            <svg viewBox="0 0 22 10" stroke="currentColor" strokeWidth="1.5" className="w-[22px]">
              <path d="M0 1h22M0 9h22" />
            </svg>
          }
        >
          {phoneLinks}
          {action && <li className="pt-2">{action}</li>}
        </PhoneMenu>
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
            {account}
            {action}
          </span>
        </nav>

        <PhoneMenu icon={<Menu className="size-5" />}>
          {phoneLinks}
          {action && <li className="pt-2">{action}</li>}
        </PhoneMenu>
      </Container>
    </header>
  );
}
