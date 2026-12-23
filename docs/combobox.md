# Combobox

A text field with suggestions you filter.

```tsx
const [text, setText] = signal('');

<Combobox.Root onInputValueChange={setText}>
  <Combobox.Input aria-label="Country" />
  <Combobox.Content>
    <For each={matches(text())}>{(c) => <Combobox.Item value={c}>{c}</Combobox.Item>}</For>
  </Combobox.Content>
</Combobox.Root>
```

Focus stays in the input while arrows move a highlight (`data-highlighted`); Enter or a click chooses; Escape closes, and again clears. You filter the items from `onInputValueChange`. `Content` is `hidden` while closed.

With `name` the value submits with a form, and `required` blocks submitting while nothing is chosen. A form reset does not change the choice.

## Keys

| Key | Does |
| --- | --- |
| Down, Up | opens and moves the highlight |
| Enter | chooses the highlighted item |
| Escape | closes; again, clears |
| Tab | closes and moves on |
