import { untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';

export interface ToggleOptions {
  /** The pressed state when the parent owns it. */
  pressed?: (() => boolean | undefined) | undefined;
  defaultPressed?: boolean | undefined;
  onPressedChange?: ((pressed: boolean) => void) | undefined;
  disabled?: boolean | undefined;
}

export type ToggleApi = ReturnType<typeof createToggle>;

/** A button that stays pressed until pressed again. */
export function createToggle(options: ToggleOptions = {}) {
  const [pressed, setPressed] = createControllable({
    value: () => options.pressed?.(),
    defaultValue: options.defaultPressed ?? false,
    onChange: (value) => options.onPressedChange?.(value),
  });
  return {
    pressed,
    setPressed: (value: boolean) => setPressed(value),
    getProps() {
      return {
        get 'aria-pressed'() {
          return pressed() ? ('true' as const) : ('false' as const);
        },
        get 'data-state'() {
          return pressed() ? 'on' : 'off';
        },
        get 'data-disabled'() {
          return options.disabled ? '' : undefined;
        },
        get disabled() {
          return options.disabled;
        },
        onClick: () => setPressed(!untrack(pressed)),
      };
    },
  };
}
