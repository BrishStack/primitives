import { describe, part } from '../../internal/describe.js';
import { createProgress, type ProgressApi, type ProgressOptions } from './create-progress.js';

export type ProgressRootOptions = Omit<ProgressOptions, 'value'> & {
  /** How far along, from 0 to `max`. `undefined` or `null` means it is not known. */
  value?: number | null | undefined;
};

/** A progress bar. Give `Root` an accessible name. */
export const progressParts = describe<ProgressRootOptions>()({
  name: 'Progress',
  create: createProgress,
  live: ['value'],
  root: part('div', (progress: ProgressApi, _: ProgressRootOptions) => ({ props: progress.getRootProps() }), {
    own: ['value', 'max', 'getValueLabel'],
  }),
  parts: {
    Indicator: part('div', (progress: ProgressApi) => ({ props: progress.getIndicatorProps() })),
  },
});
