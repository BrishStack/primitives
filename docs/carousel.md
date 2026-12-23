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
