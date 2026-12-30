import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type PinInputRootOptions, pinInputParts } from '../../../components/pin-input/describe.js';

export type PinInputRootProps = PartProps<'div'> & PinInputRootOptions;

/** Boxes for a code, one character each, with paste and one-time-code autofill. */
export const PinInput = brishParts(pinInputParts);
