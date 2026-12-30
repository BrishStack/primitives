# VisuallyHidden

Content that is out of sight but read by screen readers, such as the name of an icon button.

```tsx
import { CloseIcon } from '@brishstack/icons/jsx';
import { VisuallyHidden } from '@brishstack/primitives/visually-hidden';

export const CloseButton = () => (
  <button type="button">
    <CloseIcon />
    <VisuallyHidden>Close</VisuallyHidden>
  </button>
);
```

Renders a `span` (`as`, `render`). Your `style` is kept and added after the hiding styles.

## Keys

None: it takes no focus.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Options

It draws `span`, and takes all that this element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).
