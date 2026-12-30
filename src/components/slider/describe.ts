import { childrenOf, describe, part } from '../../internal/describe.js';
import { formValues } from '../../internal/form.js';
import { createSlider, type SliderApi, type SliderOptions } from './create-slider.js';

export type SliderRootOptions = Omit<SliderOptions, 'value'> & {
  /** One number for each thumb. */
  value?: number[] | undefined;
  name?: string | undefined;
};

/** Pick a number, or a range, by dragging or with the keyboard. */
export const sliderParts = describe<SliderRootOptions>()({
  name: 'Slider',
  create: createSlider,
  live: ['value'],
  root: part(
    'div',
    (slider: SliderApi, user: SliderRootOptions) => ({
      props: slider.getRootProps(),
      inside: [
        childrenOf(user),
        formValues({
          get name() {
            return user.name;
          },
          values: slider.values,
          get disabled() {
            return user.disabled;
          },
        }),
      ],
    }),
    {
      own: [
        'value',
        'defaultValue',
        'onValueChange',
        'onValueCommit',
        'min',
        'max',
        'step',
        'orientation',
        'disabled',
        'name',
      ],
    },
  ),
  parts: {
    Track: part('div', (slider: SliderApi) => ({ props: slider.getTrackProps() })),
    /** The filled part of the track, between the thumbs or from the start. */
    Range: part('div', (slider: SliderApi) => ({ props: slider.getRangeProps() })),
    /** A handle. Name each with `aria-label`, and give range sliders `index`. */
    Thumb: part(
      'span',
      (slider: SliderApi, user: { index?: number | undefined }) => ({ props: slider.getThumbProps(user.index ?? 0) }),
      { own: ['index'] },
    ),
  },
});
