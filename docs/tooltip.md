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

## Behaviour

- It describes, it does not name: an icon button still needs its own `aria-label`.
- Opens at once on keyboard focus; a mouse click does not open it.
- Closes on pointer leave, blur, Escape, and a press on the trigger (and stays closed until the pointer leaves).
- Hovering the content keeps it open (WCAG 1.4.13: the content can be hovered and dismissed).
- Escape closes the tooltip first, not a dialog underneath. It does not block presses outside.

## Keys

| Key | Does |
| --- | --- |
| Tab to the trigger | shows it |
| Escape | hides it |

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Tooltip.Provider` | nothing | You can leave it out. Its tooltips share their delays: after one closes, the next opens at once. |
| `Tooltip.Root` | nothing | Opens and closes it, after a moment. |
| `Tooltip.Trigger` | `button` | What the text is about. |
| `Tooltip.Content` | `div` | The text, at the end of the page. |

## Options

### Tooltip.Provider

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `openDelay` | `number` | `700` | As on `Root`, for all inside. |
| `closeDelay` | `number` | `300` | As on `Root`, for all inside. |
| `skipDelay` | `number` | `300` | After one closes, the next opens at once within this time, in milliseconds. |

### Tooltip.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` |  | Whether it is open, when you keep that. |
| `defaultOpen` | `boolean` | `false` | Whether it is open at first. |
| `onOpenChange` | `(open) => void` |  | Runs each time it should open or close. |
| `openDelay` | `number` | `700` | How long the mouse must rest on it before it opens, in milliseconds. |
| `closeDelay` | `number` | `300` | How long it stays after the mouse has left, in milliseconds. |
| `placement` | `top`, `right`, `bottom`, `left`, each also with `-start` or `-end` | `'top'` | Where it stands, seen from the trigger. |
| `offset` | `number` | `0` | The gap to the trigger, in pixels. |
| `disabled` | `boolean` | `false` | It never opens. |
| `dir` | `'ltr'`, `'rtl'` | that of the page around it | The direction of the text: `start` and `end` follow it. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Tooltip.Trigger` | `data-state` (`open`, `closed`) | `aria-describedby` |
| `Tooltip.Content` | `data-state` (`open`, `closed`), `data-placement`, `--anchor-width` | `role="tooltip"` |

- `data-placement`: where it really stands, also when it had to go to the other side.
- `--anchor-width`: the width of what it stands next to.
