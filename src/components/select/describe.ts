import { describe, part } from '../../internal/describe.js';
import { formValue } from '../../internal/form.js';
import { createSelect, type SelectApi, type SelectItemOptions, type SelectOptions } from './create-select.js';

export type SelectRootOptions = {
  value?: string | undefined;
  open?: boolean | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  name?: string | undefined;
} & Omit<SelectOptions, 'value' | 'open' | 'disabled' | 'required' | 'direction'>;

export const selectParts = describe<SelectRootOptions>()({
  name: 'Select',
  create: createSelect,
  live: ['value', 'open', 'disabled', 'required'],
  root: part('', (select: SelectApi, user: SelectRootOptions) => ({
    after: [
      formValue({
        get name() {
          return user.name;
        },
        get value() {
          return select.value() ?? '';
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
    Trigger: part('button', (select: SelectApi) => ({ props: select.getTriggerProps() }), { yields: ['id'] }),
    /** The chosen option's text, or `placeholder`. */
    Value: part(
      'span',
      (select: SelectApi, user: { placeholder?: string | undefined }) => ({
        inside: [() => select.label() ?? user.placeholder],
      }),
      { own: ['placeholder'] },
    ),
    /**
     * The list, in the page body. It stays in the page while closed, `hidden`, so that the trigger can
     * show the chosen option's text; style the open state with `data-state`.
     */
    Content: part('div', (select: SelectApi) => ({ props: select.getContentProps() }), {
      portal: true,
      yields: ['role', 'dir', 'aria-labelledby'],
    }),
    Item: part('div', (select: SelectApi, user: SelectItemOptions) => ({ props: select.getItemProps(user) }), {
      own: ['value', 'disabled'],
      yields: ['role'],
    }),
  },
});
