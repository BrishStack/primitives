import { describe, part } from '../../internal/describe.js';
import { createField, type FieldApi, type FieldControlOptions } from './create-field.js';

export interface FieldRootOptions {
  /** The value failed your check: the error shows and the control says so. */
  invalid?: boolean | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  /** The id of the control, when you need to know it. The label follows. */
  controlId?: string | undefined;
}

/** A labelled control with its description and error. It wires them up; it does not validate. */
export const fieldParts = describe<FieldRootOptions>()({
  name: 'Field',
  create: createField,
  live: ['invalid', 'disabled', 'required', 'controlId'],
  root: part('div', (field: FieldApi, _: FieldRootOptions) => ({ props: field.getRootProps() }), {
    own: ['invalid', 'disabled', 'required', 'controlId'],
  }),
  parts: {
    Label: part('label', (field: FieldApi) => ({ props: field.getLabelProps() })),
    /** The input, or whatever `as` names: it gets the id, description, and invalid, required and disabled states. */
    Control: part('input', (field: FieldApi, user: FieldControlOptions) => ({ props: field.getControlProps(user) })),
    Description: part('p', (field: FieldApi) => ({ props: field.getDescriptionProps() })),
    /** Shown only while the field is invalid. */
    Error: part('p', (field: FieldApi) => ({ props: field.getErrorProps(), when: field.invalid }), {
      yields: ['aria-live'],
    }),
  },
});
