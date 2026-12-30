import { createTabStop } from '../../internal/tab-stop.js';
import { signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { COLLECTION, ITEM, onRovingKey } from '../../internal/roving.js';
import { whileThere } from '../../internal/while-there.js';

export interface ToggleGroupOptions {
  /** `'single'` (default) presses at most one item; `'multiple'` any number. */
  type?: 'single' | 'multiple' | undefined;
  value?: (() => string | string[] | undefined) | undefined;
  defaultValue?: string | string[] | undefined;
  onValueChange?: ((value: never) => void) | undefined;
  disabled?: boolean | undefined;
  /** Default `'horizontal'`. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** Wrap at the ends. Default: yes. */
  loop?: boolean | undefined;
}

export type ToggleGroupApi = ReturnType<typeof createToggleGroup>;

const list = (value: string | string[] | undefined): string[] | undefined =>
  value === undefined ? undefined : Array.isArray(value) ? value : value === '' ? [] : [value];

/** A set of toggle buttons with one tab stop, moved by the arrow keys. */
export function createToggleGroup(options: ToggleGroupOptions = {}) {
  const multiple = () => options.type === 'multiple';
  const [items, setItems] = createControllable<string[]>({
    value: () => list(options.value?.()),
    defaultValue: list(options.defaultValue) ?? [],
    onChange: (next) => options.onValueChange?.((multiple() ? next : (next[0] ?? '')) as never),
  });
  const [focused, setFocused] = signal<string | undefined>(undefined);
  const tabs = createTabStop();
  // The item Tab reaches: the last focused, else the first pressed, else the first.
  const stop = () => tabs.stop(focused(), ...items());
  return {
    pressed: (value: string) => items().includes(value),
    toggle(value: string) {
      const current = untrack(items);
      if (current.includes(value)) setItems(current.filter((v) => v !== value));
      else setItems(multiple() ? [...current, value] : [value]);
    },
    register: tabs.register,
    getRootProps() {
      return {
        role: 'group' as const,
        [COLLECTION]: '',
        get 'data-orientation'() {
          return options.orientation ?? 'horizontal';
        },
      };
    },
    getItemProps(value: string, disabled?: () => boolean | undefined) {
      const off = () => disabled?.() || options.disabled;
      const toggle = () => this.toggle(value);
      return {
        [ITEM]: '',
        get 'aria-pressed'() {
          return items().includes(value) ? ('true' as const) : ('false' as const);
        },
        get 'data-state'() {
          return items().includes(value) ? 'on' : 'off';
        },
        get disabled() {
          return off();
        },
        get 'data-disabled'() {
          return off() ? '' : undefined;
        },
        get tabindex() {
          return stop() === value ? 0 : -1;
        },
        ref: whileThere((el) => tabs.register(value, () => Boolean(off()), el)),
        onClick: toggle,
        onFocus: () => setFocused(value),
        onKeyDown: (event: KeyboardEvent) => {
          onRovingKey(event, { orientation: options.orientation ?? 'horizontal', loop: options.loop });
        },
      };
    },
  };
}
