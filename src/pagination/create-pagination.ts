import { untrack } from '@brishstack/signals';
import { createControllable } from '../internal/controllable.js';

export interface PaginationOptions {
  /** How many pages. */
  count: () => number;
  page?: (() => number | undefined) | undefined;
  defaultPage?: number | undefined;
  onPageChange?: ((page: number) => void) | undefined;
  /** Pages shown each side of the current one. Default 1. */
  siblings?: number | undefined;
}

export type PaginationApi = ReturnType<typeof createPagination>;

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Which page numbers to show, with `'gap'` where some are left out. */
export function createPagination(options: PaginationOptions) {
  const count = () => Math.max(1, options.count());
  const [raw, setRaw] = createControllable({
    value: () => options.page?.(),
    defaultValue: options.defaultPage ?? 1,
    onChange: (page) => options.onPageChange?.(page),
  });
  const clamp = (page: number) => Math.min(Math.max(page, 1), count());
  const page = () => clamp(raw());
  const items = (): (number | 'gap')[] => {
    const siblings = options.siblings ?? 1;
    const total = count();
    // First, last, the current page with its neighbours, and two gaps.
    const slots = siblings * 2 + 5;
    if (total <= slots) return range(1, total);
    const current = page();
    const edge = siblings * 2 + 3;
    if (current <= siblings + 3) return [...range(1, edge), 'gap', total];
    if (current >= total - siblings - 2) return [1, 'gap', ...range(total - edge + 1, total)];
    return [1, 'gap', ...range(current - siblings, current + siblings), 'gap', total];
  };
  return {
    page,
    count,
    items,
    setPage: (next: number) => setRaw(clamp(next)),
    previous: () => setRaw(clamp(untrack(page) - 1)),
    next: () => setRaw(clamp(untrack(page) + 1)),
  };
}
