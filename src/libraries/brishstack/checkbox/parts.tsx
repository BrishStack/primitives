import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type CheckboxRootOptions, checkboxParts } from '../../../components/checkbox/describe.js';

export type CheckboxRootProps = PartProps<'button'> & CheckboxRootOptions;

/** A checkbox built on a button, with a native input behind it for forms. */
export const Checkbox = brishParts(checkboxParts);
