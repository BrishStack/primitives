# ColorPicker

Choose any colour by shade, hue or hex, for example for a label or a theme.

```tsx live height=290
import { ColorPicker } from '@brishstack/primitives/color-picker';

const thumb =
  'relative after:absolute after:start-(--bs-color-x) after:size-4 after:-translate-x-1/2 after:rounded-full after:border-2 after:border-white after:bg-black';

export default () => (
  <ColorPicker.Root
    defaultValue="#336699"
    role="group"
    aria-label="Label colour"
    class="grid w-64 gap-3"
  >
    <ColorPicker.Area
      aria-label="Saturation and brightness"
      class={`${thumb} h-28 bg-[linear-gradient(to_top,#000,transparent),linear-gradient(to_right,#fff,hsl(var(--bs-color-hue)_100%_50%))] after:top-(--bs-color-y) after:-translate-y-1/2`}
    />
    <ColorPicker.Hue
      aria-label="Hue"
      class={`${thumb} h-4 bg-[linear-gradient(to_right,red,#ff0,#0f0,#0ff,#00f,#f0f,red)]`}
    />
    <div class="flex gap-3">
      <ColorPicker.Swatch class="w-10 border border-edge" />
      <ColorPicker.Input aria-label="Hex" class="input" />
    </div>
  </ColorPicker.Root>
);
```

The classes are only an example: the parts have no styles of their own.

The value is `#rrggbb`; there is no opacity yet. With `name` it submits with a form. Give `Area` and `Hue` a size and gradients, and place their thumbs with `--bs-color-x`, `--bs-color-y` and `--bs-color-hue`. Arrows move by 1, or 10 with Shift. A screen reader hears the area as one slider with both values.

## Keys

| Key | Does |
| --- | --- |
| arrows on the area | saturation and brightness, by 1 (10 with Shift) |
| PageUp, PageDown on the area | brightness by 10 |
| arrows on the hue | hue by 1 (10 with Shift or PageUp, PageDown) |
| Home, End | the ends of saturation or hue |

Left and Right swap in right-to-left.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `ColorPicker.Root` | `div` | Holds the state. |
| `ColorPicker.Area` | `div` | The square of saturation (across) and brightness (up). Size and paint it with CSS; `--bs-color-hue`, `--bs-color-x` and `--bs-color-y` carry the hue and the thumb's place. Name it with `aria-label`. |
| `ColorPicker.Hue` | `div` | The strip of hues. `--bs-color-x` carries the thumb's place. Name it with `aria-label`. |
| `ColorPicker.Input` | `input` | The hex value, editable. Name it with `aria-label`. |
| `ColorPicker.Swatch` | `span` | A patch of the chosen colour. |

## Options

### ColorPicker.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | The colour, such as `#0f766e`, when you keep it. |
| `defaultValue` | `string` | `'#000000'` | The colour at first. |
| `onValueChange` | `(value) => void` |  | Runs with the new value, each time it should change. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `ColorPicker.Root` | `data-disabled` |  |
| `ColorPicker.Area` | `--bs-color-hue`, `--bs-color-x`, `--bs-color-y` | `role="slider"`, `aria-disabled`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext` |
| `ColorPicker.Hue` | `--bs-color-x` | `role="slider"`, `aria-disabled`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow` |
| `ColorPicker.Input` | `data-value` |  |
| `ColorPicker.Swatch` | `data-value` |  |

- `data-value`: its value.
- `--bs-color-hue`: the hue, from `0` to `360`.
- `--bs-color-x`: where the thumb is, across.
- `--bs-color-y`: where the thumb is, down.
