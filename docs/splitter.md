# Splitter

Two panels with a divider to drag, such as a list and what is chosen in it.

```tsx live
import { Splitter } from '@brishstack/primitives/splitter';

export default () => (
  <Splitter.Root
    defaultSize={30}
    min={15}
    max={70}
    step={5}
    class="h-36 w-full max-w-md border border-line"
  >
    <Splitter.Panel class="p-3">List</Splitter.Panel>
    <Splitter.Handle
      aria-label="Resize list"
      class="w-3 cursor-col-resize touch-none bg-line"
    />
    <Splitter.Panel class="p-3">Detail</Splitter.Panel>
  </Splitter.Root>
);
```

The classes are only an example: the parts have no height or colour of their own.

Give the handle a width in your CSS, and `touch-action: none` so that touch can drag it. `min` and `max` are 0 and 100, and `step` is 1, when left out. `orientation="vertical"` puts one panel above the other. `createSplitter()` holds the size in percent. The first panel on the page is the one `size` applies to.

A panel whose content does not fit scrolls, and only then Tab stops at it, so that it can be scrolled without a mouse.

## Keys

| Key | Does |
| --- | --- |
| Tab | reaches the handle, and a panel that scrolls |
| arrows along the split | moves the handle by `step` |
| Home, End | the limits |
| Enter | takes the first panel to `min`, and back |

Left and Right swap in right-to-left.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Splitter.Root` | `div` | Holds the state. |
| `Splitter.Panel` | `div` | The first panel takes its share; the second takes the rest. While one scrolls, Tab stops at it. |
| `Splitter.Handle` | `div` | The divider. Name it with `aria-label`. |

## Options

### Splitter.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `size` | `number` |  | The share of the first panel, in percent, when you keep it. |
| `defaultSize` | `number` | `50` | The share of the first panel at first. |
| `onSizeChange` | `(size) => void` |  | Runs with the new share. |
| `min` | `number` | `0` | The smallest share of the first panel. |
| `max` | `number` | `100` | The largest share of the first panel. |
| `step` | `number` | `1` | How much one press of an arrow changes. |
| `orientation` | `'horizontal'`, `'vertical'` | `'horizontal'` | `horizontal` puts the panels side by side. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Splitter.Root` | `data-orientation` (`horizontal`, `vertical`) |  |
| `Splitter.Handle` |  | `role="separator"`, `aria-orientation` (`horizontal`, `vertical`), `aria-controls`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` |
