# NumberInput

A number typed or stepped.

```tsx
<NumberInput.Root min={0} max={99} step={1} locale="bn-BD" name="qty">
  <NumberInput.Decrement aria-label="Less">−</NumberInput.Decrement>
  <NumberInput.Input aria-label="Quantity" />
  <NumberInput.Increment aria-label="More">+</NumberInput.Increment>
</NumberInput.Root>
```

Typed text is read on blur and Enter, using the locale digits and separators, then clamped; text that is not a number clears it (`null`). Arrows step, PageUp and PageDown step ten times, Home and End go to the bounds. Holding a button repeats. A form gets the plain number.

## Keys

| Key | Does |
| --- | --- |
| Up, Down | one step |
| PageUp, PageDown | ten steps |
| Home, End | the minimum or maximum, when set |
| Enter | reads what was typed |
