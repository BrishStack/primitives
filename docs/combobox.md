# Combobox

A text field with suggestions, for finding one option of many by typing. For a short list, use a [Select](select.md).

```tsx live
import { For, signal } from '@brishstack/js';
import { Combobox } from '@brishstack/primitives/combobox';

const countries = [
  'Bangladesh',
  'Bhutan',
  'India',
  'Japan',
  'Nepal',
  'Sri Lanka',
];

export default () => {
  const [text, setText] = signal('');
  const matches = () =>
    countries.filter((country) =>
      country.toLowerCase().includes(text().trim().toLowerCase()),
    );

  return (
    <Combobox.Root onInputValueChange={setText}>
      <Combobox.Input
        aria-label="Country"
        placeholder="Type to find one"
        class="input max-w-60"
      />
      <Combobox.Content class="card z-10 min-w-(--anchor-width) p-1.5 empty:hidden">
        <For each={matches()}>
          {(country) => (
            <Combobox.Item
              value={country}
              class="rounded-row px-3 py-1.5 data-highlighted:bg-soft"
            >
              {country}
            </Combobox.Item>
          )}
        </For>
      </Combobox.Content>
    </Combobox.Root>
  );
};
```

The classes are only an example: the parts have no styles of their own.

Focus stays in the input while arrows move a highlight (`data-highlighted`); Enter or a click chooses; Escape closes, and again clears. You filter the items from `onInputValueChange`. `Content` is `hidden` while closed. An item that shows more than its text needs `textValue`, what the input says once it is chosen. Name the input with a label or `aria-label`; the list takes the same name.

With `name` the value submits with a form, and `required` blocks submitting while nothing is chosen. A form reset does not change the choice.

## Keys

| Key | Does |
| --- | --- |
| Down, Up | opens and moves the highlight |
| Enter | chooses the highlighted item |
| Escape | closes; again, clears |
| Tab | closes and moves on |
