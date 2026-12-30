import { signal } from '@brishstack/signals';
import { createIds } from '../internal/ids.js';

export interface FieldOptions {
  invalid?: (() => boolean | undefined) | undefined;
  disabled?: (() => boolean | undefined) | undefined;
  required?: (() => boolean | undefined) | undefined;
}

export type FieldApi = ReturnType<typeof createField>;

/** The ids and states that tie a control to its label, description and error. */
export function createField(options: FieldOptions = {}) {
  const ids = createIds('control', 'description', 'error');
  const [present, setPresent] = signal({ description: 0, error: 0 });
  return {
    ids,
    invalid: () => Boolean(options.invalid?.()),
    disabled: () => Boolean(options.disabled?.()),
    required: () => Boolean(options.required?.()),
    describedBy: () =>
      [present().description ? ids.description : '', present().error ? ids.error : ''].filter(Boolean).join(' ') ||
      undefined,
    /** Call while a description or error is shown; call the result when it goes. */
    register(part: 'description' | 'error') {
      setPresent((p) => ({ ...p, [part]: p[part] + 1 }));
      return () => setPresent((p) => ({ ...p, [part]: p[part] - 1 }));
    },
  };
}
