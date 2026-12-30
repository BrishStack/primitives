import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type CarouselRootOptions, carouselParts } from '../../../components/carousel/describe.js';

export type CarouselRootProps = PartProps<'div'> & CarouselRootOptions;

/** Slides shown one at a time. It does not play on its own. */
export const Carousel = brishParts(carouselParts);
