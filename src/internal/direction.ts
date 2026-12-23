/**
 * `'rtl'` when `el` is laid out right to left, for content that a portal moves to the body, out of
 * the part of the page whose direction it should keep. Undefined otherwise, so the page decides.
 */
export function rtlOf(el: Element | null | undefined): 'rtl' | undefined {
  return el && getComputedStyle(el).direction === 'rtl' ? 'rtl' : undefined;
}
