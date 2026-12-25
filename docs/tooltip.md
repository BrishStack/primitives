# Tooltip

A short description that appears on hover (mouse and pen, not touch) and on keyboard focus. It takes no focus and holds nothing to act on. For content people interact with, use [Popover](popover.md). On touch screens a tooltip does not appear, so it must never carry information that is needed to use the page.

```tsx live
import { Tooltip } from '@brishstack/primitives/tooltip';

const tip = 'z-10 rounded-control bg-primary px-3 py-1.5 text-on-primary';

export default () => (
  <Tooltip.Provider>
    <Tooltip.Root offset={6}>
      <Tooltip.Trigger class="btn">Save</Tooltip.Trigger>
      <Tooltip.Content class={tip}>Also with Ctrl+S</Tooltip.Content>
    </Tooltip.Root>
    <Tooltip.Root offset={6}>
      <Tooltip.Trigger class="btn">Print</Tooltip.Trigger>
      <Tooltip.Content class={tip}>Also with Ctrl+P</Tooltip.Content>
    </Tooltip.Root>
  </Tooltip.Provider>
);
```

The classes are only an example: the parts have no styles of their own.

## Parts

| Part | Renders | What it does |
| --- | --- | --- |
| `Tooltip.Provider` | nothing | Optional. Shares delays between its tooltips, so that after one closes the next opens at once. |
| `Tooltip.Root` | nothing | Owns the state. |
| `Tooltip.Trigger` | `button` | The element described. |
| `Tooltip.Content` | `div` | The text, in the page body, with `role="tooltip"`. |

`Trigger` and `Content` accept `as` and `render`. The trigger keeps its own `aria-describedby` and adds the tooltip's while it is open. The accessible name of an icon button still needs its own `aria-label`: a tooltip describes, it does not name.

## Options

| `Root` option | Default | Meaning |
| --- | --- | --- |
| `open`, `defaultOpen`, `onOpenChange` | | Controlled and uncontrolled state. |
| `openDelay` | `700` | Hover time before it opens, in ms. |
| `closeDelay` | `300` | Time before it closes after the pointer leaves, so it can be moved onto. |
| `placement` | `'top'` | As in [Popover](popover.md). |
| `offset` | `0` | The gap to the trigger. |
| `disabled` | `false` | It never opens. |
| `dir` | the trigger's | |

`Provider` takes `openDelay`, `closeDelay` and `skipDelay` (`300`).

## Behaviour

- Opens at once on keyboard focus; a mouse click does not open it.
- Closes on pointer leave, blur, Escape, and a press on the trigger (and stays closed until the pointer leaves).
- Hovering the content keeps it open (WCAG 1.4.13: the content can be hovered and dismissed).
- Escape closes the tooltip first, not a dialog underneath. It does not block presses outside.

## Attributes it sets

| Part | Attributes |
| --- | --- |
| Trigger | `aria-describedby` (while open), `data-state` |
| Content | `role="tooltip"`, `id`, `data-state`, `data-placement`, and its position as inline style |

## Keys

| Key | Does |
| --- | --- |
| Tab to the trigger | shows it |
| Escape | hides it |
