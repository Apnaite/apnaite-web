import { Link } from "@/components/ui/link";

import { Logo } from "@/components/brand/logo";
import { footerNav } from "@/config/navigation";
import { cn } from "@/lib/utils";

import { Container } from "./container";

/** Dark bottom bar for public pages: logo and legal/help links. */
export function SiteFooter({
  className,
  links = footerNav,
}: {
  className?: string;
  links?: typeof footerNav;
}) {
  return (
    <footer className={cn("scope-inverse bg-inverse", className)}>
      <Container className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <Logo />
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {links.map((link, index) => (
              <li key={link.href} className="flex items-center gap-2">
                {index > 0 ? <span aria-hidden>·</span> : null}
                <Link href={link.href} className="transition-colors hover:text-foreground">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
