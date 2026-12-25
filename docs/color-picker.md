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
