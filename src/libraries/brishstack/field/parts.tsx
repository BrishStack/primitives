import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type FieldRootOptions, fieldParts } from '../../../components/field/describe.js';

export type FieldRootProps = PartProps<'div'> & FieldRootOptions;

/** A labelled control with its description and error. It wires them up; it does not validate. */
export const Field = brishParts(fieldParts);
