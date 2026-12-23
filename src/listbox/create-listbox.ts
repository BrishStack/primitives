import { signal, untrack } from '@brishstack/js';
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
  const [registered, setRegistered] = signal<string[]>([]);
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
    tabStop: (value: string) =>
      (focused() ?? registered().find((v) => values().includes(v)) ?? registered()[0]) === value,
    setFocused,
    register(value: string) {
      setRegistered((all) => [...all, value]);
      return () => setRegistered((all) => all.filter((v) => v !== value));
    },
  };
}
