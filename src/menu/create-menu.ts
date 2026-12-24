import { signal, untrack } from '@brishstack/js';
import { createIds } from '../internal/ids.js';
import type { Placement, VirtualElement } from '../positioning/index.js';

/** Where focus goes when a menu opens: its first item, its last, or the menu itself. */
export type FocusOnOpen = 'first' | 'last' | 'menu';

export interface Menu {
  ids: Record<'trigger' | 'content', string>;
  open: () => boolean;
  setOpen: (open: boolean, focus?: FocusOnOpen) => void;
  focusOnOpen: () => FocusOnOpen;
  /** What the menu is placed against. */
  anchor: () => Element | VirtualElement | undefined;
  trigger: () => HTMLElement | undefined;
  setTrigger: (el: HTMLElement) => void;
  content: () => HTMLElement | undefined;
  setContent: (el: HTMLElement | undefined) => void;
  /** The menu this one is a submenu of. */
  parent?: Menu | undefined;
  /** Where focus goes when the menu closes. */
  returnTo: () => HTMLElement | undefined;
  /** Closes every level, and returns focus to what opened the first. */
  closeAll: (restoreFocus?: boolean) => void;
  /** Which submenu of this one is open, by its content id. */
  openSub: () => string | undefined;
  setOpenSub: (id: string | undefined) => void;
  placement: () => Placement;
  offset: () => number | undefined;
  /** A menubar's: move to the menu beside this one. */
  sibling?: ((step: 1 | -1) => void) | undefined;
}

export interface MenuOptions {
  open: () => boolean;
  onOpenChange: (open: boolean) => void;
  parent?: Menu | undefined;
  placement?: (() => Placement) | undefined;
  offset?: (() => number | undefined) | undefined;
  anchor?: (() => Element | VirtualElement | undefined) | undefined;
  sibling?: ((step: 1 | -1) => void) | undefined;
  /** Where focus goes on closing, when the trigger is not it. */
  returnFocus?: (() => HTMLElement | undefined) | undefined;
}

export function createMenu(options: MenuOptions): Menu {
  const ids = createIds('trigger', 'content');
  const [trigger, setTrigger] = signal<HTMLElement | undefined>(undefined);
  const [content, setContent] = signal<HTMLElement | undefined>(undefined);
  const [openSub, setOpenSub] = signal<string | undefined>(undefined);
  let focusOnOpen: FocusOnOpen = 'first';
  const menu: Menu = {
    ids,
    open: options.open,
    setOpen(open, focus) {
      if (focus) focusOnOpen = focus;
      if (!open) setOpenSub(undefined);
      options.onOpenChange(open);
    },
    focusOnOpen: () => focusOnOpen,
    anchor: () => options.anchor?.() ?? trigger(),
    trigger,
    setTrigger,
    content,
    setContent,
    parent: options.parent,
    returnTo: () => options.returnFocus?.() ?? untrack(trigger),
    closeAll(restoreFocus = true) {
      let root: Menu = menu;
      while (root.parent) root = root.parent;
      root.setOpen(false);
      if (restoreFocus) root.returnTo()?.focus();
    },
    openSub,
    setOpenSub,
    placement: () => options.placement?.() ?? (options.parent ? 'right-start' : 'bottom-start'),
    offset: () => options.offset?.(),
    sibling: options.sibling,
  };
  return menu;
}
