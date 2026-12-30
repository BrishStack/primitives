# Popover

A small floating panel next to what opened it: filters, a share menu, a little form. It is non-modal: the page behind stays usable, and Escape, a press outside or moving focus away closes it.

```tsx live
import { Popover } from '@brishstack/primitives/popover';

export default () => (
  <Popover.Root placement="bottom-start" offset={10}>
    <Popover.Trigger class="btn">Filters</Popover.Trigger>
    <Popover.Content
      aria-label="Filter options"
      class="card z-10 gap-3 overflow-visible p-4"
    >
      <input aria-label="Search" placeholder="Search" class="input" />
      <Popover.Close class="btn">Done</Popover.Close>
      <Popover.Arrow class="size-2.5 rotate-45 bg-surface data-[placement^=bottom]:-top-1.5 data-[placement^=bottom]:border-s data-[placement^=bottom]:border-t data-[placement^=bottom]:border-line data-[placement^=top]:-bottom-1.5 data-[placement^=top]:border-e data-[placement^=top]:border-b data-[placement^=top]:border-line" />
    </Popover.Content>
  </Popover.Root>
);
```

The classes are only an example: the parts have no styles of their own.

## The arrow

`Popover.Arrow` is placed along the edge that faces the button. Which edge that is changes when there is no room, so style it for each `data-placement`, as above. A panel at the `left` or `right` needs its other two edges as well.

## Accessible name

The popover is named by its trigger. Give `Popover.Content` an `aria-label` (or `aria-labelledby`) when the trigger text is not a good name.

## Focus

Opening moves focus to the first tabbable element inside. Closing with Escape or `Close` returns it to the trigger. A press outside does not steal focus from what was pressed.

## Keyboard

| Key | What it does |
| --- | --- |
| Enter, Space | On the trigger: opens or closes it. |
| Tab, Shift+Tab | Moves through the content, and out of it, which closes a non-modal popover. |
| Escape | Closes the top layer only: a popover inside a dialog closes first. |

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Popover.Root` | nothing | Knows whether it is open, and where it stands. |
| `Popover.Trigger` | `button` | Opens and closes it. |
| `Popover.Anchor` | `div` | Positions the popover against this instead of the trigger. |
| `Popover.Content` | `div` | The panel, at the end of the page. |
| `Popover.Arrow` | `span` | A small pointer at the anchor. It is placed along the edge facing the anchor; style that edge with `data-placement`. |
| `Popover.Close` | `button` | Closes it. With only an icon in it, it needs a name. |

## Options

### Popover.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Whether it is open, when you keep that. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first. |
| `onOpenChange` | `(open) => void` |  | Runs each time it should open or close. |
| `modal` | `boolean` | `false` | The page behind cannot be used, as with a Dialog. |
| `closeOnEscape` | `boolean` | `true` | Escape closes it. |
| `closeOnOutsidePress` | `boolean` | `true` | A press outside closes it. |
| `labels` | `{ close }` |  | `close` is the name of a `Popover.Close` without text. |
| `onOpenAutoFocus` | `(event) => void` |  | Runs before the focus moves in. `event.preventDefault()` leaves it where it is. |
| `onCloseAutoFocus` | `(event) => void` |  | Runs before the focus goes back. `event.preventDefault()` leaves it where it is. |
| `onEscapeKeyDown` | `(event) => void` |  | Runs when Escape is pressed. `event.preventDefault()` keeps it open. |
| `onPointerDownOutside` | `(event) => void` |  | Runs on a press outside. `event.preventDefault()` keeps it open. |
| `placement` | `top`, `right`, `bottom`, `left`, each also with `-start` or `-end` | `'bottom'` | Where it stands, seen from the button or the `Anchor`. |
| `offset` | `number` | `0` | The gap to the button, in pixels. |
| `flip` | `boolean` | `true` | Goes to the other side when there is no room. With no room at the left or the right, it goes under or over, unless `shift` is `false`. |
| `shift` | `number` or `false` | `0` | Stays this far from the edge of the window. `false` turns it off. |
| `dir` | `'ltr'`, `'rtl'` | that of the page around it | The direction of the text: `start` and `end` follow it. |
| `arrowSize` | `number` | `10` | The size of the arrow, to place it well. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Popover.Trigger` | `data-state` (`open`, `closed`) | `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls` |
| `Popover.Content` | `data-state` (`open`, `closed`), `data-placement`, `--anchor-width` | `role="dialog"`, `aria-modal`, `aria-labelledby`, `aria-describedby`, `aria-label` |
| `Popover.Arrow` | `data-placement` | `aria-hidden` |
| `Popover.Close` |  | `aria-label` |

- `data-placement`: where it really stands, also when it had to go to the other side.
- `--anchor-width`: the width of what it stands next to.
