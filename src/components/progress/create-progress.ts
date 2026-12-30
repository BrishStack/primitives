import { withData } from '../../internal/with-data.js';

export interface ProgressOptions {
  /** How far along, from 0 to `max`. `undefined` or `null` means it is not known. */
  value?: (() => number | null | undefined) | undefined;
  /** Default 100. */
  max?: number | undefined;
  /** The text read out. Default: the percentage. */
  getValueLabel?: ((value: number, max: number) => string) | undefined;
}

export type ProgressApi = ReturnType<typeof createProgress>;

/** The props of a progress bar. Name it with `aria-label` or `aria-labelledby`. */
export function createProgress(options: ProgressOptions = {}) {
  const max = () => (options.max !== undefined && options.max > 0 ? options.max : 100);
  const value = () => {
    const raw = options.value?.();
    return raw === undefined || raw === null || Number.isNaN(raw) ? undefined : Math.min(Math.max(raw, 0), max());
  };
  const state = () => {
    const v = value();
    return v === undefined ? 'indeterminate' : v === max() ? 'complete' : 'loading';
  };
  const data = {
    get 'data-state'() {
      return state();
    },
    get 'data-value'() {
      return value();
    },
    get 'data-max'() {
      return max();
    },
  };
  return {
    value,
    max,
    state,
    getRootProps() {
      return withData(
        {
          role: 'progressbar' as const,
          'aria-valuemin': 0,
          get 'aria-valuemax'() {
            return max();
          },
          get 'aria-valuenow'() {
            return value();
          },
          get 'aria-valuetext'() {
            const v = value();
            if (v === undefined) return undefined;
            return options.getValueLabel?.(v, max()) ?? `${Math.round((v / max()) * 100)}%`;
          },
        },
        data,
      );
    },
    getIndicatorProps() {
      return data;
    },
  };
}
