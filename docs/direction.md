# DirectionProvider

Sets the writing direction of part of a page, such as an Arabic text in an English site, and its language for dates and numbers.

```tsx live
import { DirectionProvider } from '@brishstack/primitives/direction';
import { NumberInput } from '@brishstack/primitives/number-input';

export default () => (
  <DirectionProvider dir="rtl" locale="ar-EG" lang="ar">
    <p>كم كوبا؟</p>
    <NumberInput.Root defaultValue={12} min={1} class="flex gap-2">
      <NumberInput.Decrement aria-label="أقل" class="btn">
        −
      </NumberInput.Decrement>
      <NumberInput.Input aria-label="عدد الأكواب" class="input w-20" />
      <NumberInput.Increment aria-label="أكثر" class="btn">
        +
      </NumberInput.Increment>
    </NumberInput.Root>
  </DirectionProvider>
);
```

The classes are only an example: the provider has no styles of its own.

It renders an element with `dir`, so layout and keyboard rules follow. Content moved to the end of the page copies the direction of its trigger; with no trigger (a dialog opened from code) it takes the provider's. `useDirection()` reads it.

`locale` sets the default for the dates and numbers inside (Calendar, DateField, TimeField, DatePicker, NumberInput, Carousel). A part's own `locale` wins.

```tsx
import type { Renderable } from '@brishstack/js';
import { DirectionProvider } from '@brishstack/primitives/direction';

export const InBangla = (props: { children: Renderable }) => (
  <DirectionProvider dir="ltr" locale="bn-BD">
    {props.children}
  </DirectionProvider>
);
```

If the whole page is right to left, `<html dir="rtl">` is enough and you do not need this.

## Keys

None: it takes no focus.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Options

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `dir` | `'ltr'`, `'rtl'` | needed | The direction of the text inside. |
| `locale` | `string` | the browser’s | The language of the dates and numbers inside. |

It draws `div`, and takes all that this element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).
