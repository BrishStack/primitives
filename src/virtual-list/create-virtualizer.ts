import { memo, signal } from '@brishstack/signals';

export interface VirtualizerOptions {
  count: () => number;
  /** Each item's height in pixels: one number, or one for each index. */
  itemSize: number | ((index: number) => number);
  /** The height of the box that scrolls. */
  height: () => number;
  /** Extra items kept on each side. Default 3. */
  overscan?: number | undefined;
}

export type VirtualizerApi = ReturnType<typeof createVirtualizer>;

/** Which items of a long list are in view. Sizes are given, not measured. */
export function createVirtualizer(options: VirtualizerOptions) {
  const [offset, setOffset] = signal(0);
  // Where each item begins, worked out again when the count or a size it reads changes.
  const sums = memo(() => {
    const size = options.itemSize;
    const starts = [0];
    if (typeof size === 'function') {
      for (let i = 0; i < options.count(); i++) starts.push((starts[i] as number) + size(i));
    }
    return starts;
  });
  /** How far down item `index` begins. */
  const start = (index: number): number => {
    const size = options.itemSize;
    return typeof size === 'number' ? index * size : (sums()[index] as number);
  };
  // The first index in [0, count] beginning at or after `at`.
  const from = (at: number) => {
    let low = 0;
    let high = options.count();
    while (low < high) {
      const middle = (low + high) >> 1;
      if (start(middle) < at) low = middle + 1;
      else high = middle;
    }
    return low;
  };
  return {
    setOffset,
    start,
    totalSize: () => start(options.count()),
    size: (index: number) => start(index + 1) - start(index),
    /** The first index to render, and the one after the last. */
    range(): [number, number] {
      const overscan = options.overscan ?? 3;
      // The item that covers the top edge is the one before the first that begins below it.
      const first = Math.max(from(offset() + 1) - 1, 0);
      return [Math.max(first - overscan, 0), Math.min(from(offset() + options.height()) + overscan, options.count())];
    },
  };
}
