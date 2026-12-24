import { createControllable } from '../internal/controllable.js';
import { createMenu } from '../menu/create-menu.js';
import type { Placement } from '../positioning/index.js';

export interface DropdownMenuOptions {
  open?: (() => boolean | undefined) | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  placement?: (() => Placement | undefined) | undefined;
  offset?: (() => number | undefined) | undefined;
}

export type DropdownMenuApi = ReturnType<typeof createDropdownMenu>;

/** A menu opened by a button. */
export function createDropdownMenu(options: DropdownMenuOptions = {}) {
  const [open, setOpen] = createControllable({
    value: () => options.open?.(),
    defaultValue: options.defaultOpen ?? false,
    onChange: (next) => options.onOpenChange?.(next),
  });
  const menu = createMenu({
    open,
    onOpenChange: setOpen,
    placement: () => options.placement?.() ?? 'bottom-start',
    offset: () => options.offset?.(),
  });
  return { menu };
}
