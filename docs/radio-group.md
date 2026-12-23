# RadioGroup

One choice of several.

```tsx
<RadioGroup.Root aria-label="Size" name="size" defaultValue="m">
  <RadioGroup.Item value="s">
    <RadioGroup.Indicator>●</RadioGroup.Indicator> Small
  </RadioGroup.Item>
</RadioGroup.Root>
```

Arrows move and choose, as native radios do (all four arrows; left and right swap in right-to-left). One tab stop. With `name` it submits with a form, honours `required` and `disabled`, and a reset puts it back to `defaultValue`. Name the group with `aria-label`.

## Keys

| Key | Does |
| --- | --- |
| arrows | moves and chooses, wrapping |
| Home, End | first or last |
| Tab | moves on; the set is one stop |

Left and Right swap in right-to-left.
