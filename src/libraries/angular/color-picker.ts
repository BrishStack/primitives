// Written by `npm run angular`, from `src/components/color-picker`.
import { Component, Directive, input, output } from '@angular/core';
import { colorPickerParts } from '../../components/color-picker/describe.js';
import {
  Filled,
  type Flag,
  INSIDE,
  type Option,
  PARTS_OF_INNER,
  Piece,
  type Told,
  provides,
  toBoolean,
} from './make.js';

@Component({
  selector: '[bsColorPicker]',
  template: INSIDE,
  imports: [PARTS_OF_INNER],
  providers: provides(() => ColorPickerRoot, 'ColorPicker'),
})
export class ColorPickerRoot extends Filled {
  protected readonly $of = [colorPickerParts, 'Root'] as const;
  readonly defaultValue = input<Option<typeof colorPickerParts, 'Root', 'defaultValue'>>();
  readonly valueChange = output<Told<typeof colorPickerParts, 'Root', 'onValueChange'>>();
  /** Whether it stands still: no key, pointer or typing changes it, and a form does not get it. */
  readonly disabled = input<
    Option<typeof colorPickerParts, 'Root', 'disabled'>,
    Flag<typeof colorPickerParts, 'Root', 'disabled'>
  >(undefined, { transform: toBoolean });
  /** `#rrggbb`. */
  readonly value = input<Option<typeof colorPickerParts, 'Root', 'value'>>();
  /** Submits the hex value with the form. */
  readonly name = input<Option<typeof colorPickerParts, 'Root', 'name'>>();
}

/** The square of saturation (across) and brightness (up). Size and paint it with CSS; `--bs-color-hue`, `--bs-color-x` and `--bs-color-y` carry the hue and the thumb's place. Name it with `aria-label`. */
@Directive({
  selector: '[bsColorPickerArea]',
})
export class ColorPickerArea extends Piece {
  protected readonly $of = [colorPickerParts, 'Area'] as const;
}

/** The strip of hues. `--bs-color-x` carries the thumb's place. Name it with `aria-label`. */
@Directive({
  selector: '[bsColorPickerHue]',
})
export class ColorPickerHue extends Piece {
  protected readonly $of = [colorPickerParts, 'Hue'] as const;
}

/** The hex value, editable. Name it with `aria-label`. */
@Directive({
  selector: '[bsColorPickerInput]',
})
export class ColorPickerInput extends Piece {
  protected readonly $of = [colorPickerParts, 'Input'] as const;
}

/** A patch of the chosen colour. */
@Directive({
  selector: '[bsColorPickerSwatch]',
})
export class ColorPickerSwatch extends Piece {
  protected readonly $of = [colorPickerParts, 'Swatch'] as const;
}

/** A colour picker. */
export const ColorPicker = [
  ColorPickerRoot,
  ColorPickerArea,
  ColorPickerHue,
  ColorPickerInput,
  ColorPickerSwatch,
] as const;
