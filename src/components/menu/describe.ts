import { part } from '../../internal/describe.js';
import type { Menu, MenuItemOptions, MenuItemRole } from './create-menu.js';

/** What the parts of a menu get. */
export interface InMenu {
  menu: Menu;
}
export interface InRadioGroup extends InMenu {
  radiogroup: MenuRadioGroupOptions;
}
export interface MenuRadioGroupOptions {
  value?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
}
export type MenuItemOwn = Pick<MenuItemOptions, 'disabled' | 'onSelect'>;

/** The menu panel, in the page body while open. */
const content = part(
  'div',
  ({ menu }: InMenu, user: { 'aria-label'?: string | undefined }) => {
    const props = menu.getContentProps();
    const by = Object.getOwnPropertyDescriptor(props, 'aria-labelledby')!.get!;
    // Your own name for it wins over a link to the trigger's.
    Object.defineProperty(props, 'aria-labelledby', {
      get: () => (user['aria-label'] ? undefined : by()),
      enumerable: true,
    });
    return { props, when: () => menu.open(), leaves: true };
  },
  { portal: true, yields: ['role', 'dir', 'aria-labelledby', 'aria-orientation', 'tabindex'] },
);

/** An item with its own options, and with what makes it a checkbox or a radio. */
const as = <Role extends MenuItemRole = 'menuitem'>(
  user: MenuItemOwn,
  more: MenuItemOptions<Role>,
): MenuItemOptions<Role> => ({
  ...more,
  get disabled() {
    return user.disabled;
  },
  onSelect: (event) => user.onSelect?.(event),
});

/** The parts that all menus share. */
export const menuParts = {
  /** The menu panel, in the page body while open. */
  Content: content,
  Item: part('div', ({ menu }: InMenu, user: MenuItemOwn) => ({ props: menu.getItemProps(as(user, {})) }), {
    own: ['disabled', 'onSelect'],
  }),
  CheckboxItem: part(
    'div',
    (
      { menu }: InMenu,
      user: MenuItemOwn & {
        checked?: boolean | undefined;
        onCheckedChange?: ((checked: boolean) => void) | undefined;
      },
    ) => ({
      props: menu.getItemProps(
        as(user, {
          role: 'menuitemcheckbox',
          checked: () => Boolean(user.checked),
          act: () => user.onCheckedChange?.(!user.checked),
        }),
      ),
    }),
    { own: ['disabled', 'onSelect', 'checked', 'onCheckedChange'] },
  ),
  RadioGroup: part(
    'div',
    ({ menu }: InMenu, user: MenuRadioGroupOptions) => ({
      props: { role: 'group' as const },
      provide: { menu, radiogroup: user } satisfies InRadioGroup,
    }),
    { own: ['value', 'onValueChange'], yields: ['role'] },
  ),
  RadioItem: part(
    'div',
    ({ menu, radiogroup }: InRadioGroup, user: MenuItemOwn & { value: string }) => ({
      props: menu.getItemProps(
        as(user, {
          role: 'menuitemradio',
          checked: () => radiogroup.value === user.value,
          act: () => radiogroup.onValueChange?.(user.value),
        }),
      ),
    }),
    { own: ['disabled', 'onSelect', 'value'], within: 'RadioGroup' },
  ),
  Group: part('div', () => ({ props: { role: 'group' as const } }), { yields: ['role'] }),
  Label: part('div', () => ({})),
  Separator: part('div', () => ({ props: { role: 'separator' as const } }), { yields: ['role'] }),
  /** A menu in a menu: its `SubTrigger` and its `SubContent`. */
  Sub: part('', ({ menu }: InMenu) => ({ provide: { menu: menu.createSub() } satisfies InMenu })),
  SubTrigger: part(
    'div',
    ({ menu }: InMenu, user: { disabled?: boolean | undefined }) => ({ props: menu.getSubTriggerProps(user) }),
    { own: ['disabled'], yields: ['id'] },
  ),
  /** The menu panel, in the page body while open. */
  SubContent: content,
};
