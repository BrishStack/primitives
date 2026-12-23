import { styleText } from '../internal/style.js';
import { For, memo, type Renderable, splitProps } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createVirtualizer, type VirtualizerOptions } from './create-virtualizer.js';

export type VirtualListProps = Omit<PartProps<'div'>, 'children'> &
  Pick<VirtualizerOptions, 'itemSize' | 'overscan'> & {
    count: number;
    height: number;
    children: (index: number) => Renderable;
  };

/** A long list that keeps only what shows in the page. Name it with `aria-label`. */
export function VirtualList(props: VirtualListProps): Renderable {
  const [own, rest] = splitProps(props, [
    'count',
    'height',
    'itemSize',
    'overscan',
    'children',
    'style',
    'onScroll',
    'aria-label',
    'aria-labelledby',
  ]);
  const list = createVirtualizer({
    count: () => own.count,
    height: () => own.height,
    get itemSize() {
      return own.itemSize;
    },
    get overscan() {
      return own.overscan;
    },
  });
  const range = memo(() => list.range().join(':'));
  const indexes = () => {
    const [first, last] = range().split(':').map(Number) as [number, number];
    return Array.from({ length: last - first }, (_, i) => first + i);
  };
  return (
    <Polymorphic
      tag="div"
      tabindex={0}
      {...rest}
      style={`height:${own.height}px;overflow:auto;${styleText(own.style)}`}
      onScroll={composeHandlers(own.onScroll as ((event: Event) => void) | undefined, (event: Event) =>
        list.setOffset((event.currentTarget as Element).scrollTop),
      )}
    >
      {/* biome-ignore lint/a11y/useSemanticElements: rows are positioned boxes; Safari drops list meaning from a restyled ul. */}
      <div
        role="list"
        aria-label={own['aria-label']}
        aria-labelledby={own['aria-labelledby']}
        style={`position:relative;height:${list.totalSize()}px`}
      >
        <For each={indexes()}>
          {(index) => (
            // biome-ignore lint/a11y/useSemanticElements: see the list above.
            <div
              role="listitem"
              aria-posinset={index + 1}
              aria-setsize={own.count}
              style={`position:absolute;inset-inline:0;top:${list.start(index)}px;height:${list.size(index)}px`}
            >
              {own.children(index)}
            </div>
          )}
        </For>
      </div>
    </Polymorphic>
  );
}
