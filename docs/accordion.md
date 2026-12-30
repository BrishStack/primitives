# Accordion

A stack of headings that each show and hide a section, such as questions with their answers.

```tsx live height=290
import { Accordion } from '@brishstack/primitives/accordion';

const trigger = 'w-full py-3 text-start font-semibold';

export default () => (
  <Accordion.Root
    type="single"
    collapsible
    defaultValue="shipping"
    class="w-full max-w-sm"
  >
    <Accordion.Item value="shipping" class="border-b border-line">
      <Accordion.Header as="h2">
        <Accordion.Trigger class={trigger}>
          How long does shipping take?
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content class="pb-3">Two to four days.</Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="returns" class="border-b border-line">
      <Accordion.Header as="h2">
        <Accordion.Trigger class={trigger}>
          Can I send it back?
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content class="pb-3">Yes, within 30 days.</Accordion.Content>
    </Accordion.Item>
  </Accordion.Root>
);
```

The classes are only an example: the parts have no styles of their own.

`type="single"` (default) keeps one open, and `collapsible` lets it close; `type="multiple"` allows any number (`value` is then a list). `Header` is an `h3`; change it with `as`. Keyboard: Up, Down, Home, End between headers; Space or Enter to toggle. The content is a `region` named by its trigger.

## Keys

| Key | Does |
| --- | --- |
| Up, Down | previous or next header |
| Home, End | first or last header |
| Enter, Space | shows or hides |

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Accordion.Root` | `div` | Holds the state. |
| `Accordion.Item` | `div` | One section: its heading and what it hides. |
| `Accordion.Header` | `h3` | The heading around a trigger. Use `as` to set the level the page needs. |
| `Accordion.Trigger` | `button` | The button in the heading. |
| `Accordion.Content` | `div` | What shows and hides. |

## Options

### Accordion.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` or `string[]` |  | The open section, or a list with `multiple`, when you keep it. |
| `defaultValue` | `string` or `string[]` | nothing | The section that is open at first, or a list with `multiple`. |
| `onValueChange` | `(value) => void` |  | Runs with the open section (`''` for none), or the list. |
| `type` | `'multiple'`, `'single'` | `'single'` | Whether one section can be open, or any number. |
| `collapsible` | `boolean` | `false` | With `single`, the open section can be closed too. |
| `disabled` | `boolean` | `false` | It cannot be used. |

### Accordion.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | Its own name in the set. |
| `disabled` | `boolean` | `false` | This section stays as it is. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Accordion.Item` | `data-state` (`open`, `closed`), `data-disabled` |  |
| `Accordion.Trigger` | `data-state` (`open`, `closed`), `data-disabled` | `aria-expanded`, `aria-controls`, `aria-disabled` |
| `Accordion.Content` | `data-state` (`open`, `closed`), `data-disabled`, `--bs-collapsible-content-height` | `role="region"`, `aria-labelledby` |

- `--bs-collapsible-content-height`: the full height, to move from and to.
