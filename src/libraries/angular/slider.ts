// Written by `npm run angular`, from `src/components/slider`.
import { Component, Directive, input, output } from '@angular/core';
import { sliderParts } from '../../components/slider/describe.js';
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

@Component({
  selector: '[bsSlider]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => SliderRoot, 'Slider'),
})
export class SliderRoot extends Filled {
  protected readonly $of = [sliderParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof sliderParts, 'Root', 'defaultValue'>>();
  /** As the value changes, while dragging too. */
  readonly valueChange = output<Told<typeof sliderParts, 'Root', 'onValueChange'>>();
  /** When a drag ends or a key sets the value. */
  readonly valueCommit = output<Told<typeof sliderParts, 'Root', 'onValueCommit'>>();
  readonly min = input<Option<typeof sliderParts, 'Root', 'min'>, Digits<typeof sliderParts, 'Root', 'min'>>(
    undefined,
    { transform: toNumber },
  );
  readonly max = input<Option<typeof sliderParts, 'Root', 'max'>, Digits<typeof sliderParts, 'Root', 'max'>>(
    undefined,
    { transform: toNumber },
  );
  readonly step = input<Option<typeof sliderParts, 'Root', 'step'>, Digits<typeof sliderParts, 'Root', 'step'>>(
    undefined,
    { transform: toNumber },
  );
  readonly orientation = input<Option<typeof sliderParts, 'Root', 'orientation'>>();
  readonly disabled = input<
    Option<typeof sliderParts, 'Root', 'disabled'>,
    Flag<typeof sliderParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** One number for each thumb. */
  readonly value = input<Option<typeof sliderParts, 'Root', 'value'>>();
  readonly name = input<Option<typeof sliderParts, 'Root', 'name'>>();
}

@Directive({
  selector: '[bsSliderTrack]',
})
export class SliderTrack extends Piece {
  protected readonly $of = [sliderParts, 'Track'] as const;
}

/** The filled part of the track, between the thumbs or from the start. */
@Directive({
  selector: '[bsSliderRange]',
})
export class SliderRange extends Piece {
  protected readonly $of = [sliderParts, 'Range'] as const;
}

/** A handle. Name each with `aria-label`, and give range sliders `index`. */
@Directive({
  selector: '[bsSliderThumb]',
})
export class SliderThumb extends Piece {
  protected readonly $of = [sliderParts, 'Thumb'] as const;
  readonly index = input<Option<typeof sliderParts, 'Thumb', 'index'>, Digits<typeof sliderParts, 'Thumb', 'index'>>(
    undefined,
    { transform: toNumber },
  );
}

/** Pick a number, or a range, by dragging or with the keyboard. */
export const Slider = [SliderRoot, SliderTrack, SliderRange, SliderThumb] as const;
