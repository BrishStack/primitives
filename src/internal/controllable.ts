import { signal, untrack } from '@brishstack/signals';

export interface ControllableOptions<T> {
  /** The value when the parent owns it. A value that is `undefined` means the component owns it. */
  value?: (() => T | undefined) | undefined;
  /** The starting value when the component owns it. */
  defaultValue: T;
  /** Called with each requested change, whoever owns the value. */
  onChange?: ((next: T) => void) | undefined;
}

/**
 * State that a parent can own (`open={open()}`) or leave to the component (`defaultOpen`).
 * When the parent owns it, `set` only reports the request through `onChange`: the value changes when
 * the parent changes it, and stays as it is if the parent refuses.
 */
export function createControllable<T>(
  options: ControllableOptions<T>,
): [get: () => T, set: (next: T | ((previous: T) => T)) => void] {
  // Boxed, so that setting the same value again still notifies after a parent has held the state.
  const [inner, setInner] = signal({ value: options.defaultValue });
  let held = false;
  const controlled = (): T | undefined => options.value?.();
  const get = (): T => {
    const value = controlled();
    const own = inner().value;
    if (value !== undefined) {
      held = true;
      return value;
    }
    // Back to `undefined` after holding a value: the parent cleared it.
    return held ? options.defaultValue : own;
  };
  const set = (next: T | ((previous: T) => T)): void => {
    const previous = untrack(get);
    const resolved = typeof next === 'function' ? (next as (previous: T) => T)(previous) : next;
    if (Object.is(resolved, previous)) return;
    if (untrack(controlled) === undefined) {
      held = false;
      setInner({ value: resolved });
    }
    options.onChange?.(resolved);
  };
  return [get, set];
}
