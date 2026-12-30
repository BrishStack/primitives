import { childrenOf, describe, part } from '../../internal/describe.js';
import { formValues } from '../../internal/form.js';
import { createNumberInput, type NumberInputApi, type NumberInputOptions } from './create-number-input.js';

export type NumberInputRootOptions = Omit<NumberInputOptions, 'value'> & {
  /** The value, when you own it. `null` is empty. */
  value?: number | null | undefined;
  name?: string | undefined;
};

/** A number field with step buttons. Name `Input` and both buttons. */
export const numberInputParts = describe<NumberInputRootOptions>()({
  name: 'NumberInput',
  create: createNumberInput,
  live: ['value'],
  root: part(
    'div',
    (input: NumberInputApi, user: NumberInputRootOptions) => ({
      inside: [
        childrenOf(user),
        // The form gets the plain number, not the text in the locale's digits.
        formValues({
          get name() {
            return user.name;
          },
          values: () => [input.value() ?? ''],
          get disabled() {
            return user.disabled;
          },
        }),
      ],
    }),
    { own: ['value', 'defaultValue', 'onValueChange', 'min', 'max', 'step', 'disabled', 'locale', 'name'] },
  ),
  parts: {
    Input: part('input', (input: NumberInputApi) => ({ props: input.getInputProps() })),
    Increment: part('button', (input: NumberInputApi) => ({ props: input.getIncrementProps() })),
    Decrement: part('button', (input: NumberInputApi) => ({ props: input.getDecrementProps() })),
  },
});
