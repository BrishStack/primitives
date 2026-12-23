# Slider

Pick a number, or a range, by dragging or with the keyboard.

```tsx
<Slider.Root defaultValue={[20, 80]} min={0} max={100} step={5} name="price">
  <Slider.Track>
    <Slider.Range />
  </Slider.Track>
  <Slider.Thumb index={0} aria-label="Lowest" />
  <Slider.Thumb index={1} aria-label="Highest" />
</Slider.Root>
```

`value` is a list, one number for each thumb. `onValueChange` fires while dragging, `onValueCommit` when done. Arrows step, PageUp and PageDown step ten times, Home and End go to the bounds; thumbs do not pass each other. Parts are positioned with inline styles (`inset-inline-start`, or `bottom` when vertical); give `Root` `position: relative` and `touch-action: none`.

## Keys

| Key | Does |
| --- | --- |
| Left, Down | one step less |
| Right, Up | one step more |
| PageUp, PageDown | ten steps |
| Home, End | the bounds |

Left and Right swap in right-to-left.
