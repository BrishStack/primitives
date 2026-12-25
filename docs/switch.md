# Switch

An on/off setting that takes effect at once. For a choice that is sent with a form, use a [Checkbox](checkbox.md).

```tsx live
import { Label } from '@brishstack/primitives/label';
import { Switch } from '@brishstack/primitives/switch';

export default () => (
  <>
    <Label for="wifi">Wi-Fi</Label>
    <Switch.Root
      id="wifi"
      name="wifi"
      defaultChecked
      class="flex w-11 rounded-full bg-edge p-1 data-[state=checked]:justify-end data-[state=checked]:bg-primary"
    >
      <Switch.Thumb class="size-4 rounded-full bg-surface" />
    </Switch.Root>
  </>
);
```

The classes are only an example: the parts have no styles of their own.

`role="switch"`, `aria-checked`, `data-state` (`checked`, `unchecked`). With `name` it adds a hidden native checkbox, so it submits with a form. Keyboard: Space and Enter. A form reset puts it back to `defaultChecked`.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space | turns it on or off |
