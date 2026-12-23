import { type Renderable, splitProps } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';

/** A `label`. Clicking it repeatedly does not select its text. */
export function Label(props: PartProps<'label'>): Renderable {
  const [own, rest] = splitProps(props, ['onMouseDown']);
  return (
    <Polymorphic
      tag="label"
      {...rest}
      onMouseDown={composeHandlers(
        own.onMouseDown as ((event: MouseEvent) => void) | undefined,
        (event: MouseEvent) => {
          if (event.detail > 1) event.preventDefault();
        },
      )}
    />
  );
}
