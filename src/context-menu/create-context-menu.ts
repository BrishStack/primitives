import { signal } from '@brishstack/js';
import { createControllable } from '../internal/controllable.js';
import { createMenu } from '../menu/create-menu.js';
import type { VirtualElement } from '../positioning/index.js';

export interface ContextMenuOptions {
  open?: (() => boolean | undefined) | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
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
  const menu = createMenu({ open, onOpenChange: setOpen, anchor: point, placement: () => 'bottom-start' });
  return {
    menu,
    /** Opens at a point of the viewport, moving the menu there if it is already open. */
    openAt(x: number, y: number) {
      setPoint(() => ({ getBoundingClientRect: () => ({ x, y, width: 0, height: 0 }) }));
      // Closed first, so that a second right-click moves the menu and takes focus again.
      menu.setOpen(false);
      menu.setOpen(true, 'first');
    },
  };
}
