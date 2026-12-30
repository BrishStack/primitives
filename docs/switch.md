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

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Switch.Root` | `button` | Holds the state. |
| `Switch.Thumb` | `span` | The part that moves. |

## Options

### Switch.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | `'on'` | What a form gets when it is on. |
| `checked` | `boolean` |  | Whether it is on, when you keep that. |
| `defaultChecked` | `boolean` | `false` | Whether it is on at first. |
| `onCheckedChange` | `(checked) => void` |  | Runs with the new state. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `required` | `boolean` | `false` | A form is not sent while it is off. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Switch.Root` | `data-state` (`checked`, `unchecked`), `data-disabled` | `role="switch"`, `aria-checked`, `aria-required` |
| `Switch.Thumb` | `data-state` (`checked`, `unchecked`), `data-disabled` |  |
