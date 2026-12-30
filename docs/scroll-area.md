# ScrollArea

A box that scrolls and can be scrolled from the keyboard, for a long text or list in a small place.

```tsx live
import { ScrollArea } from '@brishstack/primitives/scroll-area';

export default () => (
  <ScrollArea
    aria-label="Terms"
    class="h-36 w-full max-w-xs border border-line p-3"
  >
    <p>We send your order within two days, by post.</p>
    <p class="mt-3">You can send it back within 30 days, in its own box.</p>
    <p class="mt-3">
      The money is back in your account a week after we have it.
    </p>
    <p class="mt-3">For anything else, write to us. We answer every letter.</p>
  </ScrollArea>
);
```

The classes are only an example: the box has no height or border of its own.

It uses the browser's own scrollbars. With `aria-label` or `aria-labelledby` it is also a region.

## Keys

| Key | Does |
| --- | --- |
| arrows, PageUp, PageDown, Home, End, Space | scrolls, as the browser does |

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Options

It draws `div`, and takes all that this element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `ScrollArea` |  | `role="region"` |
