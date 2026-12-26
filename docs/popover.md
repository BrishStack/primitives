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

## Parts

| Part | Renders | What it does |
| --- | --- | --- |
| `Popover.Root` | nothing | Owns the state and the placement. |
| `Popover.Trigger` | `button` | Toggles it. |
| `Popover.Anchor` | `div` | Optional: place the popover against this, not the trigger. |
| `Popover.Content` | `div` | The panel, in the page body, with `role="dialog"`. |
| `Popover.Arrow` | `span` | Optional pointer, placed along the edge that faces the anchor. Style it for each `data-placement`: a `left` or `right` popover can need `top` and `bottom` too. |
| `Popover.Close` | `button` | Closes it. |

Every part accepts `as` and `render`.

## Options

Everything [Dialog](dialog.md) takes (`open`, `defaultOpen`, `onOpenChange`, `closeOnEscape`, `closeOnOutsidePress`, the focus and dismiss callbacks, `labels`), and:

| Option | Default | Meaning |
| --- | --- | --- |
| `modal` | `false` | `true` traps focus, locks scroll and hides the page, as a Dialog does. |
| `placement` | `'bottom'` | `top`, `right`, `bottom`, `left`, each also `-start` or `-end`. |
| `offset` | `0` | The gap to the anchor. |
| `flip` | `true` | Switch to the other side when there is no room. With room at neither `left` nor `right`, it goes under or over the anchor, unless `shift` is `false`. |
| `shift` | `0` | Keep this far from the viewport edge. `false` is off. |
| `dir` | the anchor's | `start` and `end` swap in right-to-left. |
| `arrowSize` | `10` | The arrow's size, to place it. |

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

## Attributes it sets

| Part | Attributes |
| --- | --- |
| Trigger | `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`, `data-state` |
| Content | `role="dialog"`, `data-state`, `data-placement`, and its position as inline style, with `--anchor-width`: the width of what it is next to |
| Arrow | `data-placement`, `aria-hidden`; its `left` or `top` as inline style. Give it `position` on the other axis in CSS. |
