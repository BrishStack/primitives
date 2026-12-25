# NumberInput

A number typed or stepped, such as how many of something. For a rough choice between two ends, use a [Slider](slider.md).

```tsx live
import { NumberInput } from '@brishstack/primitives/number-input';

export default () => (
  <NumberInput.Root
    min={0}
    max={99}
    defaultValue={2}
    name="quantity"
    class="flex gap-2"
  >
    <NumberInput.Decrement aria-label="Less" class="btn">
      −
    </NumberInput.Decrement>
    <NumberInput.Input aria-label="Quantity" class="input w-16 text-center" />
    <NumberInput.Increment aria-label="More" class="btn">
      +
    </NumberInput.Increment>
  </NumberInput.Root>
);
```

The classes are only an example: the parts have no styles of their own.

Typed text is read on blur and Enter, using the locale digits and separators, then clamped; text that is not a number clears it (`null`). Arrows step, PageUp and PageDown step ten times, Home and End go to the bounds. Holding a button repeats. A form gets the plain number.

## Keys

| Key | Does |
| --- | --- |
| Up, Down | one step |
| PageUp, PageDown | ten steps |
| Home, End | the minimum or maximum, when set |
| Enter | reads what was typed |
