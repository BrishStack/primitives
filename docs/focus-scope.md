# FocusScope

Moves focus into its element when it appears, and gives it back when it goes. Dialog and Popover already do this.

```tsx
<FocusScope trapped>
  <input aria-label="Name" />
  <button type="button">Save</button>
</FocusScope>
```

| Prop | Default | |
| --- | --- | --- |
| `trapped` | `false` | Keeps Tab and focus inside. Only the newest trapping scope traps. |
| `restoreFocus` | `true` | Returns focus to where it was. |
| `initialFocus` | first tabbable | A function returning the element to focus. |
| `onOpenAutoFocus`, `onCloseAutoFocus` | | `event.preventDefault()` leaves focus where it is. |

`createFocusScope()` and `tabbables()` are the behaviour without the element.

## Keys

| Key | Does |
| --- | --- |
| Tab, Shift+Tab | cycles inside, when `trapped` |
