import { createTabStop } from '../../internal/tab-stop.js';
import { signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { enabledOptions } from '../../internal/options.js';
import { createTypeahead } from '../../internal/typeahead.js';
import { whileThere } from '../../internal/while-there.js';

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
  const selected = (value: string) => values().includes(value);
  const choose = (value: string) => {
    if (untrack(disabled)) return;
    const current = untrack(values);
    if (!untrack(() => options.multiple?.())) setValues([value]);
    else setValues(current.includes(value) ? current.filter((v) => v !== value) : [...current, value]);
  };
  const tabStop = (value: string) => tabs.stop(focused(), ...values()) === value;
  const typeahead = createTypeahead();
  return {
    values,
    disabled,
    selected,
    choose,
    tabStop,
    setFocused,
    register: tabs.register,
    getRootProps() {
      return {
        role: 'listbox' as const,
        get 'aria-multiselectable'() {
          return options.multiple?.() ? ('true' as const) : undefined;
        },
        get 'aria-disabled'() {
          return disabled() ? ('true' as const) : undefined;
        },
        onKeyDown(event: KeyboardEvent) {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          const items = enabledOptions(event.currentTarget as Element);
          const current = event.target as HTMLElement;
          const at = items.indexOf(current);
          let next: HTMLElement | undefined;
          if (event.key === 'ArrowDown') next = items[Math.min(at + 1, items.length - 1)];
          else if (event.key === 'ArrowUp') next = items[Math.max(at - 1, 0)];
          else if (event.key === 'Home') next = items[0];
          else if (event.key === 'End') next = items[items.length - 1];
          else if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            current.click();
            return;
          } else next = typeahead(items, event.key, current);
          if (!next) return;
          event.preventDefault();
          next.focus();
        },
      };
    },
    getItemProps(value: string, isOff?: () => boolean | undefined) {
      const off = () => Boolean(isOff?.()) || disabled();
      return {
        role: 'option' as const,
        get 'aria-selected'() {
          return selected(value) ? ('true' as const) : ('false' as const);
        },
        get 'aria-disabled'() {
          return off() ? ('true' as const) : undefined;
        },
        get 'data-state'() {
          return selected(value) ? 'checked' : 'unchecked';
        },
        get tabindex() {
          return tabStop(value) && !off() ? 0 : -1;
        },
        ref: whileThere((el) => tabs.register(value, off, el)),
        onClick: () => {
          if (!untrack(off)) choose(value);
        },
        onFocus: () => setFocused(value),
      };
    },
  };
}
