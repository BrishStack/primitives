import { childrenOf, describe, part } from '../../internal/describe.js';
import { formValue } from '../../internal/form.js';
import { createPinInput, type PinInputApi, type PinInputOptions } from './create-pin-input.js';

export type PinInputRootOptions = Omit<PinInputOptions, 'length' | 'value' | 'type'> & {
  /** How many characters. */
  length: number;
  value?: string | undefined;
  /** Default `'numeric'`. */
  type?: 'numeric' | 'alphanumeric' | undefined;
  name?: string | undefined;
  /** With a name: the form is not sent while it is empty. */
  required?: boolean | undefined;
};

/** Boxes for a code, one character each, with paste and one-time-code autofill. */
export const pinInputParts = describe<PinInputRootOptions>()({
  name: 'PinInput',
  create: createPinInput,
  live: ['length', 'value', 'type'],
  root: part(
    'div',
    (pin: PinInputApi, user: PinInputRootOptions) => ({
      props: pin.getRootProps(),
      inside: [
        childrenOf(user),
        formValue({
          get name() {
            return user.name;
          },
          get value() {
            return pin.value();
          },
          get required() {
            return user.required;
          },
          get disabled() {
            return user.disabled;
          },
        }),
      ],
    }),
    {
      own: [
        'length',
        'value',
        'defaultValue',
        'onValueChange',
        'onComplete',
        'type',
        'mask',
        'disabled',
        'name',
        'required',
      ],
      yields: ['role'],
    },
  ),
  parts: {
    /** One box. Name each with `aria-label`. */
    Input: part('input', (pin: PinInputApi, user: { index: number }) => ({ props: pin.getInputProps(user.index) }), {
      own: ['index'],
    }),
  },
});
