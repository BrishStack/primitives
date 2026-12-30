import { untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { withData } from '../../internal/with-data.js';

export type CheckedState = boolean | 'indeterminate';

export interface CheckboxOptions {
  /** The state when the parent owns it. `'indeterminate'` is neither checked nor unchecked. */
  checked?: (() => CheckedState | undefined) | undefined;
  defaultChecked?: CheckedState | undefined;
  onCheckedChange?: ((checked: CheckedState) => void) | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
}

export type CheckboxApi = ReturnType<typeof createCheckbox>;

/** A checkbox that can also be mixed. Clicking a mixed one checks it. */
export function createCheckbox(options: CheckboxOptions = {}) {
  const [checked, setChecked] = createControllable<CheckedState>({
    value: () => options.checked?.(),
    defaultValue: options.defaultChecked ?? false,
    onChange: (value) => options.onCheckedChange?.(value),
  });
  const state = () => (checked() === 'indeterminate' ? 'indeterminate' : checked() ? 'checked' : 'unchecked');
  const data = {
    get 'data-state'() {
      return state();
    },
    get 'data-disabled'() {
      return options.disabled ? '' : undefined;
    },
  };
  return {
    checked,
    setChecked: (value: CheckedState) => setChecked(value),
    state,
    getProps() {
      return withData(
        {
          role: 'checkbox' as const,
          get 'aria-checked'() {
            const value = checked();
            return value === 'indeterminate' ? ('mixed' as const) : value ? ('true' as const) : ('false' as const);
          },
          get 'aria-required'() {
            return options.required ? ('true' as const) : undefined;
          },
          get disabled() {
            return options.disabled;
          },
          onClick: () => setChecked(untrack(checked) !== true),
          // A checkbox is toggled with Space; Enter belongs to the form around it.
          onKeyDown: (event: KeyboardEvent) => {
            if (event.key === 'Enter') event.preventDefault();
          },
        },
        data,
      );
    },
    getIndicatorProps() {
      return data;
    },
  };
}
