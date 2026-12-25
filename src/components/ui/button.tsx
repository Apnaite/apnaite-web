import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

import { Link } from "./link";

export const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 font-bold whitespace-nowrap",
    "transition-colors duration-150 select-none",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        /** Dark teal: main action on light pages ("Manage guests", "Send sample reply"). */
        primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
        /** Lime: main action on dark areas ("Plan an event"). */
        accent: "bg-accent text-accent-foreground hover:bg-accent-hover",
        /** White with a border: secondary action ("View invitation", "Browse invitations"). */
        outline:
          "border border-border-strong/40 bg-surface text-foreground hover:border-border-strong hover:bg-surface-subtle",
        /** No background: tertiary action ("See invitations →", "Save as a draft"). */
        ghost: "text-foreground hover:bg-primary-subtle",
        /** Text link look. */
        link: "text-foreground underline-offset-4 hover:underline",
        /** Destructive action. */
        danger: "bg-danger text-white hover:bg-danger/90",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-11 px-[1.1875rem] text-sm",
        lg: "h-[3.125rem] px-5 text-sm",
        icon: "size-10",
        "icon-sm": "size-8",
      },
      /** rounded: most buttons. pill: header and dialog buttons on the landing page. */
      shape: {
        rounded: "rounded-md",
        pill: "rounded-full",
      },
      fullWidth: { true: "w-full" },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: { variant: "primary", size: "md", shape: "rounded" },
  },
);

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

export type ButtonAsButton = ButtonVariantProps & ComponentProps<"button"> & { href?: undefined };
type ButtonAsLink = ButtonVariantProps & ComponentProps<typeof Link> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

/**
 * Button, or a link that looks like one when `href` is passed.
 * <Button>Save</Button>
 * <Button href="/events/new" variant="accent">Plan an event</Button>
 */
export function Button({ variant, size, shape, fullWidth, className, ...props }: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, shape, fullWidth }), className);

  if (props.href !== undefined) {
    return <Link className={classes} {...(props as ComponentProps<typeof Link>)} />;
  }

  const { type = "button", ...buttonProps } = props as ComponentProps<"button">;
  return <button type={type} data-press className={classes} {...buttonProps} />;
}
