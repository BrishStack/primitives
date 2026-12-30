import type { Renderable } from '@brishstack/js';
import { inner } from './brish.js';
import { formValue } from '../../../internal/form.js';

/** A chosen value for a form. */
export const FormValue = (props: {
  name: string;
  value: string;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
}): Renderable => inner(formValue(props));
