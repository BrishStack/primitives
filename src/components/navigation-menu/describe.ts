import { describe, part } from '../../internal/describe.js';
import { createNavigationMenu, type NavigationMenuApi, type NavigationMenuOptions } from './create-navigation-menu.js';

export type NavigationMenuRootOptions = Omit<NavigationMenuOptions, 'value'> & {
  /** The open panel, when you own it. `''` is none. */
  value?: string | undefined;
};
type Inside = { item: ReturnType<NavigationMenuApi['createItem']> };

/** Site navigation with panels of links. It is a list of links and disclosure buttons, not an application menu. */
export const navigationMenuParts = describe<NavigationMenuRootOptions>()({
  name: 'NavigationMenu',
  create: createNavigationMenu,
  live: ['value'],
  root: part('nav', (_: NavigationMenuApi, __: NavigationMenuRootOptions) => ({}), {
    own: ['value', 'defaultValue', 'onValueChange'],
  }),
  parts: {
    List: part('ul', () => ({})),
    Item: part(
      'li',
      (menu: NavigationMenuApi, user: { value?: string | undefined }) => ({
        provide: { ...menu, item: menu.createItem(user.value) },
      }),
      { own: ['value'] },
    ),
    /** A button that shows a panel of links. */
    Trigger: part('button', ({ item }: Inside) => ({ props: item.getTriggerProps() }), { within: 'Item' }),
    Content: part('div', ({ item }: Inside) => ({ props: item.getContentProps(), when: item.open }), {
      within: 'Item',
    }),
    Link: part(
      'a',
      (
        _: unknown,
        user: {
          /** It leads to the page that is open. */
          active?: boolean | undefined;
        },
      ) => ({
        props: {
          get 'aria-current'() {
            return user.active ? ('page' as const) : undefined;
          },
        },
      }),
      { own: ['active'], yields: ['aria-current'] },
    ),
  },
});
