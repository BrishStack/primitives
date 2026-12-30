import { describe, each, part } from '../../internal/describe.js';
import { withData } from '../../internal/with-data.js';
import { type CarouselApi, type CarouselOptions, createCarousel } from './create-carousel.js';

export type CarouselRootOptions = Omit<CarouselOptions, 'index' | 'count'> & { index?: number | undefined };

/** Slides shown one at a time. It does not play on its own. */
export const carouselParts = describe<CarouselRootOptions>()({
  name: 'Carousel',
  create: createCarousel,
  live: ['index'],
  root: part('div', (carousel: CarouselApi, _: CarouselRootOptions) => ({ props: carousel.getRootProps() }), {
    own: ['index', 'defaultIndex', 'onIndexChange', 'loop', 'locale'],
    yields: ['role'],
  }),
  parts: {
    /** The strip that scrolls, with the browser's own swiping and snapping. With a name it is a group. */
    Viewport: part(
      'div',
      (carousel: CarouselApi, user: { 'aria-label'?: string | undefined; 'aria-labelledby'?: string | undefined }) => ({
        props: withData(carousel.getViewportProps(), {
          // A name counts only on something with a role.
          get role() {
            return user['aria-label'] || user['aria-labelledby'] ? ('group' as const) : undefined;
          },
        }),
      }),
      { yields: ['tabindex', 'role'] },
    ),
    Slide: part('div', (carousel: CarouselApi) => ({ props: carousel.getSlideProps() }), {
      yields: ['role', 'aria-label'],
    }),
    /** One `span` for each slide, with its `data-state`. For the eye only: each slide says its own number. */
    Dots: part(
      'div',
      (carousel: CarouselApi) => ({
        props: carousel.getDotsProps(),
        inside: [each(carousel.slides, (_, at) => ({ tag: 'span' as const, props: carousel.getDotProps(at) }))],
      }),
      { yields: ['aria-hidden'] },
    ),
    /** Name it with `aria-label`. */
    Previous: part('button', (carousel: CarouselApi) => ({ props: carousel.getPreviousProps() }), {
      yields: ['aria-disabled', 'data-disabled'],
    }),
    /** Name it with `aria-label`. */
    Next: part('button', (carousel: CarouselApi) => ({ props: carousel.getNextProps() }), {
      yields: ['aria-disabled', 'data-disabled'],
    }),
  },
});
