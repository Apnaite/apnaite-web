import { Link } from "@/components/ui/link";
import type { ComponentProps } from "react";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** The open-door house mark. The house uses the current text colour, the door is lime. */
export function LogoMark({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg viewBox="618 221 196 192" aria-hidden className={cn("size-7", className)} {...props}>
      <path
        fill="currentColor"
        d="M622.52 404.64V304.32c0-7.6 3.04-14.44 9.12-20.52l70.68-52.44c9.12-6.08 18.24-6.08 27.36 0l70.68 52.44c6.08 6.08 9.12 12.92 9.12 20.52v100.32H773v-91.2l-57-43.32-57 43.32v91.2Z"
      />
      <path fill="var(--accent)" d="M706.88 322.56 747.92 306.6v82.08l-41.04 20.52Z" />
    </svg>
  );
}

type LogoProps = Omit<ComponentProps<typeof Link>, "href" | "children"> & {
  href?: string;
  size?: "sm" | "md" | "lg";
};

const sizes = {
  sm: { mark: "size-5", text: "text-base" },
  md: { mark: "size-7", text: "text-xl" },
  lg: { mark: "size-9", text: "text-2xl" },
};

/** Mark + wordmark, linking home. Turns light automatically inside dark areas. */
export function Logo({ href = "/", size = "md", className, ...props }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label={`${siteConfig.name} home`}
      className={cn("inline-flex items-center gap-2 text-foreground", className)}
      {...props}
    >
      <LogoMark className={sizes[size].mark} />
      <span className={cn("font-bold tracking-tight", sizes[size].text)}>{siteConfig.name}</span>
    </Link>
  );
}
