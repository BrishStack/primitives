# Collapsible

One section that shows and hides, for details that few people need. For several of them, use an [Accordion](accordion.md).

```tsx live
import { Collapsible } from '@brishstack/primitives/collapsible';

export default () => (
  <Collapsible.Root class="w-full max-w-xs">
    <Collapsible.Trigger class="btn">Delivery details</Collapsible.Trigger>
    <Collapsible.Content class="pt-3">
      Between 9 and 12. Someone must be at home.
    </Collapsible.Content>
  </Collapsible.Root>
);
```

The classes are only an example: the parts have no styles of their own.

`Content` is removed when closed, after its exit animation. It sets `--bs-collapsible-content-height` for animating height. Margins on its first and last child count towards that height once the content clips, so put spacing inside as padding. Attributes: `aria-expanded`, `aria-controls`, `data-state`.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space | shows or hides |

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Collapsible.Root` | `div` | Holds the state. |
| `Collapsible.Trigger` | `button` | Opens and closes it. |
| `Collapsible.Content` | `div` | What shows and hides. |

## Options

### Collapsible.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Whether it is open, when you keep that. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first. |
| `onOpenChange` | `(open) => void` |  | Runs each time it should open or close. |
| `disabled` | `boolean` | `false` | It cannot be used. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Collapsible.Root` | `data-state` (`open`, `closed`), `data-disabled` |  |
| `Collapsible.Trigger` | `data-state` (`open`, `closed`), `data-disabled` | `aria-expanded`, `aria-controls` |
| `Collapsible.Content` | `data-state` (`open`, `closed`), `data-disabled`, `--bs-collapsible-content-height` |  |

- `--bs-collapsible-content-height`: the full height, to move from and to.
