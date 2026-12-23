# Checkbox

A checkbox that can also be mixed.

```tsx
<Checkbox.Root id="all" name="all" checked={state()} onCheckedChange={setState}>
  <Checkbox.Indicator>✓</Checkbox.Indicator>
</Checkbox.Root>
<Label for="all">Select all</Label>
```

`checked` may be `'indeterminate'` (`aria-checked="mixed"`); a click on it checks it. `Indicator` is in the page only while checked or mixed. With `name` it submits with a form (`value`, default `on`). Keyboard: Space only, as for a native checkbox. A form reset puts it back to `defaultChecked`.

## Keys

| Key | Does |
| --- | --- |
| Space | checks or unchecks |
| Enter | nothing, as for a native checkbox |
