import { effect, onCleanup, signal, untrack } from '@brishstack/signals';
import { type Direction, portalDir, rtlOf } from '../../internal/direction.js';
import { createIds } from '../../internal/ids.js';
import { registerLayer } from '../../internal/layers.js';
import { headingFor } from '../../internal/safe-polygon.js';
import { createTypeahead } from '../../internal/typeahead.js';
import { whileThere } from '../../internal/while-there.js';
import { createPosition, type Placement, type VirtualElement } from '../positioning/index.js';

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
  setTrigger: (el: HTMLElement | undefined) => void;
  content: () => HTMLElement | undefined;
  setContent: (el: HTMLElement | undefined) => void;
  /** The menu this one is a submenu of. */
  parent?: Menu | undefined;
  /** Where focus goes when the menu closes. */
  returnTo: () => HTMLElement | undefined;
  /** The first level. */
  root: () => Menu;
  /** Closes every level, and returns focus to what opened the first. */
  closeAll: (restoreFocus?: boolean) => void;
  /** Which submenu of this one is open, by its content id. */
  openSub: () => string | undefined;
  setOpenSub: (id: string | undefined) => void;
  placement: () => Placement;
  offset: () => number | undefined;
  /** Where the mouse last was on the row that opens this submenu, until it moves away in the submenu. */
  pointer?: { x: number; y: number } | undefined;
  /** Set while the pointer may be on its way from this menu into one of its submenus. */
  grace?: { from: { x: number; y: number }; box: DOMRect; until: number } | undefined;
  /** A menubar's: move to the menu beside this one. */
  sibling?: ((step: 1 | -1) => void) | undefined;
  getContentProps: () => ReturnType<typeof contentProps>;
  /** An item, a checkbox or a radio: `checked` and `act` are for the last two. */
  getItemProps: <Role extends MenuItemRole = 'menuitem'>(
    item?: MenuItemOptions<Role>,
  ) => ReturnType<typeof itemProps<Role>>;
  /** A menu that opens from an item of this one. */
  createSub: () => Menu;
  /** For the item of the parent menu that opens this submenu. */
  getSubTriggerProps: (own?: { disabled?: boolean | undefined }) => ReturnType<typeof subTriggerProps>;
}

export type MenuItemRole = 'menuitem' | 'menuitemcheckbox' | 'menuitemradio';
export interface MenuItemOptions<Role extends MenuItemRole = MenuItemRole> {
  role?: Role | undefined;
  disabled?: boolean | undefined;
  /** Chosen, by click or keyboard. `event.preventDefault()` keeps the menu open. */
  onSelect?: ((event: Event) => void) | undefined;
  /** For a checkbox or a radio. */
  checked?: (() => boolean) | undefined;
  /** Runs before `onSelect`. */
  act?: (() => void) | undefined;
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
  /** The direction of the menu when it has no trigger to take it from. */
  direction?: (() => Direction) | undefined;
}

const itemsOf = (content: Element): HTMLElement[] =>
  [...content.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])')].filter(
    (item) => item.closest('[role="menu"]') === content,
  );

function focusIn(node: HTMLElement, where: FocusOnOpen): void {
  const item = where === 'menu' ? undefined : itemsOf(node).at(where === 'first' ? 0 : -1);
  (item ?? node).focus({ preventScroll: true });
}

/** True while the pointer moves towards the open submenu, so that what it crosses is left alone. */
function crossing(menu: Menu, event: PointerEvent): boolean {
  const { grace } = menu;
  if (grace && Date.now() < grace.until && headingFor(event, grace.from, grace.box)) return true;
  menu.grace = undefined;
  return false;
}

/** The menu panel: its place, what closes it, and its keys. */
function contentProps(menu: Menu, position: ReturnType<typeof createPosition>, dir: () => 'rtl' | undefined) {
  const typeahead = createTypeahead();
  // In a low window a submenu can come up under the mouse that opened it. A click is for the row until the mouse
  // has moved: by 10 px, since a hand that comes to rest on the row, or presses, moves it a little.
  const guard = (event: PointerEvent) => {
    const from = menu.pointer;
    // Beside its row, it came up under no mouse.
    if (!from || !(event.currentTarget as Node).contains(document.elementFromPoint(from.x, from.y))) return;
    if (event.type !== 'click') {
      if (event.pointerType !== 'mouse' || Math.hypot(event.x - from.x, event.y - from.y) > 10)
        menu.pointer = undefined;
    } else if (event.detail) {
      event.preventDefault();
      event.stopPropagation();
    }
  };
  return {
    role: 'menu' as const,
    id: menu.ids.content,
    get dir() {
      return dir();
    },
    get 'aria-labelledby'() {
      return menu.trigger()?.id || undefined;
    },
    'aria-orientation': 'vertical' as const,
    tabindex: -1,
    get 'data-state'() {
      return menu.open() ? 'open' : 'closed';
    },
    get 'data-placement'() {
      return position.placement();
    },
    ref: whileThere((el) => {
      menu.setContent(el);
      // Before what the items do with it.
      for (const type of ['pointerdown', 'pointermove', 'click'])
        el.addEventListener(type, guard as EventListener, true);
      return () => {
        menu.setContent(undefined);
        for (const type of ['pointerdown', 'pointermove', 'click'])
          el.removeEventListener(type, guard as EventListener, true);
      };
    }),
    onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const node = event.currentTarget as HTMLElement;
      // A submenu is a child in the component tree: its keys are its own.
      if ((event.target as Element).closest('[role="menu"]') !== node) return;
      const items = itemsOf(node);
      const current = event.target as HTMLElement;
      const at = items.indexOf(current);
      const rtl = getComputedStyle(node).direction === 'rtl';
      const [into, out] = rtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
      let next: HTMLElement | undefined;
      // A submenu that the mouse opened has the focus itself.
      if (menu.parent && current === node && [into, 'Enter', ' '].includes(event.key)) next = items[0];
      else if (event.key === 'ArrowDown') next = items[(at + 1) % items.length];
      else if (event.key === 'ArrowUp') next = items.at(at <= 0 ? -1 : at - 1);
      else if (event.key === 'Home' || event.key === 'PageUp') next = items[0];
      else if (event.key === 'End' || event.key === 'PageDown') next = items.at(-1);
      else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        current.click();
        return;
      } else if (event.key === 'Tab') {
        menu.closeAll();
        return;
      } else if (event.key === into) {
        event.preventDefault();
        if (current.getAttribute('aria-haspopup') === 'menu') current.click();
        else menu.root().sibling?.(1);
        return;
      } else if (event.key === out) {
        event.preventDefault();
        if (menu.parent) {
          menu.setOpen(false);
          untrack(menu.trigger)?.focus();
        } else menu.sibling?.(-1);
        return;
      } else next = typeahead(items, event.key, current);
      if (!next) return;
      event.preventDefault();
      next.focus();
    },
  };
}

function itemProps<Role extends MenuItemRole>(menu: Menu, item: MenuItemOptions<Role>) {
  const { checked } = item;
  return {
    role: item.role ?? ('menuitem' as Role),
    tabindex: -1,
    get 'aria-disabled'() {
      return item.disabled ? ('true' as const) : undefined;
    },
    get 'data-disabled'() {
      return item.disabled ? '' : undefined;
    },
    get 'aria-checked'() {
      return checked && (checked() ? ('true' as const) : ('false' as const));
    },
    get 'data-state'() {
      return checked && (checked() ? 'checked' : 'unchecked');
    },
    onPointerMove: (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || item.disabled || crossing(menu, event)) return;
      (event.currentTarget as HTMLElement).focus();
    },
    // Reaching another item closes an open submenu.
    onFocus: () => menu.setOpenSub(undefined),
    onClick: (event: Event) => {
      if (item.disabled) return;
      item.act?.();
      item.onSelect?.(event);
      if (!event.defaultPrevented) menu.closeAll();
    },
  };
}

function subTriggerProps(sub: Menu, own: { disabled?: boolean | undefined }) {
  const openNow = (focus: FocusOnOpen) => {
    if (own.disabled) return;
    // Open already, by the mouse: nothing opens, so nothing else moves the focus in.
    const content = untrack(sub.open) && untrack(sub.content);
    if (content) focusIn(content, focus);
    else sub.setOpen(true, focus);
  };
  return {
    role: 'menuitem' as const,
    id: sub.ids.trigger,
    tabindex: -1,
    'aria-haspopup': 'menu' as const,
    get 'aria-expanded'() {
      return sub.open() ? ('true' as const) : ('false' as const);
    },
    get 'aria-disabled'() {
      return own.disabled ? ('true' as const) : undefined;
    },
    get 'data-state'() {
      return sub.open() ? 'open' : 'closed';
    },
    ref: (el: HTMLElement | undefined) => sub.setTrigger(el),
    onPointerMove: (event: PointerEvent) => {
      sub.pointer = { x: event.x, y: event.y };
      if (event.pointerType !== 'mouse' || own.disabled || (sub.parent && crossing(sub.parent, event))) return;
      (event.currentTarget as HTMLElement).focus();
      if (!untrack(sub.open)) openNow('menu');
    },
    onPointerLeave: (event: PointerEvent) => {
      const content = untrack(sub.content);
      if (event.pointerType !== 'mouse' || !sub.parent || !content || !sub.pointer || !untrack(sub.open)) return;
      sub.parent.grace = {
        // `pointerleave` already reports a point outside the trigger.
        from: sub.pointer,
        box: content.getBoundingClientRect(),
        until: Date.now() + 300,
      };
    },
    onClick: () => openNow('first'),
  };
}

/** The props of a button that opens the menu. */
export function menuButtonProps(menu: Menu) {
  return {
    id: menu.ids.trigger,
    'aria-haspopup': 'menu' as const,
    get 'aria-expanded'() {
      return menu.open() ? ('true' as const) : ('false' as const);
    },
    get 'data-state'() {
      return menu.open() ? 'open' : 'closed';
    },
    onClick: () => menu.setOpen(!untrack(menu.open), 'first'),
  };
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
    root: () => options.parent?.root() ?? menu,
    closeAll(restoreFocus = true) {
      const root = menu.root();
      root.setOpen(false);
      if (restoreFocus) root.returnTo()?.focus();
    },
    openSub,
    setOpenSub,
    // A submenu opens where its key points.
    placement: () =>
      options.placement?.() ?? (options.parent ? (rtlOf(trigger()) ? 'left-start' : 'right-start') : 'bottom-start'),
    offset: () => options.offset?.(),
    sibling: options.sibling,
    getContentProps: () => contentProps(menu, position, dir),
    getItemProps: (item = {}) => itemProps(menu, item),
    createSub() {
      // Which submenu is open lives in the parent, so opening one closes its siblings.
      let id: string | undefined;
      const sub = createMenu({
        open: () => id !== undefined && openSub() === id,
        onOpenChange: (open) => menu.setOpenSub(open ? id : undefined),
        parent: menu,
        direction: options.direction,
      });
      id = sub.ids.content;
      return sub;
    },
    getSubTriggerProps: (own = {}) => subTriggerProps(menu, own),
  };
  const dir = () => portalDir(trigger(), options.direction);
  const position = createPosition({
    anchor: menu.anchor,
    floating: content,
    open: menu.open,
    placement: menu.placement,
    get offset() {
      return menu.offset();
    },
    dir: () => (dir() ? 'rtl' : 'ltr'),
  });
  effect(() => {
    const node = content();
    if (!node || !menu.open()) return;
    Object.assign(node.style, position.styles());
  });
  effect(() => {
    const node = content();
    if (!node || !menu.open()) return;
    // Only the first level takes outside presses: a submenu lets them through, so that a press on a
    // parent's item does not close everything.
    onCleanup(
      registerLayer({
        node: () => node,
        trigger: menu.trigger,
        dismissOnFocusOutside: !menu.parent,
        onEscape: (event) => {
          event.preventDefault();
          menu.setOpen(false);
          menu.returnTo()?.focus();
        },
        onOutsidePress: menu.parent ? undefined : () => menu.setOpen(false),
      }),
    );
    untrack(() => focusIn(node, menu.focusOnOpen()));
  });
  return menu;
}
