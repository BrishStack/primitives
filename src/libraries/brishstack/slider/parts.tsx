import { brishParts } from '../internal/brish.js';
import type { PartProps } from '../internal/polymorphic.js';
import { type SliderRootOptions, sliderParts } from '../../../components/slider/describe.js';

export type SliderRootProps = PartProps<'div'> & SliderRootOptions;

/** Pick a number, or a range, by dragging or with the keyboard. */
export const Slider = brishParts(sliderParts);
