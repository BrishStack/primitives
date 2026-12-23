/** Put on the element that holds a set of items, so that nested sets stay separate. */
export const COLLECTION = 'data-bs-collection';
/** Put on each item arrows move between. */
export const ITEM = 'data-bs-item';

export interface RovingOptions {
  /** The collection's element. Default: the nearest collection above the event's target. */
  container?: (() => Element | null | undefined) | undefined;
  /** Which arrows move. Default `'horizontal'`. */
  orientation?: 'horizontal' | 'vertical' | 'both' | undefined;
  /** Wrap from the last item to the first. Default: yes. */
  loop?: boolean | undefined;
}

/** The enabled items of this collection, in document order, without those of a nested one. */
export function itemsOf(container: Element): HTMLElement[] {
  // `aria-disabled` is not skipped: such an item can take focus (an accordion header that cannot close).
  return [...container.querySelectorAll<HTMLElement>(`[${ITEM}]`)].filter(
    (item) => item.closest(`[${COLLECTION}]`) === container && !(item as HTMLButtonElement).disabled,
  );
}

/**
 * Moves focus between the items of a collection for the arrow keys, Home and End. In right-to-left,
 * left and right swap. Calls `preventDefault()` only for a key it handles.
 */
export function onRovingKey(event: KeyboardEvent, options: RovingOptions = {}): HTMLElement | undefined {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return undefined;
  const target = event.target as Element;
  const container = options.container?.() ?? target.closest?.(`[${COLLECTION}]`);
  if (!container) return undefined;
  const orientation = options.orientation ?? 'horizontal';
  const rtl = getComputedStyle(container).direction === 'rtl';
  const items = itemsOf(container);
  const index = items.indexOf(target as HTMLElement);
  if (index < 0) return undefined;

  const step: Record<string, number> = {};
  if (orientation !== 'vertical') Object.assign(step, { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 });
  if (orientation !== 'horizontal') Object.assign(step, { ArrowDown: 1, ArrowUp: -1 });

  let next: number;
  if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = items.length - 1;
  else if (event.key in step) {
    next = index + step[event.key]!;
    next =
      options.loop === false ? Math.min(Math.max(next, 0), items.length - 1) : (next + items.length) % items.length;
  } else return undefined;

  event.preventDefault();
  const item = items[next]!;
  item.focus();
  return item;
}
