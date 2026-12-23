# Switch

An on/off setting that takes effect at once.

```tsx
<Label for="wifi">Wi-Fi</Label>
<Switch.Root id="wifi" name="wifi" defaultChecked>
  <Switch.Thumb />
</Switch.Root>
```

`role="switch"`, `aria-checked`, `data-state` (`checked`, `unchecked`). With `name` it adds a hidden native checkbox, so it submits with a form. Keyboard: Space and Enter. A form reset puts it back to `defaultChecked`.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space | turns it on or off |
