import { describe, part } from '../../internal/describe.js';
import { createSplitter, type SplitterApi, type SplitterOptions } from './create-splitter.js';

export type SplitterRootOptions = Omit<SplitterOptions, 'size'> & {
  /** The first panel's share, in percent. */
  size?: number | undefined;
};

/** Resizable panels. */
export const splitterParts = describe<SplitterRootOptions>()({
  name: 'Splitter',
  create: createSplitter,
  live: ['size'],
  root: part('div', (splitter: SplitterApi, _: SplitterRootOptions) => ({ props: splitter.getRootProps() }), {
    own: ['size', 'defaultSize', 'onSizeChange', 'min', 'max', 'step', 'orientation'],
  }),
  parts: {
    /** The first panel takes its share; the second takes the rest. While one scrolls, Tab stops at it. */
    Panel: part('div', (splitter: SplitterApi) => ({ props: splitter.getPanelProps() }), {
      yields: ['tabindex', 'id'],
    }),
    /** The divider. Name it with `aria-label`. */
    Handle: part('div', (splitter: SplitterApi) => ({ props: splitter.getHandleProps() }), {
      yields: ['role', 'tabindex'],
    }),
  },
});
