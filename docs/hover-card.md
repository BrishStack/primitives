# HoverCard

A preview of where a link leads, such as a person's profile, on hover or focus.

```tsx live
import { HoverCard } from '@brishstack/primitives/hover-card';

export default () => (
  <p>
    Written by{' '}
    <HoverCard.Root openDelay={300} offset={6}>
      <HoverCard.Trigger href="#ada" class="link">
        Ada
      </HoverCard.Trigger>
      <HoverCard.Content class="card z-10 p-3">
        Mathematician. Joined 2024.
      </HoverCard.Content>
    </HoverCard.Root>
  </p>
);
```

The classes are only an example: the parts have no styles of their own.

It is for extra, sighted-user convenience: touch users do not get it and it is not announced, so keep everything in it available on the linked page. Escape closes it.

It opens after `openDelay` (700 ms) and closes `closeDelay` (300 ms) after the pointer has left. Keyboard focus opens it at once. `placement` (`bottom`) and `offset` (0) are those of [Popover](popover.md).

## Keys

| Key | Does |
| --- | --- |
| Tab to the trigger | opens it |
| Escape | closes it |

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `HoverCard.Root` | nothing | Opens and closes it, after a moment. |
| `HoverCard.Trigger` | `a` | The link that has a preview. |
| `HoverCard.Content` | `div` | A preview for sighted users. Everything in it must also be reachable by following the trigger. |

## Options

### HoverCard.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Whether it is open, when you keep that. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first. |
| `onOpenChange` | `(open) => void` |  | Runs each time it should open or close. |
| `openDelay` | `number` | `700` | How long the mouse must rest on it before it opens, in milliseconds. |
| `closeDelay` | `number` | `300` | How long it stays after the mouse has left, in milliseconds. |
| `placement` | `top`, `right`, `bottom`, `left`, each also with `-start` or `-end` | `'bottom'` | Where it stands, seen from the link. |
| `offset` | `number` | `0` | The gap to the link, in pixels. |
| `disabled` | `boolean` | `false` | It never opens. |
| `dir` | `'ltr'`, `'rtl'` | that of the page around it | The direction of the text: `start` and `end` follow it. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `HoverCard.Trigger` | `data-state` (`open`, `closed`) |  |
| `HoverCard.Content` | `data-hover-card`, `data-state` (`open`, `closed`), `data-placement`, `--anchor-width` |  |

- `data-placement`: where it really stands, also when it had to go to the other side.
- `--anchor-width`: the width of what it stands next to.
