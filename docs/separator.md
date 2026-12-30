# Separator

A line between groups of content, such as parts of a menu or a page.

```tsx live
import { Separator } from '@brishstack/primitives/separator';

export default () => (
  <div class="grid gap-3">
    <p>Assam, 100 g</p>
    <Separator class="h-px bg-line" />
    <div class="flex gap-3">
      <span>4 minutes</span>
      <Separator orientation="vertical" decorative class="w-px bg-line" />
      <span>95 °C</span>
    </div>
  </div>
);
```

The classes are only an example: the part has no styles of its own, so nothing shows without them.

`role="separator"`, `aria-orientation="vertical"` when vertical, `data-orientation`. `decorative` uses `role="none"`, for lines that are only looks.

## Keys

None: it takes no focus.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Options

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `orientation` | `'horizontal'`, `'vertical'` | `'horizontal'` | Which way it runs. The arrow keys follow. |
| `decorative` | `boolean` | `false` | It is there only for the eye, and screen readers skip it. |

It draws `div`, and takes all that this element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Separator` | `data-orientation` (`horizontal`, `vertical`) | `role` (`none`, `separator`), `aria-orientation="vertical"` |
