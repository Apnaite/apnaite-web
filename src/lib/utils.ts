import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Joins class names and resolves Tailwind conflicts (the last one wins).
 * cn("px-2 bg-primary", isActive && "bg-accent") -> "px-2 bg-accent"
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
