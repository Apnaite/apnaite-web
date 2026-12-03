"use client";

import { Minus, Plus } from "lucide-react";
import { useState, type ComponentProps } from "react";

import { cn } from "@/lib/utils";

type NumberStepperProps = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange"> & {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
};

/**
 * − 2 + control for guest counts. Works controlled (value + onValueChange) or uncontrolled
 * (defaultValue). The inner input keeps `name`, so it submits with a normal form.
 */
export function NumberStepper({
  value,
  defaultValue = 0,
  onValueChange,
  min = 0,
  max = 99,
  step = 1,
  className,
  disabled,
  ...inputProps
}: NumberStepperProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;

  const set = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next));
    if (value === undefined) setInternal(clamped);
    onValueChange?.(clamped);
  };

  const buttonClasses =
    "grid size-9 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40 [&_svg]:size-3.5";

  return (
    <span
      className={cn(
        "inline-flex h-10 w-full items-center rounded-md border border-input/50 bg-surface",
        "focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-ring",
        disabled && "opacity-60",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Decrease"
        className={buttonClasses}
        onClick={() => set(current - step)}
        disabled={disabled || current <= min}
      >
        <Minus aria-hidden />
      </button>
      <input
        type="number"
        inputMode="numeric"
        className="w-full min-w-0 [appearance:textfield] bg-transparent text-center text-sm font-semibold tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none"
        value={current}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={(event) => {
          const parsed = Number(event.target.value);
          if (!Number.isNaN(parsed)) set(parsed);
        }}
        {...inputProps}
      />
      <button
        type="button"
        aria-label="Increase"
        className={buttonClasses}
        onClick={() => set(current + step)}
        disabled={disabled || current >= max}
      >
        <Plus aria-hidden />
      </button>
    </span>
  );
}
