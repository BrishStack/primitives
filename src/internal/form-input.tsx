import { onMount, type Renderable } from '@brishstack/js';

export interface FormInputProps {
  name: string;
  value?: string | undefined;
  checked: boolean;
  /** What a form's reset button goes back to. */
  defaultChecked: boolean;
  /** The form was reset: put the control's state back too. */
  onReset: () => void;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Default `'checkbox'`. */
  type?: 'checkbox' | 'radio' | undefined;
}

const HIDDEN = 'position:absolute;width:1px;height:1px;margin:-1px;opacity:0;pointer-events:none;overflow:hidden;';

/**
 * The native checkbox behind a custom control, so that it takes part in forms: submitting, `required`,
 * reset and `FormData`. Hidden from sight, the tab order and assistive technology.
 */
export function FormInput(props: FormInputProps): Renderable {
  let element: HTMLInputElement | undefined;
  onMount(() => {
    const form = element?.form;
    const onReset = (event: Event) => {
      // After the form's own handlers, which may call the reset off.
      setTimeout(() => !event.defaultPrevented && props.onReset());
    };
    form?.addEventListener('reset', onReset);
    return () => form?.removeEventListener('reset', onReset);
  });
  return (
    // biome-ignore lint/a11y/noAriaHiddenOnFocusable: out of the tab order; the visible button is the control.
    <input
      ref={(el: HTMLInputElement) => {
        element = el;
      }}
      type={props.type ?? 'checkbox'}
      name={props.name}
      value={props.value ?? 'on'}
      prop:defaultChecked={props.defaultChecked}
      prop:checked={props.checked}
      required={props.required}
      disabled={props.disabled}
      aria-hidden="true"
      tabindex={-1}
      style={HIDDEN}
    />
  );
}

/** A chosen value for a form. A hidden input cannot be `required`, so a required one is only unseen. */
export function FormValue(props: {
  name: string;
  value: string;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
}): Renderable {
  return (
    // biome-ignore lint/a11y/noAriaHiddenOnFocusable: out of the tab order; the visible control is elsewhere.
    <input
      type={props.required ? 'text' : 'hidden'}
      name={props.name}
      prop:value={props.value}
      required={props.required}
      disabled={props.disabled}
      autocomplete="off"
      aria-hidden="true"
      tabindex={-1}
      style={HIDDEN}
    />
  );
}
