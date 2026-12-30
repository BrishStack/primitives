# TagsInput

A field for several short values that people make up themselves, each shown as a tag.

```tsx live
import { TagsInput } from '@brishstack/primitives/tags-input';

export default () => (
  <TagsInput.Root
    defaultValue={['tea', 'milk']}
    labels={{ remove: (tag) => `Remove ${tag}` }}
    max={5}
    name="tag"
    class="flex w-full max-w-sm flex-wrap gap-2"
  >
    <TagsInput.List>
      {(tag) => (
        <TagsInput.Item value={tag} class="rounded-control bg-soft px-3 py-1.5">
          {tag} <TagsInput.Remove class="px-1">×</TagsInput.Remove>
        </TagsInput.Item>
      )}
    </TagsInput.List>
    <TagsInput.Input aria-label="Tags" class="input" />
  </TagsInput.Root>
);
```

The classes are only an example: the parts have no styles of their own.

Enter or `delimiter` (`,`) adds a tag, Backspace in the empty field removes the last, pasted text is split, and a tag is not added twice. What finds no room at `max`, typed or pasted, stays in the field. Give `labels.remove` so each remove button has a name.

## Keys

| Key | Does |
| --- | --- |
| Enter, or the delimiter | adds the tag |
| Backspace in the empty field | removes the last tag |
| Enter, Space on a remove button | removes that tag |

With `name` and `required`, the form is not sent while there is no tag.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `TagsInput.Root` | `div` | Holds the state. |
| `TagsInput.List` | nothing | The tags, one item for each value. |
| `TagsInput.Item` | `span` | One tag. |
| `TagsInput.Remove` | `button` | The button that takes its tag away. |
| `TagsInput.Input` | `input` | Where tags are typed. Name it with `aria-label` or a label. |

## Options

### TagsInput.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string[]` |  | The list of tags, when you keep it. |
| `defaultValue` | `string[]` | `[]` | The tags at first. |
| `onValueChange` | `(value) => void` |  | Runs with the new value, each time it should change. |
| `max` | `number` | no limit | How many tags there can be. |
| `delimiter` | `string` | `','` | Typing or pasting this ends a tag. |
| `disabled` | `boolean` | `false` | It cannot be used. |
| `name` | `string` |  | Its name in a form. Without one, a form does not get it. |
| `required` | `boolean` | `false` | A form is not sent while it is empty. |
| `labels` | `{ remove }` |  | `remove(value)` gives the name of the button that takes a tag away. |

### TagsInput.List

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `children` | `(value) => elements` | needed | Draws one tag. It gets the text. |

### TagsInput.Item

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | The text of the tag. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `TagsInput.Root` | `data-disabled` |  |
| `TagsInput.Item` | `data-value` |  |
| `TagsInput.Remove` |  | `aria-label` |

- `data-value`: its value.
