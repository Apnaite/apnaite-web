import { ChevronDown } from "lucide-react";
import { useId, type ComponentProps, type ReactElement, cloneElement } from "react";

import { cn } from "@/lib/utils";

/** Shared look for every text-like control (input, select, textarea). */
const controlClasses = cn(
  "w-full rounded-md border border-input/50 bg-surface px-3 text-sm text-foreground",
  "placeholder:text-muted-foreground/70",
  "transition-colors hover:border-input",
  "focus-visible:border-ring focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:opacity-60",
  "aria-invalid:border-danger aria-invalid:focus-visible:outline-danger",
);

/* ---------------------------------------------------------------- Label */

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn("text-xs font-semibold text-foreground select-none", className)}
      {...props}
    />
  );
}

/* ---------------------------------------------------------------- Input */

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlClasses, "h-10", className)} {...props} />;
}

/* ------------------------------------------------------------- Textarea */

export function Textarea({ className, rows = 4, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea rows={rows} className={cn(controlClasses, "min-h-20 py-2", className)} {...props} />
  );
}

/* --------------------------------------------------------------- Select */

/** Native select styled like the design ("Family gathering ⌄"). Pass <option>s as children. */
export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <span className="relative block">
      <select className={cn(controlClasses, "h-10 appearance-none pr-9", className)} {...props}>
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </span>
  );
}

/* ---------------------------------------------------------------- Field */

type FieldProps = {
  label: string;
  /** Grey helper text under the control: "Set exact times and locations in Functions." */
  hint?: string;
  /** Red error text. Also marks the control as invalid. */
  error?: string;
  /** Exactly one control: <Input>, <Select>, <Textarea> or <NumberStepper>. */
  children: ReactElement<{
    id?: string;
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
  }>;
  className?: string;
};

/**
 * Label + control + hint/error, with ids wired up for screen readers.
 * <Field label="City" hint="Shown on the invitation"><Input name="city" /></Field>
 */
export function Field({ label, hint, error, children, className }: FieldProps) {
  const autoId = useId();
  const id = children.props.id ?? autoId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {cloneElement(children, {
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
      })}
      {error ? (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
