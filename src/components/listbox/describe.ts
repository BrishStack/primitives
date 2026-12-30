import { childrenOf, describe, part } from '../../internal/describe.js';
import { formValues } from '../../internal/form.js';
import { createListbox, type ListboxApi } from './create-listbox.js';

export interface ListboxRootOptions {
  /** `'single'` (default) or `'multiple'`. */
  type?: 'single' | 'multiple' | undefined;
  value?: string | string[] | undefined;
  defaultValue?: string | string[] | undefined;
  onValueChange?: ((value: never) => void) | undefined;
  disabled?: boolean | undefined;
  name?: string | undefined;
}

const list = (value: string | string[] | undefined): string[] | undefined =>
  value === undefined ? undefined : Array.isArray(value) ? value : value === '' ? [] : [value];

/** A list to choose from, one or many. Name it with `aria-label`. */
export const listboxParts = describe<ListboxRootOptions>()({
  name: 'Listbox',
  create(user: ListboxRootOptions) {
    const multiple = () => user.type === 'multiple';
    return createListbox({
      multiple,
      value: () => list(user.value),
      defaultValue: list(user.defaultValue),
      onValueChange: (next) => user.onValueChange?.((multiple() ? next : (next[0] ?? '')) as never),
      disabled: () => user.disabled,
    });
  },
  live: [],
  root: part(
    'div',
    (listbox: ListboxApi, user: ListboxRootOptions) => ({
      props: listbox.getRootProps(),
      inside: [
        childrenOf(user),
        formValues({
          get name() {
            return user.name;
          },
          values: listbox.values,
          get disabled() {
            return user.disabled;
          },
        }),
      ],
    }),
    {
      own: ['type', 'value', 'defaultValue', 'onValueChange', 'disabled', 'name'],
      yields: ['role', 'aria-multiselectable', 'aria-disabled'],
    },
  ),
  parts: {
    Item: part(
      'div',
      (listbox: ListboxApi, user: { value: string; disabled?: boolean | undefined }) => ({
        props: listbox.getItemProps(user.value, () => user.disabled),
      }),
      { own: ['value', 'disabled'], yields: ['role'] },
    ),
  },
});
