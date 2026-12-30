import { describe, part } from '../../internal/describe.js';
import { menuParts } from '../menu/describe.js';
import type { Placement } from '../positioning/index.js';
import { createDropdownMenu, type DropdownMenuApi } from './create-dropdown-menu.js';

export interface DropdownMenuRootOptions {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  placement?: Placement | undefined;
  /** The gap between the button and the menu, in px. */
  offset?: number | undefined;
}

/** A button that opens a menu of actions. */
export const dropdownMenuParts = describe<DropdownMenuRootOptions>()({
  name: 'DropdownMenu',
  family: 'Menu',
  create: createDropdownMenu,
  live: ['open', 'placement', 'offset'],
  parts: {
    Trigger: part('button', (dropdown: DropdownMenuApi) => ({ props: dropdown.getTriggerProps() }), {
      yields: ['id'],
    }),
    ...menuParts,
  },
});
