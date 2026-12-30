import { part, single } from '../../internal/describe.js';

/** A box that keeps its width-to-height ratio. */
export const aspectRatioParts = single(
  'AspectRatio',
  part(
    'div',
    (_: unknown, user: { ratio?: number | undefined }) => ({
      props: {
        get style() {
          return `aspect-ratio:${user.ratio ?? 1};`;
        },
      },
    }),
    { own: ['ratio'] },
  ),
);
