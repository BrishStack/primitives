import { onCleanup, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { createIds } from '../../internal/ids.js';
import { registerLayer } from '../../internal/layers.js';
import { whileThere } from '../../internal/while-there.js';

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
  /** Opens or closes after a moment, for the mouse; a new call replaces the last. */
  const later = (next: string | undefined, delay: number) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const opens = next !== undefined && next !== untrack(open);
      if (opens || next === undefined) setOpen(next);
      if (opens) hovered = next;
    }, delay);
  };
  /** True once, when the panel for `item` was opened by hover and not yet clicked. */
  const claim = (item: string): boolean => {
    clearTimeout(timer);
    const claimed = hovered === item;
    hovered = undefined;
    return claimed;
  };
  const leave = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') later(undefined, 300);
  };
  return {
    open,
    setOpen,
    later,
    claim,
    /** One entry with a panel: the props of its button and of the panel. `value` names it for `value` of the menu. */
    createItem(value?: string) {
      const ids = createIds('trigger', 'content');
      const item = value ?? ids.content;
      const isOpen = () => open() === item;
      let trigger: HTMLElement | undefined;
      return {
        open: isOpen,
        getTriggerProps() {
          return {
            id: ids.trigger,
            get 'aria-expanded'() {
              return isOpen() ? ('true' as const) : ('false' as const);
            },
            get 'aria-controls'() {
              return isOpen() ? ids.content : undefined;
            },
            get 'data-state'() {
              return isOpen() ? 'open' : 'closed';
            },
            ref: (el: HTMLElement | undefined) => {
              trigger = el;
            },
            onClick: () => {
              if (!claim(item)) setOpen(untrack(isOpen) ? undefined : item);
            },
            onPointerEnter: (event: PointerEvent) => {
              if (event.pointerType === 'mouse') later(item, 200);
            },
            onPointerLeave: leave,
          };
        },
        getContentProps() {
          return {
            id: ids.content,
            'aria-labelledby': ids.trigger,
            ref: whileThere((node) =>
              registerLayer({
                node: () => node,
                trigger: () => trigger,
                dismissOnFocusOutside: true,
                onEscape: (event) => {
                  event.preventDefault();
                  setOpen(undefined);
                  trigger?.focus();
                },
                onOutsidePress: () => setOpen(undefined),
              }),
            ),
            onPointerEnter: () => later(item, 0),
            onPointerLeave: leave,
          };
        },
      };
    },
  };
}
