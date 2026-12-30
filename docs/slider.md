# Slider

Pick a number, or a range, by dragging or with the keyboard, when about right is good enough. For an exact number, use a [NumberInput](number-input.md).

```tsx live
import { signal } from '@brishstack/js';
import { Slider } from '@brishstack/primitives/slider';

const thumb =
  'top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary';

export default () => {
  const [price, setPrice] = signal([20, 80]);

  return (
    <div class="grid w-full max-w-xs gap-3">
      <Slider.Root
        value={price()}
        onValueChange={setPrice}
        min={0}
        max={100}
        step={5}
        name="price"
        class="relative touch-none py-2"
      >
        <Slider.Track class="relative h-1.5 bg-line">
          <Slider.Range class="h-full bg-primary" />
        </Slider.Track>
        <Slider.Thumb index={0} aria-label="Lowest price" class={thumb} />
        <Slider.Thumb index={1} aria-label="Highest price" class={thumb} />
      </Slider.Root>
      <p role="status">
        {price()[0]} to {price()[1]} euros
      </p>
    </div>
  );
};
```

The classes are only an example: the parts have no size or colour of their own.

`value` is a list, one number for each thumb. `onValueChange` fires while dragging, `onValueCommit` when done. Thumbs do not pass each other. Parts are positioned with inline styles (`inset-inline-start`, or `bottom` when vertical); give `Root` `position: relative` and `touch-action: none`.

## Keys

| Key | Does |
| --- | --- |
| Left, Down | one step less |
| Right, Up | one step more |
| PageUp, PageDown | ten steps |
| Home, End | the bounds, or as far as the thumb beside it |

Left and Right swap in right-to-left.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Slider.Root` | `div` | Holds the numbers. A press anywhere on it moves the nearest thumb. |
| `Slider.Track` | `div` | The line. |
| `Slider.Range` | `div` | The filled part of the track, between the thumbs or from the start. |
| `Slider.Thumb` | `span` | A handle. Name each with `aria-label`, and give range sliders `index`. |

## Options

### Slider.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number[]` |  | One number for each thumb, when you keep them. |
| `defaultValue` | `number[]` | one thumb, at `min` | One number for each thumb at first. |
| `onValueChange` | `(value) => void` |  | Runs as the value changes, also while it is dragged. |
| `onValueCommit` | `(value) => void` |  | Runs when a drag ends, or a key has set the value. |
| `min` | `number` | `0` | The start of the line. |
| `max` | `number` | `100` | The end of the line. |
| `step` | `number` | `1` | How much one press of an arrow changes. |
| `orientation` | `'horizontal'`, `'vertical'` | `'horizontal'` | Which way it runs. The arrow keys follow. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |

### Slider.Thumb

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `index` | `number` | `0` | Which number it shows, from `0`. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Slider.Root` | `data-orientation` (`horizontal`, `vertical`), `data-disabled` |  |
| `Slider.Thumb` |  | `role="slider"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-orientation` (`horizontal`, `vertical`), `aria-disabled` |
