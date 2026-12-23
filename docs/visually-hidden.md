# VisuallyHidden

Content that is out of sight but read by screen readers, such as the name of an icon button.

```tsx
<button type="button">
  <CloseIcon aria-hidden="true" />
  <VisuallyHidden>Close</VisuallyHidden>
</button>
```

Renders a `span` (`as`, `render`). Your `style` is kept and added after the hiding styles.

## Keys

None: it takes no focus.
