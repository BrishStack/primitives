# PinInput

Boxes for a one-time code.

```tsx
<PinInput.Root length={4} onComplete={verify} aria-label="Code">
  <PinInput.Input index={0} aria-label="Digit 1" />
  <PinInput.Input index={1} aria-label="Digit 2" />
  <PinInput.Input index={2} aria-label="Digit 3" />
  <PinInput.Input index={3} aria-label="Digit 4" />
</PinInput.Root>
```

Typing moves on, pasting fills from the start, Backspace walks back, and the first box takes one-time-code autofill. `type="alphanumeric"` allows letters; `mask` hides what is typed. Digits of any script are accepted as typed.

## Keys

| Key | Does |
| --- | --- |
| a character | fills the box and moves on |
| Backspace | empties the box, or else the one before |
| Left, Right | previous or next box |

Left and Right swap in right-to-left.

With `name` and `required`, the form is not sent while it is empty.
