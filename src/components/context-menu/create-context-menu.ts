import { onCleanup, signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import type { Direction } from '../../internal/direction.js';
import { createMenu } from '../menu/create-menu.js';
import type { VirtualElement } from '../positioning/index.js';

export interface ContextMenuOptions {
  open?: (() => boolean | undefined) | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** The direction of the menu when it has no trigger to take it from. */
  direction?: (() => Direction) | undefined;
}

export type ContextMenuApi = ReturnType<typeof createContextMenu>;

/** A menu opened at a point. */
export function createContextMenu(options: ContextMenuOptions = {}) {
  const [open, setOpen] = createControllable({
    value: () => options.open?.(),
    defaultValue: false,
    onChange: (next) => options.onOpenChange?.(next),
  });
  const [point, setPoint] = signal<VirtualElement | undefined>(undefined);
  let before: HTMLElement | undefined;
  const menu = createMenu({
    open,
    onOpenChange: setOpen,
    anchor: point,
    placement: () => 'bottom-start',
    direction: options.direction,
    returnFocus: () => (before?.isConnected ? before : undefined),
  });
  /** Opens at a point of the viewport, moving the menu there if it is already open. */
  const openAt = (x: number, y: number) => {
    const active = document.activeElement as HTMLElement | null;
    // A second right-click on an open menu keeps the first answer.
    if (active && active !== document.body && !untrack(menu.content)?.contains(active)) before = active;
    setPoint(() => ({ getBoundingClientRect: () => ({ x, y, width: 0, height: 0 }) }));
    // Closed first, so that a second right-click moves the menu and takes focus again.
    menu.setOpen(false);
    menu.setOpen(true, 'first');
  };
  // iOS sends no `contextmenu` for a long touch, so it is timed here.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cancel = () => clearTimeout(timer);
  onCleanup(cancel);
  return {
    menu,
    openAt,
    /** The area that has the menu. */
    getTriggerProps() {
      let from = { x: 0, y: 0 };
      return {
        get 'data-state'() {
          return menu.open() ? 'open' : 'closed';
        },
        ref: (el: HTMLElement | undefined) => menu.setTrigger(el),
        onPointerDown: (event: PointerEvent) => {
          cancel();
          if (event.pointerType === 'mouse') return;
          from = { x: event.clientX, y: event.clientY };
          timer = setTimeout(() => openAt(from.x, from.y), 700);
        },
        // A finger that moves is scrolling or dragging.
        onPointerMove: (event: PointerEvent) => {
          if (Math.hypot(event.clientX - from.x, event.clientY - from.y) > 10) cancel();
        },
        onPointerUp: cancel,
        onPointerCancel: cancel,
        onContextMenu: (event: MouseEvent) => {
          event.preventDefault();
          cancel();
          openAt(event.clientX, event.clientY);
        },
      };
    },
  };
}
