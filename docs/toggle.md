# Toggle

A button that stays pressed until pressed again.

```tsx
<Toggle aria-label="Bold" pressed={bold()} onPressedChange={setBold}>
  <BoldIcon />
</Toggle>
```

`aria-pressed`, `data-state` (`on`, `off`). Options: `pressed`, `defaultPressed`, `onPressedChange`, `disabled`. Keyboard: Space and Enter.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space | presses or releases |
