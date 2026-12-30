import { describe, part } from '../../internal/describe.js';
import { formInput } from '../../internal/form.js';
import { createRadioGroup, type RadioGroupApi, type RadioGroupOptions } from './create-radio-group.js';

export type RadioGroupRootOptions = Omit<RadioGroupOptions, 'value'> & {
  value?: string | undefined;
  name?: string | undefined;
};
type Group = RadioGroupApi & { options: RadioGroupRootOptions };

/** One choice of several. Name the group with `aria-label`. */
export const radioGroupParts = describe<RadioGroupRootOptions>()({
  name: 'RadioGroup',
  create: createRadioGroup,
  live: ['value'],
  root: part(
    'div',
    (group: RadioGroupApi, user: RadioGroupRootOptions) => ({
      props: group.getRootProps(),
      provide: { ...group, options: user },
    }),
    { own: ['value', 'defaultValue', 'onValueChange', 'disabled', 'required', 'orientation', 'loop', 'name'] },
  ),
  parts: {
    Item: part(
      'button',
      (group: Group, user: { value: string; disabled?: boolean | undefined }) => {
        const props = group.getItemProps(user.value, () => Boolean(user.disabled));
        const checked = () => group.value() === user.value;
        return {
          props,
          provide: { ...group, item: checked },
          after: [
            formInput({
              type: 'radio',
              get name() {
                return group.options.name;
              },
              get value() {
                return user.value;
              },
              get checked() {
                return checked();
              },
              get defaultChecked() {
                return group.options.defaultValue === user.value;
              },
              onReset: group.reset,
              get required() {
                return group.options.required;
              },
              get disabled() {
                return props.disabled;
              },
            }),
          ],
        };
      },
      { own: ['value', 'disabled'] },
    ),
    /** Rendered only in the checked item. */
    Indicator: part(
      'span',
      ({ item }: { item: () => boolean }) => ({ props: { 'data-state': 'checked' as const }, when: item }),
      { within: 'Item', yields: ['data-state'] },
    ),
  },
});
