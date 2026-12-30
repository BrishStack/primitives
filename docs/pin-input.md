# PinInput

A box for each character of a short code, such as one that was sent to a phone.

```tsx live
import { signal } from '@brishstack/js';
import { PinInput } from '@brishstack/primitives/pin-input';

const box = 'input w-11 text-center';

export default () => {
  const [code, setCode] = signal('');

  return (
    <div class="grid gap-3">
      <PinInput.Root
        length={4}
        onComplete={setCode}
        aria-label="Code"
        class="flex gap-2"
      >
        <PinInput.Input index={0} aria-label="Digit 1" class={box} />
        <PinInput.Input index={1} aria-label="Digit 2" class={box} />
        <PinInput.Input index={2} aria-label="Digit 3" class={box} />
        <PinInput.Input index={3} aria-label="Digit 4" class={box} />
      </PinInput.Root>
      <p role="status">
        {code() ? `Checking ${code()}` : 'We sent it to your phone.'}
      </p>
    </div>
  );
};
```

The classes are only an example: the parts have no styles of their own.

Typing moves on, pasting fills from the start, Backspace walks back, and the first box takes one-time-code autofill. `type="alphanumeric"` allows letters; `mask` hides what is typed. Digits of any script are accepted as typed.

## Keys

| Key | Does |
| --- | --- |
| a character | fills the box and moves on |
| Backspace | empties the box, or else the one before |
| Left, Right | previous or next box |

Left and Right swap in right-to-left.

With `name` and `required`, the form is not sent while it is empty.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `PinInput.Root` | `div` | Holds the state. |
| `PinInput.Input` | `input` | One box. Name each with `aria-label`. |

## Options

### PinInput.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | The text of all boxes, when you keep it. |
| `defaultValue` | `string` | `''` | The text of all boxes at first. |
| `onValueChange` | `(value) => void` |  | Runs with the new value, each time it should change. |
| `length` | `number` | needed | How many boxes. |
| `onComplete` | `(value) => void` |  | Runs with the text when every box is full. |
| `type` | `'alphanumeric'`, `'numeric'` | `'numeric'` | Only digits, or letters too. |
| `mask` | `boolean` | `false` | Dots in place of the characters. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |
| `required` | `boolean` | `false` | A form is not sent while it is empty. |

### PinInput.Input

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `index` | `number` | needed | Which box, from `0`. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `PinInput.Root` |  | `role="group"` |
