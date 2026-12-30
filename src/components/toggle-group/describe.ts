import { describe, part } from '../../internal/describe.js';
import { createToggleGroup, type ToggleGroupApi, type ToggleGroupOptions } from './create-toggle-group.js';

export type ToggleGroupRootOptions = Omit<ToggleGroupOptions, 'value'> & { value?: string | string[] | undefined };

/** Related toggle buttons. Name the group with `aria-label`. */
export const toggleGroupParts = describe<ToggleGroupRootOptions>()({
  name: 'ToggleGroup',
  create: createToggleGroup,
  live: ['value'],
  root: part('div', (group: ToggleGroupApi, _: ToggleGroupRootOptions) => ({ props: group.getRootProps() }), {
    own: ['type', 'value', 'defaultValue', 'onValueChange', 'disabled', 'orientation', 'loop'],
  }),
  parts: {
    Item: part(
      'button',
      (group: ToggleGroupApi, user: { value: string; disabled?: boolean | undefined }) => ({
        props: group.getItemProps(user.value, () => user.disabled),
      }),
      { own: ['value', 'disabled'] },
    ),
  },
});
