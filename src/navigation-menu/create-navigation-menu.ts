import { onCleanup, untrack } from '@brishstack/signals';
import { createControllable } from '../internal/controllable.js';

export interface NavigationMenuOptions {
  value?: (() => string | undefined) | undefined;
  defaultValue?: string | undefined;
  /** `''` when everything is closed. */
  onValueChange?: ((value: string) => void) | undefined;
}

export type NavigationMenuApi = ReturnType<typeof createNavigationMenu>;

/** Which panel of a navigation menu is open, with the delays a mouse needs. */
export function createNavigationMenu(options: NavigationMenuOptions = {}) {
  const [value, setValue] = createControllable({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? '',
    onChange: (next) => options.onValueChange?.(next),
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  let hovered: string | undefined;
  onCleanup(() => clearTimeout(timer));
  const open = () => value() || undefined;
  const setOpen = (next: string | undefined) => {
    clearTimeout(timer);
    hovered = undefined;
    setValue(next ?? '');
  };
  return {
    open,
    setOpen,
    /** Opens or closes after a moment, for the mouse; a new call replaces the last. */
    later(next: string | undefined, delay: number) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const opens = next !== undefined && next !== untrack(open);
        if (opens || next === undefined) setOpen(next);
        if (opens) hovered = next;
      }, delay);
    },
    /** True once, when the panel for `item` was opened by hover and not yet clicked. */
    claim(item: string): boolean {
      clearTimeout(timer);
      const claimed = hovered === item;
      hovered = undefined;
      return claimed;
    },
  };
}
