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
