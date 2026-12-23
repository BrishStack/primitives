# ColorPicker

Choose a colour by shade, hue or hex.

```tsx
<ColorPicker.Root defaultValue="#336699" onValueChange={apply}>
  <ColorPicker.Area aria-label="Saturation and brightness" />
  <ColorPicker.Hue aria-label="Hue" />
  <ColorPicker.Input aria-label="Hex" />
  <ColorPicker.Swatch />
</ColorPicker.Root>
```

The value is `#rrggbb`; there is no opacity yet. The parts have no looks: give `Area` and `Hue` a size and gradients, and place thumbs with `--bs-color-x`, `--bs-color-y` and `--bs-color-hue`. Arrows move by 1, or 10 with Shift. A screen reader hears the area as one slider with both values.

## Keys

| Key | Does |
| --- | --- |
| arrows on the area | saturation and brightness, by 1 (10 with Shift) |
| PageUp, PageDown on the area | brightness by 10 |
| arrows on the hue | hue by 1 (10 with Shift or PageUp, PageDown) |
| Home, End | the ends of saturation or hue |

Left and Right swap in right-to-left.
