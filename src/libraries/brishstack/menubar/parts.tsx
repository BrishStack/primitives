import { brishParts } from '../internal/brish.js';
import { menubarParts } from '../../../components/menubar/describe.js';

/** A row of menus, as an application's menu bar. Name `Root` with `aria-label`. */
export const Menubar = brishParts(menubarParts);
