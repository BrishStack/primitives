# Presence

Keeps an element in the page until its exit animation has ended.

```tsx
<Presence present={open()}>
  {({ ref, state }) => (
    <div ref={ref} data-state={state()}>
      Saved
    </div>
  )}
</Presence>
```

Animate the exit with `[data-state="closed"]`. With no CSS animation or transition the element goes at once, and an animation that repeats forever is not waited for. `createPresence()` returns `mounted()`, `state()` and `ref`.

## Keys

None: it takes no focus.
