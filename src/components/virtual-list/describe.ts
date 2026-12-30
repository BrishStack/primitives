import { describe, each, part } from '../../internal/describe.js';
import { withData } from '../../internal/with-data.js';
import { createVirtualizer, type VirtualizerApi, type VirtualizerOptions } from './create-virtualizer.js';

export type VirtualListOptions = Pick<VirtualizerOptions, 'itemSize' | 'overscan'> & {
  count: number;
  /** The height of the box that scrolls. */
  height: number;
  children: (index: number) => unknown;
  'aria-label'?: string | undefined;
  'aria-labelledby'?: string | undefined;
};

/** A long list that keeps only what shows in the page. Name it with `aria-label`. */
export const virtualListParts = describe<VirtualListOptions>()({
  name: 'VirtualList',
  create: createVirtualizer,
  live: ['count', 'height'],
  root: part(
    'div',
    (list: VirtualizerApi, user: VirtualListOptions) => ({
      props: list.getRootProps(),
      inside: [
        {
          tag: 'div' as const,
          props: withData(list.getListProps(), {
            get 'aria-label'() {
              return user['aria-label'];
            },
            get 'aria-labelledby'() {
              return user['aria-labelledby'];
            },
          }),
          inside: [
            each(
              list.indexes,
              (index) => ({
                tag: 'div' as const,
                props: list.getItemProps(index),
                inside: [{ content: () => user.children(index) }],
              }),
              String,
            ),
          ],
        },
      ],
    }),
    { own: ['count', 'height', 'itemSize', 'overscan', 'aria-label', 'aria-labelledby'], yields: ['tabindex'] },
  ),
  parts: {},
});
