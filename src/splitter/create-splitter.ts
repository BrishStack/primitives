import { untrack } from '@brishstack/signals';
import { createControllable } from '../internal/controllable.js';

export interface SplitterOptions {
  /** The first panel's share, in percent. */
  size?: (() => number | undefined) | undefined;
  defaultSize?: number | undefined;
  onSizeChange?: ((size: number) => void) | undefined;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  /** `'horizontal'` (default) puts the panels side by side. */
  orientation?: 'horizontal' | 'vertical' | undefined;
}

export type SplitterApi = ReturnType<typeof createSplitter>;

/** Two panels and a handle that shares the space between them. */
export function createSplitter(options: SplitterOptions = {}) {
  const min = () => options.min ?? 0;
  const max = () => options.max ?? 100;
  const clamp = (n: number) => Math.min(Math.max(n, min()), max());
  const [size, setRaw] = createControllable({
    value: () => options.size?.(),
    defaultValue: clamp(options.defaultSize ?? 50),
    onChange: (next) => options.onSizeChange?.(next),
  });
  const setSize = (next: number) => setRaw(clamp(next));
  let restore: number | undefined;
  return {
    size,
    min,
    max,
    setSize,
    step: (direction: 1 | -1) => setSize(untrack(size) + direction * (options.step ?? 1)),
    /** Collapses the first panel to its minimum, or puts it back. */
    toggle() {
      const current = untrack(size);
      if (current > min()) {
        restore = current;
        setSize(min());
      } else setSize(restore ?? max());
    },
    orientation: () => options.orientation ?? 'horizontal',
  };
}
