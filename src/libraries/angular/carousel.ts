// Written by `npm run angular`, from `src/components/carousel`.
import { Component, Directive, input, output } from '@angular/core';
import { carouselParts } from '../../components/carousel/describe.js';
import {
  type Digits,
  Filled,
  type Flag,
  INSIDE,
  type Option,
  PARTS_OF_INNER,
  Piece,
  type Told,
  provides,
  toBoolean,
  toNumber,
} from './make.js';

@Directive({
  selector: '[bsCarousel]',
  providers: provides(() => CarouselRoot, 'Carousel'),
})
export class CarouselRoot extends Piece {
  protected readonly $of = [carouselParts, 'Root'] as const;
  readonly defaultIndex = input<
    Option<typeof carouselParts, 'Root', 'defaultIndex'>,
    Digits<typeof carouselParts, 'Root', 'defaultIndex'>
  >(undefined, { transform: toNumber });
  readonly indexChange = output<Told<typeof carouselParts, 'Root', 'onIndexChange'>>();
  /** Next from the last slide goes to the first. */
  readonly loop = input<Option<typeof carouselParts, 'Root', 'loop'>, Flag<typeof carouselParts, 'Root', 'loop'>>(
    undefined,
    { transform: toBoolean },
  );
  readonly locale = input<Option<typeof carouselParts, 'Root', 'locale'>>();
  readonly index = input<Option<typeof carouselParts, 'Root', 'index'>, Digits<typeof carouselParts, 'Root', 'index'>>(
    undefined,
    { transform: toNumber },
  );
}

/** The strip that scrolls, with the browser's own swiping and snapping. With a name it is a group. */
@Directive({
  selector: '[bsCarouselViewport]',
})
export class CarouselViewport extends Piece {
  protected readonly $of = [carouselParts, 'Viewport'] as const;
}

@Directive({
  selector: '[bsCarouselSlide]',
})
export class CarouselSlide extends Piece {
  protected readonly $of = [carouselParts, 'Slide'] as const;
}

/** One `span` for each slide, with its `data-state`. For the eye only: each slide says its own number. */
@Component({
  selector: '[bsCarouselDots]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
})
export class CarouselDots extends Filled {
  protected readonly $of = [carouselParts, 'Dots'] as const;
}

/** Name it with `aria-label`. */
@Directive({
  selector: '[bsCarouselPrevious]',
})
export class CarouselPrevious extends Piece {
  protected readonly $of = [carouselParts, 'Previous'] as const;
}

/** Name it with `aria-label`. */
@Directive({
  selector: '[bsCarouselNext]',
})
export class CarouselNext extends Piece {
  protected readonly $of = [carouselParts, 'Next'] as const;
}

/** Slides shown one at a time. It does not play on its own. */
export const Carousel = [
  CarouselRoot,
  CarouselViewport,
  CarouselSlide,
  CarouselDots,
  CarouselPrevious,
  CarouselNext,
] as const;
