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

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Combobox.Root` | nothing | Holds the state. |
| `Combobox.Input` | `input` | The text field. It keeps focus; the arrows move a highlight through the list. Name it. |
| `Combobox.Content` | `div` | The list, in the page body, `hidden` while closed. |
| `Combobox.Item` | `div` | One option. |

## Options

### Combobox.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | What is chosen, when you keep it. |
| `defaultValue` | `string` | nothing | What is chosen at first, when the component keeps it. |
| `onValueChange` | `(value) => void` |  | Runs with the new value, each time it should change. |
| `open` | `boolean` |  | Whether it is open, when you keep that. |
| `onOpenChange` | `(open) => void` |  | Runs each time it should open or close. |
| `inputValue` | `string` |  | The text in the field, when you keep it. |
| `defaultInputValue` | `string` | `''` | The text in the field at first. |
| `onInputValueChange` | `(text) => void` |  | The text as it is typed: filter your items with it. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `required` | `boolean` | `false` | A form is not sent while it is empty. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |
| `placement` | `top`, `right`, `bottom`, `left`, each also with `-start` or `-end` | `'bottom-start'` | Where it stands, seen from the button. |
| `offset` | `number` | `0` | The gap to the button, in pixels. |

### Combobox.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | What you get when it is chosen. |
| `disabled` | `boolean` | `false` | This one cannot be chosen. |
| `textValue` | `string` | its text | What the field says once this is chosen, when the item shows more than that. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Combobox.Input` |  | `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls`, `aria-activedescendant` |
| `Combobox.Content` | `data-state` (`open`, `closed`), `data-placement`, `--anchor-width` | `role="listbox"`, `aria-label`, `aria-labelledby` |
| `Combobox.Item` | `data-highlighted` | `role="option"`, `aria-selected`, `aria-disabled` |

- `data-placement`: where it really stands, also when it had to go to the other side.
- `data-highlighted`: the arrow keys or the mouse are on it.
- `--anchor-width`: the width of what it stands next to.
