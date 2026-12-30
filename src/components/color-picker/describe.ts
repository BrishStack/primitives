import { childrenOf, describe, part } from '../../internal/describe.js';
import { formValue } from '../../internal/form.js';
import { type ColorPickerApi, type ColorPickerOptions, createColorPicker } from './create-color-picker.js';

export type ColorPickerRootOptions = Omit<ColorPickerOptions, 'value'> & {
  /** `#rrggbb`. */
  value?: string | undefined;
  /** Submits the hex value with the form. */
  name?: string | undefined;
};

/** A colour picker. */
export const colorPickerParts = describe<ColorPickerRootOptions>()({
  name: 'ColorPicker',
  create: createColorPicker,
  live: ['value'],
  root: part(
    'div',
    (color: ColorPickerApi, user: ColorPickerRootOptions) => ({
      props: {
        get 'data-disabled'() {
          return user.disabled ? '' : undefined;
        },
      },
      inside: [
        childrenOf(user),
        formValue({
          get name() {
            return user.name;
          },
          get value() {
            return color.value();
          },
          get disabled() {
            return user.disabled;
          },
        }),
      ],
    }),
    { own: ['value', 'defaultValue', 'onValueChange', 'disabled', 'name'] },
  ),
  parts: {
    /**
     * The square of saturation (across) and brightness (up). Size and paint it with CSS; `--bs-color-hue`,
     * `--bs-color-x` and `--bs-color-y` carry the hue and the thumb's place. Name it with `aria-label`.
     */
    Area: part('div', (color: ColorPickerApi) => ({ props: color.getAreaProps() })),
    /** The strip of hues. `--bs-color-x` carries the thumb's place. Name it with `aria-label`. */
    Hue: part('div', (color: ColorPickerApi) => ({ props: color.getHueProps() })),
    /** The hex value, editable. Name it with `aria-label`. */
    Input: part('input', (color: ColorPickerApi) => ({ props: color.getInputProps() }), {
      yields: ['type', 'spellcheck', 'autocomplete', 'disabled'],
    }),
    /** A patch of the chosen colour. */
    Swatch: part('span', (color: ColorPickerApi) => ({ props: color.getSwatchProps() })),
  },
});
