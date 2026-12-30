import { effect, signal, untrack } from '@brishstack/signals';
import { createControllable } from '../internal/controllable.js';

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
  return {
    value,
    type,
    slot: (index: number) => slots()[index] ?? '',
    /** Writes the allowed characters of `text` from `index` on, and returns how many. */
    write(index: number, text: string): number {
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
    },
    clear(index: number) {
      const next = [...untrack(slots)];
      next[index] = '';
      apply(next);
    },
  };
}
