import type { Renderable } from '@brishstack/js';

export interface FormInputProps {
  name: string;
  value?: string | undefined;
  checked: boolean;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Default `'checkbox'`. */
  type?: 'checkbox' | 'radio' | undefined;
}

const HIDDEN = 'position:absolute;width:1px;height:1px;margin:-1px;opacity:0;pointer-events:none;overflow:hidden;';

/**
 * The native checkbox behind a custom control, so that it takes part in forms: submitting, `required`
 * and `FormData`. Hidden from sight, the tab order and assistive technology.
 */
export function FormInput(props: FormInputProps): Renderable {
  return (
    // biome-ignore lint/a11y/noAriaHiddenOnFocusable: out of the tab order; the visible button is the control.
    <input
      type={props.type ?? 'checkbox'}
      name={props.name}
      value={props.value ?? 'on'}
      prop:checked={props.checked}
      required={props.required}
      disabled={props.disabled}
      aria-hidden="true"
      tabindex={-1}
      style={HIDDEN}
    />
  );
}
