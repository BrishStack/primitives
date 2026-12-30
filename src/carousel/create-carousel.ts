import { untrack } from '@brishstack/signals';
import { createControllable } from '../internal/controllable.js';

export interface CarouselOptions {
  index?: (() => number | undefined) | undefined;
  defaultIndex?: number | undefined;
  onIndexChange?: ((index: number) => void) | undefined;
  count: () => number;
  /** Next from the last slide goes to the first. */
  loop?: boolean | undefined;
}

export type CarouselApi = ReturnType<typeof createCarousel>;

/** Which slide of a set is current. */
export function createCarousel(options: CarouselOptions) {
  const [index, setRaw] = createControllable({
    value: () => options.index?.(),
    defaultValue: options.defaultIndex ?? 0,
    onChange: (next) => options.onIndexChange?.(next),
  });
  const setIndex = (next: number) => {
    const count = untrack(options.count);
    if (!count) return;
    setRaw(options.loop ? ((next % count) + count) % count : Math.min(Math.max(next, 0), count - 1));
  };
  return {
    index,
    setIndex,
    count: options.count,
    next: () => setIndex(untrack(index) + 1),
    previous: () => setIndex(untrack(index) - 1),
    canNext: () => (options.loop ? options.count() > 1 : index() < options.count() - 1),
    canPrevious: () => (options.loop ? options.count() > 1 : index() > 0),
  };
}
