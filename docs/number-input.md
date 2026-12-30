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

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `NumberInput.Root` | `div` | Holds the state. |
| `NumberInput.Input` | `input` | The text field. |
| `NumberInput.Increment` | `button` | One step up. Give it a name with `aria-label`. |
| `NumberInput.Decrement` | `button` | One step down. Give it a name with `aria-label`. |

## Options

### NumberInput.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number` |  | The number, or `null`, when you keep it. |
| `defaultValue` | `number` | nothing | What is chosen at first, when the component keeps it. |
| `onValueChange` | `(value) => void` |  | Runs with the number, or `null` when the text is none. |
| `min` | `number` | no limit | The smallest number. |
| `max` | `number` | no limit | The largest number. |
| `step` | `number` | `1` | How much one press of an arrow changes. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `locale` | `string` | that of a `DirectionProvider`, or the browser’s | The language of names and digits, such as `bn-BD`. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `NumberInput.Input` |  | `role="spinbutton"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow` |
