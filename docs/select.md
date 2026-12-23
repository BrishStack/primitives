# Select

A button that opens a list to choose one value.

```tsx
<Select.Root name="size" defaultValue="m">
  <Select.Trigger aria-label="Size">
    <Select.Value placeholder="Pick a size" />
  </Select.Trigger>
  <Select.Content>
    <Select.Item value="s">Small</Select.Item>
    <Select.Item value="m">Medium</Select.Item>
  </Select.Content>
</Select.Root>
```

Enter, Space or an arrow opens on the chosen option; typing on the closed button chooses; Escape, Tab or an outside press closes. `Content` stays in the page while closed, with `hidden`, so the trigger can show the chosen text: style with `data-state`, and it has no exit animation.

With `name` the value submits with a form, and `required` blocks submitting while nothing is chosen. A form reset does not change the choice.
