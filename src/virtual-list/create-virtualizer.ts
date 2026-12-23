import { signal } from '@brishstack/js';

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
  let sums: number[] = [0];
  /** How far down item `index` begins. */
  const start = (index: number): number => {
    const size = options.itemSize;
    if (typeof size === 'number') return index * size;
    while (sums.length <= index) sums.push((sums[sums.length - 1] as number) + size(sums.length - 1));
    return sums[index] as number;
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
    /** Call when sizes change for the same indexes. */
    reset() {
      sums = [0];
    },
  };
}
