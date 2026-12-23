import { createContext, For, type Renderable, splitProps, useContext } from '@brishstack/js';
import { composeHandlers } from '../internal/events.js';
import { type PartProps, Polymorphic } from '../internal/polymorphic.js';
import { createSlider, type SliderApi, type SliderOptions } from './create-slider.js';

const SliderContext = createContext<SliderApi | undefined>(undefined);

function useSlider(): SliderApi {
  const slider = useContext(SliderContext);
  if (!slider) throw new Error('@brishstack/primitives: a Slider part must be used inside <Slider.Root>.');
  return slider;
}

export type SliderRootProps = PartProps<'div'> &
  Omit<SliderOptions, 'value'> & { value?: number[] | undefined; name?: string | undefined };

function Root(props: SliderRootProps): Renderable {
  const [own, rest] = splitProps(props, [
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
    'children',
  ]);
  const slider = createSlider({
    value: () => own.value,
    defaultValue: own.defaultValue,
    onValueChange: (value) => own.onValueChange?.(value),
    onValueCommit: (value) => own.onValueCommit?.(value),
    get min() {
      return own.min;
    },
    get max() {
      return own.max;
    },
    get step() {
      return own.step;
    },
    get orientation() {
      return own.orientation;
    },
    get disabled() {
      return own.disabled;
    },
  });
  return (
    <SliderContext.Provider value={slider}>
      <Polymorphic tag="div" {...rest} {...slider.getRootProps()}>
        {own.children}
        {own.name !== undefined && (
          <For each={slider.values()}>
            {(value) => <input type="hidden" name={own.name} value={String(value)} disabled={own.disabled} />}
          </For>
        )}
      </Polymorphic>
    </SliderContext.Provider>
  );
}

function Track(props: PartProps<'div'>): Renderable {
  useSlider();
  return <Polymorphic tag="div" data-bs-track="" {...props} />;
}

/** The filled part of the track, between the thumbs or from the start. */
function Range(props: PartProps<'div'>): Renderable {
  return <Polymorphic tag="div" {...props} {...useSlider().getRangeProps()} />;
}

/** A handle. Name each with `aria-label`, and give range sliders `index`. */
function Thumb(props: PartProps<'span'> & { index?: number | undefined }): Renderable {
  const slider = useSlider();
  const [own, rest] = splitProps(props, ['index', 'onKeyDown']);
  const base = slider.getThumbProps(own.index ?? 0);
  return (
    <Polymorphic
      tag="span"
      {...rest}
      {...base}
      onKeyDown={composeHandlers(own.onKeyDown as ((event: KeyboardEvent) => void) | undefined, base.onKeyDown)}
    />
  );
}

/** Pick a number, or a range, by dragging or with the keyboard. */
export const Slider = { Root, Track, Range, Thumb };
