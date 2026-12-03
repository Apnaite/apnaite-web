import type { ComponentProps, ElementType } from "react";

/**
 * Props for a component that can render as a different HTML element or component.
 * <Stack as="ul"> renders a <ul> and accepts every <ul> prop.
 */
export type PolymorphicProps<E extends ElementType, Own = object> = Own & {
  as?: E;
} & Omit<ComponentProps<E>, keyof Own | "as">;
