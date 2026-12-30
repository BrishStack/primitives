import { each, type Node } from './describe.js';
import { whileThere } from './while-there.js';

/** `aria-hidden` and unseen, but still part of a form. */
const HIDDEN = 'position:absolute;width:1px;height:1px;margin:-1px;opacity:0;pointer-events:none;overflow:hidden;';

/**
 * A chosen value for a form, while there is a `name`. A hidden input cannot be `required`, so a required one is only
 * unseen.
 */
export const formValue = (field: {
  readonly name?: string | undefined;
  readonly value: string;
  readonly required?: boolean | undefined;
  readonly disabled?: boolean | undefined;
}): Node => ({
  tag: 'input',
  when: () => field.name !== undefined,
  props: {
    get type() {
      return field.required ? 'text' : 'hidden';
    },
    get name() {
      return field.name;
    },
    get value() {
      return field.value;
    },
    get required() {
      return field.required;
    },
    get disabled() {
      return field.disabled;
    },
    autocomplete: 'off',
    'aria-hidden': 'true',
    tabindex: -1,
    style: HIDDEN,
  },
});

/** Each of several chosen values for a form. */
export const formValues = (field: {
  readonly name?: string | undefined;
  values: () => readonly (string | number)[];
  readonly disabled?: boolean | undefined;
}) =>
  each(
    () => (field.name === undefined ? [] : field.values()),
    (value): Node => ({
      tag: 'input',
      props: {
        type: 'hidden',
        get name() {
          return field.name;
        },
        value: String(value),
        get disabled() {
          return field.disabled;
        },
      },
    }),
  );

/**
 * The native checkbox or radio behind a custom control, so that it takes part in forms: submitting, `required`, reset
 * and `FormData`. Hidden from sight, the tab order and assistive technology.
 */
export const formInput = (field: {
  readonly name?: string | undefined;
  readonly value?: string | undefined;
  readonly checked: boolean;
  /** What a form's reset button goes back to. */
  readonly defaultChecked: boolean;
  /** The form was reset: put the control's state back too. */
  onReset: () => void;
  readonly required?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  type?: 'checkbox' | 'radio' | undefined;
}): Node => ({
  tag: 'input',
  when: () => field.name !== undefined,
  props: {
    type: field.type ?? 'checkbox',
    get name() {
      return field.name;
    },
    get value() {
      return field.value ?? 'on';
    },
    get checked() {
      return field.checked;
    },
    get required() {
      return field.required;
    },
    get disabled() {
      return field.disabled;
    },
    'aria-hidden': 'true',
    tabindex: -1,
    style: HIDDEN,
    ref: whileThere((el) => {
      const input = el as HTMLInputElement;
      input.defaultChecked = field.defaultChecked;
      const { form } = input;
      const onReset = (event: Event) => {
        // After the form's own handlers, which may call the reset off.
        setTimeout(() => !event.defaultPrevented && field.onReset());
      };
      form?.addEventListener('reset', onReset);
      return () => form?.removeEventListener('reset', onReset);
    }),
  },
});
