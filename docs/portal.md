# Portal

Renders its children at the end of `document.body`, or in `mount`, so that no box around them cuts them off. Dialogs, menus and other floating parts already use it. It is `@brishstack/web`'s `Portal`.

```tsx
import { Portal } from '@brishstack/primitives/portal';

export const Saved = () => (
  <Portal>
    <div role="status">Saved</div>
  </Portal>
);
```

Content moved this way leaves its parent's layout, so set `dir` on it if the page and that part differ.

## Keys

None: it takes no focus.
