# Select

A button that opens a list to choose one value from. To search in a long list, use a [Combobox](combobox.md).

```tsx live
import { Select } from '@brishstack/primitives/select';

const item =
  'rounded-row px-3 py-1.5 focus:bg-soft data-[state=checked]:font-semibold';

export default () => (
  <Select.Root name="size" defaultValue="m" offset={6}>
    <Select.Trigger aria-label="Size" class="input flex w-48 justify-between">
      <Select.Value placeholder="Pick a size" />
      <span aria-hidden="true">▾</span>
    </Select.Trigger>
    <Select.Content class="card z-10 min-w-(--anchor-width) p-1.5">
      <Select.Item value="s" class={item}>
        Small
      </Select.Item>
      <Select.Item value="m" class={item}>
        Medium
      </Select.Item>
      <Select.Item value="l" class={item}>
        Large
      </Select.Item>
    </Select.Content>
  </Select.Root>
);
```

The classes are only an example: the parts have no styles of their own.

Enter, Space or an arrow opens on the chosen option; typing on the closed button chooses; Escape, Tab or an outside press closes. `Content` stays in the page while closed, with `hidden`, so the trigger can show the chosen text: style with `data-state`, and it has no exit animation. `min-width: var(--anchor-width)` makes the list at least as wide as its button.

With `name` the value submits with a form, and `required` blocks submitting while nothing is chosen. A form reset does not change the choice.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space, Up, Down on the trigger | opens on the chosen option |
| a letter on the trigger | chooses without opening |
| Up, Down, Home, End | moves |
| Enter, Space | chooses |
| a letter | jumps to an option |
| Escape, Tab | closes |
