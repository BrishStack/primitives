import { describe, part } from '../../internal/describe.js';
import { formInput } from '../../internal/form.js';
import { type CheckboxApi, type CheckboxOptions, type CheckedState, createCheckbox } from './create-checkbox.js';

export type CheckboxRootOptions = Omit<CheckboxOptions, 'checked'> & {
  /** The state, when you own it. `'indeterminate'` is neither checked nor unchecked. */
  checked?: CheckedState | undefined;
  /** Give a name to take part in a form. */
  name?: string | undefined;
  /** What a form sends when checked. Default `'on'`. */
  value?: string | undefined;
};

/** A checkbox built on a button, with a native input behind it for forms. */
export const checkboxParts = describe<CheckboxRootOptions>()({
  name: 'Checkbox',
  create: createCheckbox,
  live: ['checked'],
  root: part(
    'button',
    (checkbox: CheckboxApi, user: CheckboxRootOptions) => ({
      props: checkbox.getProps(),
      after: [
        formInput({
          get name() {
            return user.name;
          },
          get value() {
            return user.value;
          },
          get checked() {
            return checkbox.checked() === true;
          },
          get defaultChecked() {
            return user.defaultChecked === true;
          },
          onReset: () => checkbox.setChecked(user.defaultChecked ?? false),
          get required() {
            return user.required;
          },
          get disabled() {
            return user.disabled;
          },
        }),
      ],
    }),
    { own: ['checked', 'defaultChecked', 'onCheckedChange', 'disabled', 'required', 'name', 'value'] },
  ),
  parts: {
    /** Rendered only while the checkbox is checked or mixed: put the tick or the dash here. */
    Indicator: part('span', (checkbox: CheckboxApi) => ({
      props: checkbox.getIndicatorProps(),
      when: () => checkbox.checked() !== false,
    })),
  },
});
