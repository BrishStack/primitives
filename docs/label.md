# Label

The visible name of a control: a `label` whose text is not selected by a double click.

```tsx live
import { Label } from '@brishstack/primitives/label';

export default () => (
  <div class="grid w-full max-w-xs gap-1.5">
    <Label for="email">Email</Label>
    <input id="email" type="email" class="input" />
  </div>
);
```

The classes are only an example: the part has no styles of its own.

It also labels a `Switch` or `Checkbox` given the matching `id`, and clicking it toggles them.

## Keys

None: it takes no focus.
