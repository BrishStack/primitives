# Tabs

Several panels in one place, of which one shows at a time. To go to another page, use links.

```tsx live
import { Tabs } from '@brishstack/primitives/tabs';

const tab =
  'border-b-2 border-transparent px-4 py-2 data-[state=active]:border-primary data-[state=active]:font-semibold';

export default () => (
  <Tabs.Root defaultValue="account" class="w-full max-w-sm">
    <Tabs.List aria-label="Settings" class="border-b border-line">
      <Tabs.Trigger value="account" class={tab}>
        Account
      </Tabs.Trigger>
      <Tabs.Trigger value="security" class={tab}>
        Security
      </Tabs.Trigger>
      <Tabs.Trigger value="letters" class={tab}>
        Letters
      </Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="account" class="p-4">
      Your name and your address.
    </Tabs.Content>
    <Tabs.Content value="security" class="p-4">
      Your password was changed in June.
    </Tabs.Content>
    <Tabs.Content value="letters" class="p-4">
      We write once a month.
    </Tabs.Content>
  </Tabs.Root>
);
```

The classes are only an example: the parts have no styles of their own.

Set `defaultValue`: without it no panel shows at first. Arrows move between tabs (swapped in right-to-left, Up and Down when `orientation="vertical"`), Home and End jump. `activationMode="automatic"` (default) selects as focus moves; `"manual"` waits for Enter or Space. Only the selected panel is in the page. Name `List` with `aria-label`.

## Keys

| Key | Does |
| --- | --- |
| arrows along the list | moves between tabs |
| Home, End | first or last |
| Enter, Space | selects, with `activationMode="manual"` |
| Tab | into the panel |

Left and Right swap in right-to-left.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Tabs.Root` | `div` | Holds the state. |
| `Tabs.List` | `div` | The row (or column) of tabs. Name it with `aria-label`. |
| `Tabs.Trigger` | `button` | A tab. |
| `Tabs.Content` | `div` | A panel. It is in the page only while its tab is selected. |

## Options

### Tabs.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` |  | What is chosen, when you keep it. |
| `defaultValue` | `string` | nothing | The tab that is chosen at first. Without it no panel shows. |
| `onValueChange` | `(value) => void` |  | Runs with the new value, each time it should change. |
| `orientation` | `'horizontal'`, `'vertical'` | `'horizontal'` | Which way it runs. The arrow keys follow. |
| `activationMode` | `'automatic'`, `'manual'` | `'automatic'` | `automatic` shows a panel as the focus reaches its tab. `manual` waits for Enter or Space. |

### Tabs.Trigger

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | Which `Content` it shows: the one with the same `value`. |

### Tabs.Content

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `value` | `string` | needed | Which `Trigger` shows it. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Tabs.Root` | `data-orientation` (`horizontal`, `vertical`) |  |
| `Tabs.List` | `data-orientation` (`horizontal`, `vertical`) | `role="tablist"`, `aria-orientation` (`horizontal`, `vertical`) |
| `Tabs.Trigger` | `data-disabled`, `data-state` (`active`, `inactive`) | `role="tab"`, `aria-selected`, `aria-controls` |
| `Tabs.Content` | `data-state` | `role="tabpanel"`, `aria-labelledby` |
