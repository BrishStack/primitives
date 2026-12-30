import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type NumberInputRootOptions, numberInputParts } from '../../../components/number-input/describe.js';

export type NumberInputRootProps = PartProps<'div'> & NumberInputRootOptions;

/** A number field with step buttons. Name `Input` and both buttons. */
export const NumberInput = brishParts(numberInputParts);
