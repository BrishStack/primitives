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
