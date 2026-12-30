import { createTabStop } from '../internal/tab-stop.js';
import { signal, untrack } from '@brishstack/signals';
import { createControllable } from '../internal/controllable.js';

export interface ListboxOptions {
  multiple?: (() => boolean) | undefined;
  /** Always a list; a single-choice listbox holds at most one. */
  value?: (() => string[] | undefined) | undefined;
  defaultValue?: string[] | undefined;
  onValueChange?: ((values: string[]) => void) | undefined;
  disabled?: (() => boolean | undefined) | undefined;
}

export type ListboxApi = ReturnType<typeof createListbox>;

/** What is chosen in a list, and which option Tab reaches. */
export function createListbox(options: ListboxOptions = {}) {
  const [values, setValues] = createControllable<string[]>({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? [],
    onChange: (next) => options.onValueChange?.(next),
  });
  const [focused, setFocused] = signal<string | undefined>(undefined);
  const tabs = createTabStop();
  const disabled = () => Boolean(options.disabled?.());
  return {
    values,
    disabled,
    selected: (value: string) => values().includes(value),
    choose(value: string) {
      if (disabled()) return;
      const current = untrack(values);
      if (!options.multiple?.()) setValues([value]);
      else setValues(current.includes(value) ? current.filter((v) => v !== value) : [...current, value]);
    },
    tabStop: (value: string) => tabs.stop(focused(), ...values()) === value,
    setFocused,
    register: tabs.register,
  };
}
