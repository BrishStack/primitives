# Movement

Let a part come and go softly. You write only CSS: the parts wait until it has ended.

```tsx live
import { Dialog } from '@brishstack/primitives/dialog';

export default () => (
  <Dialog.Root>
    <Dialog.Trigger class="btn btn-primary">Send the order</Dialog.Trigger>
    <Dialog.Overlay class="fixed inset-0 z-10 bg-black/50 transition duration-200 data-[state=closed]:opacity-0 starting:opacity-0" />
    <Dialog.Content class="card card-body fixed inset-0 z-10 m-auto h-fit w-80 transition duration-200 data-[state=closed]:translate-y-4 data-[state=closed]:opacity-0 starting:translate-y-4 starting:opacity-0">
      <Dialog.Title class="card-title">Send it now?</Dialog.Title>
      <Dialog.Close class="btn btn-primary">Send</Dialog.Close>
    </Dialog.Content>
  </Dialog.Root>
);
```

## In and out

An open part has `data-state="open"`. When it closes, that becomes `closed`, and the element stays on the page until its movement is over. In your own CSS:

```css
.window {
  transition: opacity 200ms, translate 200ms;
}

/* From where it comes */
@starting-style {
  .window {
    opacity: 0;
    translate: 0 1rem;
  }
}

/* Where it goes */
.window[data-state="closed"] {
  opacity: 0;
  translate: 0 1rem;
}
```

An animation does it as well, one for each state:

```css
.window[data-state="open"] {
  animation: in 200ms ease-out;
}
.window[data-state="closed"] {
  animation: out 150ms ease-in;
}
```

Without either of them the element goes at once. An animation that repeats forever is not waited for.

## Something that grows

`Collapsible.Content` and `Accordion.Content` know their full height, and tell it to your CSS:

```tsx live
import { Collapsible } from '@brishstack/primitives/collapsible';

const body =
  'h-(--bs-collapsible-content-height) overflow-hidden transition-all duration-300 data-[state=closed]:h-0 data-[state=closed]:opacity-0';

export default () => (
  <Collapsible.Root defaultOpen class="w-64">
    <Collapsible.Trigger class="btn">About Assam</Collapsible.Trigger>
    <Collapsible.Content class={body}>
      <p class="pt-3">
        It grows in the north east of India, close to sea level, where it rains
        a lot.
      </p>
    </Collapsible.Content>
  </Collapsible.Root>
);
```

Put the space inside the content, as with `pt-3` here. Padding on the moving element itself stays when its height is `0`.

## From the side it stands on

A panel can stand under its button, or over it when there is no room. `data-placement` says where it is, so it can always come from there:

```tsx live
import { Popover } from '@brishstack/primitives/popover';

const panel =
  'card z-10 w-56 p-4 transition duration-200 data-[state=closed]:scale-95 data-[state=closed]:opacity-0 starting:scale-95 starting:opacity-0 data-[placement^=bottom]:origin-top data-[placement^=top]:origin-bottom';

export default () => (
  <Popover.Root offset={8}>
    <Popover.Trigger class="btn">Which tea?</Popover.Trigger>
    <Popover.Content class={panel}>
      Assam for the morning, and Darjeeling for the afternoon.
    </Popover.Content>
  </Popover.Root>
);
```

Move it with `translate`, `scale` or `opacity`. Its `left` and `top` belong to the part, which sets them to place it.

## What does not wait

`Select.Content` and `Combobox.Content` stay on the page all the time, `hidden` while they are closed. So they can come softly, and they go at once. The same is true of what is there only in one state: the ticks of a Checkbox, the panels of Tabs and NavigationMenu, and a message of Toast.

To keep something of your own until it has gone, use [Presence](presence.md).

## For people who want it still

Some people get dizzy from movement, and tell their system so. Ask for that in one place:

```css
@media (prefers-reduced-motion: reduce) {
  .window {
    transition: none;
    animation: none;
  }
}
```

With classes, write `motion-reduce:transition-none`.
