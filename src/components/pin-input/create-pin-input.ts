import { effect, signal, untrack } from '@brishstack/signals';
import { createControllable } from '../../internal/controllable.js';
import { rtlOf } from '../../internal/direction.js';

export interface PinInputOptions {
  /** How many characters. */
  length: () => number;
  value?: (() => string | undefined) | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  /** When every box is filled. */
  onComplete?: ((value: string) => void) | undefined;
  /** Default `'numeric'`. */
  type?: (() => 'numeric' | 'alphanumeric' | undefined) | undefined;
  /** Show dots. */
  mask?: boolean | undefined;
  disabled?: boolean | undefined;
}

export type PinInputApi = ReturnType<typeof createPinInput>;

/** A code of fixed length, one character in each box. */
export function createPinInput(options: PinInputOptions) {
  const [value, setValue] = createControllable({
    value: () => options.value?.(),
    defaultValue: options.defaultValue ?? '',
    onChange: (next) => {
      options.onValueChange?.(next);
      if (next.length === options.length()) options.onComplete?.(next);
    },
  });
  // One entry per box, so that clearing a middle one does not pull the rest along.
  const [slots, setSlots] = signal<string[]>(untrack(value).split(''));
  effect(() => {
    const outside = value();
    if (untrack(slots).join('') !== outside) setSlots(outside.split(''));
  });
  const type = () => options.type?.() ?? 'numeric';
  const apply = (next: string[]) => {
    setSlots(next);
    const joined = next.join('');
    setValue(joined);
    // A parent that owns the value may have refused it.
    if (untrack(value) !== joined) setSlots(untrack(value).split(''));
  };
  const slot = (index: number) => slots()[index] ?? '';
  /** Writes the allowed characters of `text` from `index` on, and returns how many. */
  const write = (index: number, text: string): number => {
    const allowed = type() === 'alphanumeric' ? /[\p{L}\p{N}]/u : /\p{Nd}/u;
    const chars = [...text].filter((c) => allowed.test(c)).slice(0, options.length() - index);
    if (chars.length === 0) return 0;
    const next = [...untrack(slots)];
    for (let i = 0; i < index; i++) next[i] ??= '';
    chars.forEach((c, i) => {
      next[index + i] = c;
    });
    apply(next);
    return chars.length;
  };
  const clear = (index: number) => {
    const next = [...untrack(slots)];
    next[index] = '';
    apply(next);
  };
  const inputs: (HTMLInputElement | undefined)[] = [];
  const focus = (index: number) => inputs[Math.min(Math.max(index, 0), untrack(options.length) - 1)]?.focus();
  const enter = (index: number, text: string) => {
    const written = untrack(() => write(index, text));
    if (written) focus(index + written);
  };
  return {
    value,
    type,
    slot,
    write,
    clear,
    /** Moves focus to a box, or to the nearest one there is. */
    focus,
    getRootProps() {
      return { role: 'group' as const };
    },
    getInputProps(index: number) {
      return {
        get type() {
          return options.mask ? 'password' : 'text';
        },
        get inputmode() {
          return type() === 'numeric' ? ('numeric' as const) : ('text' as const);
        },
        autocomplete: index === 0 ? 'one-time-code' : 'off',
        get disabled() {
          return Boolean(options.disabled);
        },
        get value() {
          return slot(index);
        },
        ref: (el: HTMLElement | undefined) => {
          inputs[index] = el as HTMLInputElement | undefined;
        },
        onFocus: (event: FocusEvent) => (event.target as HTMLInputElement).select(),
        onInput(event: Event) {
          const input = event.target as HTMLInputElement;
          const text = input.value;
          if (text === '') clear(index);
          else {
            // Typing over a filled box gives two characters: the old one and the new.
            const old = untrack(() => slot(index));
            enter(index, old && text.length === 2 ? text.replace(old, '') : text);
            // A character that is not allowed stays in the box otherwise.
            input.value = untrack(() => slot(index));
          }
        },
        onPaste(event: ClipboardEvent) {
          event.preventDefault();
          enter(0, event.clipboardData?.getData('text') ?? '');
        },
        onKeyDown(event: KeyboardEvent) {
          if (event.key === 'Backspace') {
            event.preventDefault();
            if (untrack(() => slot(index))) clear(index);
            else {
              clear(Math.max(index - 1, 0));
              focus(index - 1);
            }
          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            const back = rtlOf(event.currentTarget as Element) === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
            focus(index + (event.key === back ? -1 : 1));
          }
        },
      };
    },
  };
}
