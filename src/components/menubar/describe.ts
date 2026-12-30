import { describe, part } from '../../internal/describe.js';
import { type InMenu, menuParts } from '../menu/describe.js';
import { createMenubar, type MenubarApi } from './create-menubar.js';

/** A row of menus, as an application's menu bar. Name `Root` with `aria-label`. */
export const menubarParts = describe<object>()({
  name: 'Menubar',
  family: 'Menu',
  create: createMenubar,
  live: [],
  root: part('div', (bar: MenubarApi) => ({ props: bar.getRootProps() }), { yields: ['role'] }),
  parts: {
    /** One menu of the bar: its `Trigger` and `Content`. `offset` is the gap between them, in px. */
    Menu: part(
      '',
      (bar: MenubarApi, user: { value: string; offset?: number | undefined }) => {
        const menu = bar.createMenu(user.value, () => user.offset);
        return { provide: { menu, bar, value: user.value } };
      },
      { own: ['value', 'offset'] },
    ),
    Trigger: part(
      'button',
      ({ menu, bar, value }: InMenu & { bar: MenubarApi; value: string }) => ({
        props: bar.getTriggerProps(value, menu),
      }),
      { within: 'Menu', yields: ['id', 'role'] },
    ),
    ...menuParts,
  },
});
