import { describe, part } from '../../internal/describe.js';
import { formValue } from '../../internal/form.js';
import { type ComboboxApi, type ComboboxItemOptions, type ComboboxOptions, createCombobox } from './create-combobox.js';

export type ComboboxRootOptions = {
  value?: string | undefined;
  inputValue?: string | undefined;
  open?: boolean | undefined;
  disabled?: boolean | undefined;
  /** A form is not submitted while nothing is chosen. */
  required?: boolean | undefined;
  name?: string | undefined;
} & Omit<ComboboxOptions, 'value' | 'inputValue' | 'open' | 'disabled' | 'direction'>;

export const comboboxParts = describe<ComboboxRootOptions>()({
  name: 'Combobox',
  create: createCombobox,
  live: ['value', 'inputValue', 'open', 'disabled'],
  root: part('', (combobox: ComboboxApi, user: ComboboxRootOptions) => ({
    after: [
      formValue({
        get name() {
          return user.name;
        },
        get value() {
          return combobox.value() ?? '';
        },
        get required() {
          return user.required;
        },
        get disabled() {
          return user.disabled;
        },
      }),
    ],
  })),
  parts: {
    /** The text field. It keeps focus; the arrows move a highlight through the list. Name it. */
    Input: part('input', (combobox: ComboboxApi) => ({ props: combobox.getInputProps() })),
    /** The list, in the page body, `hidden` while closed. */
    Content: part(
      'div',
      (combobox: ComboboxApi, user: { 'aria-label'?: string | undefined }) => {
        const props = combobox.getContentProps();
        const by = Object.getOwnPropertyDescriptor(props, 'aria-labelledby')!.get!;
        // Your own name for the list wins over a link to the field's.
        Object.defineProperty(props, 'aria-labelledby', {
          get: () => (user['aria-label'] ? undefined : by()),
          enumerable: true,
        });
        return { props };
      },
      { portal: true, yields: ['role', 'aria-label', 'aria-labelledby', 'dir'] },
    ),
    Item: part('div', (combobox: ComboboxApi, user: ComboboxItemOptions) => ({ props: combobox.getItemProps(user) }), {
      own: ['value', 'textValue', 'disabled'],
      yields: ['role'],
    }),
  },
});
