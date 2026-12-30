import { createControllable } from '../../internal/controllable.js';
import type { Direction } from '../../internal/direction.js';
import { withData } from '../../internal/with-data.js';
import { createMenu, menuButtonProps } from '../menu/create-menu.js';
import type { Placement } from '../positioning/index.js';

export interface DropdownMenuOptions {
  open?: (() => boolean | undefined) | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  placement?: (() => Placement | undefined) | undefined;
  /** The gap between the button and the menu, in px. */
  offset?: (() => number | undefined) | undefined;
  /** The direction of the menu when it has no trigger to take it from. */
  direction?: (() => Direction) | undefined;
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
    direction: options.direction,
  });
  return {
    menu,
    getTriggerProps() {
      return withData(menuButtonProps(menu), {
        get 'aria-controls'() {
          return menu.open() ? menu.ids.content : undefined;
        },
        ref: (el: HTMLElement | undefined) => menu.setTrigger(el),
        onKeyDown: (event: KeyboardEvent) => {
          if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) return;
          event.preventDefault();
          menu.setOpen(true, event.key === 'ArrowUp' ? 'last' : 'first');
        },
      });
    },
  };
}
