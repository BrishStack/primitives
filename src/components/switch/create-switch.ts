import { untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { withData } from '../../internal/with-data.js';

export interface SwitchOptions {
  checked?: (() => boolean | undefined) | undefined;
  defaultChecked?: boolean | undefined;
  onCheckedChange?: ((checked: boolean) => void) | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
}

export type SwitchApi = ReturnType<typeof createSwitch>;

/** An on/off setting that takes effect at once. */
export function createSwitch(options: SwitchOptions = {}) {
  const [checked, setChecked] = createControllable({
    value: () => options.checked?.(),
    defaultValue: options.defaultChecked ?? false,
    onChange: (value) => options.onCheckedChange?.(value),
  });
  const data = {
    get 'data-state'() {
      return checked() ? 'checked' : 'unchecked';
    },
    get 'data-disabled'() {
      return options.disabled ? '' : undefined;
    },
  };
  return {
    checked,
    setChecked: (value: boolean) => setChecked(value),
    getProps() {
      return withData(
        {
          role: 'switch' as const,
          get 'aria-checked'() {
            return checked() ? ('true' as const) : ('false' as const);
          },
          get 'aria-required'() {
            return options.required ? ('true' as const) : undefined;
          },
          get disabled() {
            return options.disabled;
          },
          onClick: () => setChecked(!untrack(checked)),
        },
        data,
      );
    },
    getThumbProps() {
      return data;
    },
  };
}
