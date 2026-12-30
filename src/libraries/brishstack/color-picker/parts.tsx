import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type ColorPickerRootOptions, colorPickerParts } from '../../../components/color-picker/describe.js';

export type ColorPickerRootProps = PartProps<'div'> & ColorPickerRootOptions;

/** A colour picker. */
export const ColorPicker = brishParts(colorPickerParts);
