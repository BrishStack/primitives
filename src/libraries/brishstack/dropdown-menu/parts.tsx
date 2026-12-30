import type { Renderable } from '@brishstack/js';
import { brishParts } from '../internal/brish.js';
import { type DropdownMenuRootOptions, dropdownMenuParts } from '../../../components/dropdown-menu/describe.js';

export type DropdownMenuRootProps = DropdownMenuRootOptions & { children?: Renderable };

/** A button that opens a menu of actions. */
export const DropdownMenu = brishParts(dropdownMenuParts);
