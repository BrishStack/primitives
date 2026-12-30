import { signal } from '@brishstack/signals';
import { createIds } from '../../internal/ids.js';
import { whileThere } from '../../internal/while-there.js';

export interface FieldOptions {
  invalid?: (() => boolean | undefined) | undefined;
  disabled?: (() => boolean | undefined) | undefined;
  required?: (() => boolean | undefined) | undefined;
  /** The id of the control, when you need to know it. Made for you otherwise. */
  controlId?: (() => string | undefined) | undefined;
}

export interface FieldControlOptions {
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  'aria-describedby'?: string | undefined;
}

export type FieldApi = ReturnType<typeof createField>;

/** The ids and states that tie a control to its label, description and error. */
export function createField(options: FieldOptions = {}) {
  const ids = createIds('control', 'description', 'error');
  const [present, setPresent] = signal({ description: 0, error: 0 });
  const invalid = () => Boolean(options.invalid?.());
  const disabled = () => Boolean(options.disabled?.());
  const required = () => Boolean(options.required?.());
  const controlId = () => options.controlId?.() ?? ids.control;
  const describedBy = () =>
    [present().description ? ids.description : '', present().error ? ids.error : ''].filter(Boolean).join(' ') ||
    undefined;
  const register = (part: 'description' | 'error') => {
    setPresent((p) => ({ ...p, [part]: p[part] + 1 }));
    return () => setPresent((p) => ({ ...p, [part]: p[part] - 1 }));
  };
  return {
    ids,
    invalid,
    disabled,
    required,
    describedBy,
    /** Call while a description or error is shown; call the result when it goes. */
    register,
    getRootProps() {
      return {
        get 'data-invalid'() {
          return invalid() ? '' : undefined;
        },
        get 'data-disabled'() {
          return disabled() ? '' : undefined;
        },
      };
    },
    getLabelProps() {
      return {
        get for() {
          return controlId();
        },
      };
    },
    /** `own` are the states and the description of the control itself, beside those of the field. */
    getControlProps(own: FieldControlOptions = {}) {
      return {
        get id() {
          return controlId();
        },
        get 'aria-describedby'() {
          return [own['aria-describedby'], describedBy()].filter(Boolean).join(' ') || undefined;
        },
        get 'aria-invalid'() {
          return invalid() ? ('true' as const) : undefined;
        },
        get required() {
          return required() || Boolean(own.required);
        },
        get disabled() {
          return disabled() || Boolean(own.disabled);
        },
      };
    },
    getDescriptionProps() {
      return { id: ids.description, ref: whileThere(() => register('description')) };
    },
    getErrorProps() {
      return { id: ids.error, 'aria-live': 'polite' as const, ref: whileThere(() => register('error')) };
    },
  };
}
