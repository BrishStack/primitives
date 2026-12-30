import { signal, untrack } from '@brishstack/signals';
import { createMenu, type Menu } from '../menu/create-menu.js';

export type MenubarApi = ReturnType<typeof createMenubar>;

/** Which menu of a bar is open, and the way from one to the next. */
export function createMenubar() {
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
  return {
    open,
    focused,
    setFocused,
    values,
    move,
    register(value: string, trigger: () => HTMLElement | undefined) {
      triggers.set(value, trigger);
      setValues((all) => [...all, value]);
      return () => setValues((all) => all.filter((v) => v !== value));
    },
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
      });
      menus.set(value, menu);
      return menu;
    },
  };
}
