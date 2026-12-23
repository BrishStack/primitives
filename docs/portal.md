# Portal

Renders its children at the end of `document.body`, or in `mount`. It is `@brishstack/web`'s `Portal`.

```tsx
<Portal>
  <div role="status">Saved</div>
</Portal>
```

Content moved this way leaves its parent's layout, so set `dir` on it if the page and that part differ.

## Keys

None: it takes no focus.
