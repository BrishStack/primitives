import {
  createContext,
  effect,
  onCleanup,
  type Renderable,
  Show,
  signal,
  splitProps,
  untrack,
  useContext,
} from '@brishstack/js';
import { Portal } from '@brishstack/web';
import { rtlOf } from '../internal/direction.js';
import { composeHandlers, mergeRefs } from '../internal/events.js';
import { createIds } from '../internal/ids.js';
import { registerLayer } from '../internal/layers.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createPresence } from '../internal/presence.js';
import { createTypeahead } from '../internal/typeahead.js';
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
  setTrigger: (el: HTMLElement) => void;
  content: () => HTMLElement | undefined;
  setContent: (el: HTMLElement | undefined) => void;
  /** The menu this one is a submenu of. */
  parent?: Menu | undefined;
  /** Closes every level, and returns focus to what opened the first. */
  closeAll: (restoreFocus?: boolean) => void;
  /** Which submenu of this one is open, by its content id. */
  openSub: () => string | undefined;
  setOpenSub: (id: string | undefined) => void;
  placement: () => Placement;
  /** A menubar's: move to the menu beside this one. */
  sibling?: ((step: 1 | -1) => void) | undefined;
}

export interface MenuOptions {
  open: () => boolean;
  onOpenChange: (open: boolean) => void;
  parent?: Menu | undefined;
  placement?: (() => Placement) | undefined;
  anchor?: (() => Element | VirtualElement | undefined) | undefined;
  sibling?: ((step: 1 | -1) => void) | undefined;
}

export const MenuContext = createContext<Menu | undefined>(undefined);
const RadioContext = createContext<{ value: () => string | undefined; select: (v: string) => void } | undefined>(
  undefined,
);

export function useMenu(): Menu {
  const menu = useContext(MenuContext);
  if (!menu) throw new Error('@brishstack/primitives: this menu part must be used inside a menu.');
  return menu;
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
    closeAll(restoreFocus = true) {
      let root: Menu = menu;
      while (root.parent) root = root.parent;
      root.setOpen(false);
      if (restoreFocus) untrack(root.trigger)?.focus();
    },
    openSub,
    setOpenSub,
    placement: () => options.placement?.() ?? (options.parent ? 'right-start' : 'bottom-start'),
    sibling: options.sibling,
  };
  return menu;
}

const itemsOf = (content: Element): HTMLElement[] =>
  [...content.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])')].filter(
    (item) => item.closest('[role="menu"]') === content,
  );

function ContentElement(props: PartProps<'div'> & { presence: ReturnType<typeof createPresence> }): Renderable {
  const menu = useMenu();
  const [own, rest] = splitProps(props, ['ref', 'presence', 'onKeyDown']);
  const [element, setElement] = signal<HTMLElement | undefined>(undefined);
  const typeahead = createTypeahead();
  const position = createPosition({
    anchor: menu.anchor,
    floating: element,
    open: menu.open,
    placement: menu.placement,
    dir: () => (rtlOf(menu.trigger()) ? 'rtl' : 'ltr'),
  });
  onCleanup(() => menu.setContent(undefined));

  effect(() => {
    const node = element();
    if (!node || !menu.open()) return;
    Object.assign(node.style, position.styles());
  });
  effect(() => {
    const node = element();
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
          untrack(menu.trigger)?.focus();
        },
        onOutsidePress: menu.parent ? undefined : () => menu.setOpen(false),
      }),
    );
    const items = itemsOf(node);
    const where = menu.focusOnOpen();
    if (where === 'first') (items[0] ?? node).focus({ preventScroll: true });
    else if (where === 'last') (items[items.length - 1] ?? node).focus({ preventScroll: true });
    else node.focus({ preventScroll: true });
  });

  const onKeyDown = (event: KeyboardEvent) => {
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
    if (event.key === 'ArrowDown') next = items[(at + 1) % items.length];
    else if (event.key === 'ArrowUp') next = items[at <= 0 ? items.length - 1 : at - 1];
    else if (event.key === 'Home' || event.key === 'PageUp') next = items[0];
    else if (event.key === 'End' || event.key === 'PageDown') next = items[items.length - 1];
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
      else {
        let root: Menu = menu;
        while (root.parent) root = root.parent;
        root.sibling?.(1);
      }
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
  };

  return (
    <Polymorphic
      tag="div"
      role="menu"
      dir={rtlOf(menu.trigger())}
      aria-labelledby={props['aria-label'] ? undefined : menu.trigger()?.id || undefined}
      aria-orientation="vertical"
      tabindex={-1}
      {...rest}
      id={menu.ids.content}
      data-state={menu.open() ? 'open' : 'closed'}
      data-placement={position.placement()}
      ref={mergeRefs<HTMLElement>(own.ref as never, own.presence.ref, setElement, (el) => menu.setContent(el))}
      onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, onKeyDown)}
    />
  );
}

/** The menu panel, in the page body while open. */
export function MenuContent(props: PartProps<'div'>): Renderable {
  const menu = useMenu();
  const presence = createPresence(menu.open);
  return (
    <Show when={presence.mounted()}>
      <Portal>
        <ContentElement {...props} presence={presence} />
      </Portal>
    </Show>
  );
}

type ItemProps = PartProps<'div'> & {
  disabled?: boolean | undefined;
  /** Chosen, by click or keyboard. `event.preventDefault()` keeps the menu open. */
  onSelect?: ((event: Event) => void) | undefined;
};

function BaseItem(props: ItemProps & { role: string; checked?: boolean | undefined; act?: () => void }): Renderable {
  const menu = useMenu();
  const [own, rest] = splitProps(props, [
    'disabled',
    'onSelect',
    'onClick',
    'onPointerMove',
    'onFocus',
    'checked',
    'act',
  ]);
  return (
    <Polymorphic
      tag="div"
      {...rest}
      tabindex={-1}
      aria-disabled={own.disabled ? 'true' : undefined}
      data-disabled={own.disabled ? '' : undefined}
      aria-checked={own.checked === undefined ? undefined : own.checked ? 'true' : 'false'}
      data-state={own.checked === undefined ? undefined : own.checked ? 'checked' : 'unchecked'}
      onPointerMove={composeHandlers(
        own.onPointerMove as ((event: PointerEvent) => void) | undefined,
        (event: PointerEvent) => {
          if (event.pointerType === 'mouse' && !own.disabled) (event.currentTarget as HTMLElement).focus();
        },
      )}
      // Reaching another item closes an open submenu.
      onFocus={composeHandlers(own.onFocus as ((event: Event) => void) | undefined, () => menu.setOpenSub(undefined))}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, (event: Event) => {
        if (own.disabled) return;
        own.act?.();
        own.onSelect?.(event);
        if (!event.defaultPrevented) menu.closeAll();
      })}
    />
  );
}

export function MenuItem(props: ItemProps): Renderable {
  return <BaseItem {...props} role="menuitem" />;
}

export function MenuCheckboxItem(
  props: ItemProps & { checked?: boolean | undefined; onCheckedChange?: ((checked: boolean) => void) | undefined },
): Renderable {
  const [own, rest] = splitProps(props, ['checked', 'onCheckedChange']);
  return (
    <BaseItem
      {...rest}
      role="menuitemcheckbox"
      checked={Boolean(own.checked)}
      act={() => own.onCheckedChange?.(!untrack(() => own.checked))}
    />
  );
}

export function MenuRadioGroup(props: {
  value?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  children?: Renderable;
}): Renderable {
  return (
    <RadioContext.Provider value={{ value: () => props.value, select: (v) => props.onValueChange?.(v) }}>
      <Polymorphic tag="div" role="group">
        {props.children}
      </Polymorphic>
    </RadioContext.Provider>
  );
}

export function MenuRadioItem(props: ItemProps & { value: string }): Renderable {
  const group = useContext(RadioContext);
  if (!group) throw new Error('@brishstack/primitives: a RadioItem must be used inside a menu RadioGroup.');
  const [own, rest] = splitProps(props, ['value']);
  return (
    <BaseItem
      {...rest}
      role="menuitemradio"
      checked={group.value() === own.value}
      act={() => group.select(own.value)}
    />
  );
}

export function MenuGroup(props: PartProps<'div'>): Renderable {
  return <Polymorphic tag="div" role="group" {...props} />;
}

export function MenuLabel(props: PartProps<'div'>): Renderable {
  return <Polymorphic tag="div" {...props} />;
}

export function MenuSeparator(props: PartProps<'div'>): Renderable {
  return <Polymorphic tag="div" role="separator" {...props} />;
}

export function MenuSub(props: { children?: Renderable }): Renderable {
  const parent = useMenu();
  // Which submenu is open lives in the parent, so opening one closes its siblings.
  const [id, setId] = signal<string | undefined>(undefined);
  const sub = createMenu({
    open: () => id() !== undefined && parent.openSub() === id(),
    onOpenChange: (open) => parent.setOpenSub(open ? untrack(id) : undefined),
    parent,
  });
  setId(sub.ids.content);
  return <MenuContext.Provider value={sub}>{props.children}</MenuContext.Provider>;
}

export function MenuSubTrigger(props: PartProps<'div'> & { disabled?: boolean | undefined }): Renderable {
  const sub = useMenu();
  const [own, rest] = splitProps(props, ['disabled', 'onClick', 'onPointerMove', 'ref']);
  const openNow = (focus: FocusOnOpen) => {
    if (!own.disabled) sub.setOpen(true, focus);
  };
  return (
    <Polymorphic
      tag="div"
      role="menuitem"
      {...rest}
      id={sub.ids.trigger}
      tabindex={-1}
      aria-haspopup="menu"
      aria-expanded={sub.open() ? 'true' : 'false'}
      aria-disabled={own.disabled ? 'true' : undefined}
      data-state={sub.open() ? 'open' : 'closed'}
      ref={mergeRefs<HTMLElement>(own.ref as never, sub.setTrigger)}
      onPointerMove={composeHandlers(
        own.onPointerMove as ((event: PointerEvent) => void) | undefined,
        (event: PointerEvent) => {
          if (event.pointerType !== 'mouse' || own.disabled) return;
          (event.currentTarget as HTMLElement).focus();
          if (!untrack(sub.open)) openNow('menu');
        },
      )}
      onClick={composeHandlers(own.onClick as ((event: Event) => void) | undefined, () => openNow('first'))}
    />
  );
}
