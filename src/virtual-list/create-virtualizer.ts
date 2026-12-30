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
  const totalSize = () => start(options.count());
  const size = (index: number) => start(index + 1) - start(index);
  /** The first index to render, and the one after the last. */
  const range = (): [number, number] => {
    const overscan = options.overscan ?? 3;
    // The item that covers the top edge is the one before the first that begins below it.
    const first = Math.max(from(offset() + 1) - 1, 0);
    return [Math.max(first - overscan, 0), Math.min(from(offset() + options.height()) + overscan, options.count())];
  };
  // As text, so that a scroll within the same items changes nothing.
  const seen = memo(() => range().join(':'));
  return {
    setOffset,
    start,
    totalSize,
    size,
    range,
    /** The index of each item to render. */
    indexes(): number[] {
      const [first, last] = seen().split(':').map(Number) as [number, number];
      return Array.from({ length: last - first }, (_, i) => first + i);
    },
    /** The box that scrolls. */
    getRootProps() {
      return {
        tabindex: 0,
        get style() {
          return `height:${options.height()}px;overflow:auto;`;
        },
        onScroll: (event: Event) => setOffset((event.currentTarget as Element).scrollTop),
      };
    },
    /** The box inside it, as high as all items. Name it. */
    getListProps() {
      return {
        role: 'list' as const,
        get style() {
          return `position:relative;height:${totalSize()}px;`;
        },
      };
    },
    getItemProps(index: number) {
      return {
        role: 'listitem' as const,
        'aria-posinset': index + 1,
        get 'aria-setsize'() {
          return options.count();
        },
        get style() {
          return `position:absolute;inset-inline:0;top:${start(index)}px;height:${size(index)}px;`;
        },
      };
    },
  };
}
