import { part, single } from '../../internal/describe.js';

/** A `label`. Clicking it repeatedly does not select its text. */
export const labelParts = single(
  'Label',
  part('label', () => ({
    props: {
      onMouseDown: (event: MouseEvent) => {
        if (event.detail > 1) event.preventDefault();
      },
    },
  })),
);
