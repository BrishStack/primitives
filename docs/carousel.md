# Carousel

Slides shown one at a time.

```tsx
<Carousel.Root aria-label="Photos">
  <Carousel.Previous aria-label="Previous">‹</Carousel.Previous>
  <Carousel.Viewport aria-label="Slides">
    <Carousel.Slide>...</Carousel.Slide>
  </Carousel.Viewport>
  <Carousel.Next aria-label="Next">›</Carousel.Next>
</Carousel.Root>
```

It scrolls with the browser's own swiping and snapping, and respects reduced motion. It does not play on its own. `loop` joins the ends for the buttons. Slides are named "1 / 3"; `aria-label` overrides.

`<Carousel.Dots />` holds one `span` for each slide, with `data-state="active"` on the current one. To show a part of the slides beside it, give the viewport the same `padding-inline` and `scroll-padding-inline`.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space on Previous or Next | moves one slide |
| arrows on the focused viewport | scrolls, as the browser does |

A previous or next button with nowhere to go is marked `aria-disabled` and `data-disabled` rather than `disabled`, so it keeps the focus. Style it with `[data-disabled]`.
