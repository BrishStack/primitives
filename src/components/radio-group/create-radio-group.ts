import { createTabStop } from '../../internal/tab-stop.js';
import { untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { COLLECTION, ITEM, onRovingKey } from '../../internal/roving.js';
import { whileThere } from '../../internal/while-there.js';
import { withData } from '../../internal/with-data.js';

export interface RadioGroupOptions {
  value?: (() => string | undefined) | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  orientation?: 'horizontal' | 'vertical' | undefined;
  loop?: boolean | undefined;
}

export type RadioGroupApi = ReturnType<typeof createRadioGroup>;

/** One choice of several. The arrows move and choose, as with native radios. */
export function createRadioGroup(options: RadioGroupOptions = {}) {
  const [value, setValue] = createControllable<string | undefined>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue,
    onChange: (next) => next !== undefined && options.onValueChange?.(next),
  });
  const tabs = createTabStop();
  const stop = () => tabs.stop(value());
  return {
    value,
    select: (next: string) => setValue(next),
    /** Back to the starting choice, as a form's reset does. */
    reset: () => setValue(options.defaultValue),
    register: tabs.register,
    getRootProps() {
      return {
        role: 'radiogroup' as const,
        [COLLECTION]: '',
        get 'aria-orientation'() {
          return options.orientation;
        },
        get 'data-orientation'() {
          return options.orientation;
        },
        get 'aria-required'() {
          return options.required ? ('true' as const) : undefined;
        },
      };
    },
    getItemProps(item: string, disabled?: () => boolean) {
      const off = () => (disabled?.() || options.disabled) ?? false;
      const data = {
        get 'data-state'() {
          return value() === item ? 'checked' : 'unchecked';
        },
        get 'data-disabled'() {
          return off() ? '' : undefined;
        },
      };
      return withData(
        {
          role: 'radio' as const,
          [ITEM]: '',
          get 'aria-checked'() {
            return value() === item ? ('true' as const) : ('false' as const);
          },
          get disabled() {
            return off();
          },
          get tabindex() {
            return stop() === item ? 0 : -1;
          },
          ref: whileThere((el) => tabs.register(item, off, el)),
          onClick: () => setValue(item),
          onKeyDown: (event: KeyboardEvent) => {
            // Enter does nothing, as in a native radio group; arrows move and choose.
            if (event.key === 'Enter') event.preventDefault();
            const next = onRovingKey(event, { orientation: 'both', loop: options.loop });
            if (next) untrack(() => next.click());
          },
        },
        data,
      );
    },
  };
}
