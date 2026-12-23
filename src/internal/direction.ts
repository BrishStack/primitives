import { createContext } from '@brishstack/js';

export type Direction = 'ltr' | 'rtl';

/** What `DirectionProvider` says, for content that has no element to copy it from. */
export const DirectionContext = createContext<(() => Direction) | undefined>(undefined);

/**
 * `'rtl'` when `el` is laid out right to left, for content that a portal moves to the body, out of
 * the part of the page whose direction it should keep. Undefined otherwise, so the page decides.
 */
export function rtlOf(el: Element | null | undefined): 'rtl' | undefined {
  return el && getComputedStyle(el).direction === 'rtl' ? 'rtl' : undefined;
}

/** For portalled content: its trigger's direction, or, with no trigger, the provider's. */
export function portalDir(
  trigger: Element | null | undefined,
  provided: (() => Direction) | undefined,
): 'rtl' | undefined {
  if (trigger) return rtlOf(trigger);
  return provided?.() === 'rtl' ? 'rtl' : undefined;
}
