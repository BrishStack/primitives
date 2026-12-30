import { signal, untrack } from '@brishstack/signals';
import type { Direction } from '../../internal/direction.js';
import { COLLECTION, ITEM, onRovingKey } from '../../internal/roving.js';
import { whileThere } from '../../internal/while-there.js';
import { withData } from '../../internal/with-data.js';
import { createMenu, type Menu, menuButtonProps } from '../menu/create-menu.js';

export type MenubarApi = ReturnType<typeof createMenubar>;

/** Which menu of a bar is open, and the way from one to the next. */
export function createMenubar(options: { direction?: (() => Direction) | undefined } = {}) {
  const [open, setOpen] = signal<string | undefined>(undefined);
  const [focused, setFocused] = signal<string | undefined>(undefined);
  const [mounted, setValues] = signal<string[]>([]);
  const triggers = new Map<string, () => HTMLElement | undefined>();
  const menus = new Map<string, Menu>();
  /** The menus in page order, however they arrived. */
  const values = () =>
    [...mounted()].sort((a, b) => {
      const [x, y] = [triggers.get(a)?.(), triggers.get(b)?.()];
      return x && y && x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1;
    });
  /** Moves to the menu `step` places from `value`, opening it if one was open. */
  const move = (value: string, step: 1 | -1) => {
    const all = untrack(values);
    const next = all[(all.indexOf(value) + step + all.length) % all.length]!;
    if (untrack(open) !== undefined) menus.get(next)?.setOpen(true, 'first');
    else triggers.get(next)?.()?.focus();
  };
  const register = (value: string, trigger: () => HTMLElement | undefined) => {
    triggers.set(value, trigger);
    setValues((all) => [...all, value]);
    return () => setValues((all) => all.filter((v) => v !== value));
  };
  /** The one Tab reaches: the last with the focus, else the first. */
  const stop = () => {
    const last = focused();
    return last !== undefined && values().includes(last) ? last : values()[0];
  };
  return {
    open,
    focused,
    setFocused,
    values,
    move,
    register,
    /** The menu that hangs from `value`. */
    createMenu(value: string, offset?: () => number | undefined): Menu {
      const menu = createMenu({
        open: () => open() === value,
        onOpenChange: (next) => {
          if (next) setOpen(value);
          else if (untrack(open) === value) setOpen(undefined);
        },
        offset,
        sibling: (step) => move(value, step),
        direction: options.direction,
      });
      menus.set(value, menu);
      return menu;
    },
    getRootProps() {
      return { role: 'menubar' as const, [COLLECTION]: '' };
    },
    /** The button that opens `menu`, which `createMenu` made for `value`. */
    getTriggerProps(value: string, menu: Menu) {
      return withData(menuButtonProps(menu), {
        role: 'menuitem' as const,
        [ITEM]: '',
        get tabindex() {
          return stop() === value ? 0 : -1;
        },
        ref: whileThere((el) => {
          menu.setTrigger(el);
          const gone = register(value, menu.trigger);
          return () => {
            menu.setTrigger(undefined);
            gone();
          };
        }),
        onFocus: () => setFocused(value),
        // With one menu open, pointing at another opens it.
        onPointerEnter: (event: PointerEvent) => {
          const current = untrack(open);
          if (event.pointerType === 'mouse' && current !== undefined && current !== value) menu.setOpen(true, 'menu');
        },
        onKeyDown: (event: KeyboardEvent) => {
          if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
            event.preventDefault();
            menu.setOpen(true, event.key === 'ArrowUp' ? 'last' : 'first');
          } else onRovingKey(event, { orientation: 'horizontal' });
        },
      });
    },
  };
}
