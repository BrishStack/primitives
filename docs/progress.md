# Progress

How far a task is.

```tsx
<Progress.Root value={uploaded()} max={total} aria-label="Upload">
  <Progress.Indicator style={{ width: `${percent()}%` }} />
</Progress.Root>
```

`value={undefined}` means unknown. Both parts carry `data-state` (`indeterminate`, `loading`, `complete`), `data-value`, `data-max`; `Root` has `role="progressbar"` and the `aria-value*` attributes. `getValueLabel(value, max)` words what is read. Give `Root` a name.

## Keys

None: it takes no focus.
