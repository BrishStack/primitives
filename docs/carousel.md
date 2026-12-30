# Carousel

Slides shown one at a time, to swipe or step through, such as the photos of a product.

```tsx live height=230
import { Carousel } from '@brishstack/primitives/carousel';

const slide = 'bg-soft p-12 text-center';

export default () => (
  <Carousel.Root aria-label="Teas" class="grid w-full max-w-sm gap-3">
    <Carousel.Viewport aria-label="Slides">
      <Carousel.Slide class={slide}>Assam</Carousel.Slide>
      <Carousel.Slide class={slide}>Darjeeling</Carousel.Slide>
      <Carousel.Slide class={slide}>Uji</Carousel.Slide>
    </Carousel.Viewport>
    <div class="flex items-center justify-between">
      <Carousel.Previous
        aria-label="Previous"
        class="btn data-disabled:opacity-50"
      >
        ‹
      </Carousel.Previous>
      <Carousel.Dots class="flex gap-2 [&>span]:size-2 [&>span]:rounded-full [&>span]:bg-line [&>[data-state=active]]:bg-primary" />
      <Carousel.Next aria-label="Next" class="btn data-disabled:opacity-50">
        ›
      </Carousel.Next>
    </div>
  </Carousel.Root>
);
```

The classes are only an example: the parts have no colours or sizes of their own.

It scrolls with the browser's own swiping and snapping, and respects reduced motion. It does not play on its own. A name on `Viewport` makes it a group. `loop` joins the ends for the buttons. Slides are named "1 / 3"; `aria-label` overrides.

`<Carousel.Dots />` holds one `span` for each slide, with `data-state="active"` on the current one. To show a part of the slides beside it, give the viewport the same `padding-inline` and `scroll-padding-inline`.

## Keys

| Key | Does |
| --- | --- |
| Enter, Space on Previous or Next | moves one slide |
| arrows on the focused viewport | scrolls, as the browser does |

A previous or next button with nowhere to go is marked `aria-disabled` and `data-disabled` rather than `disabled`, so it keeps the focus. Style it with `[data-disabled]`.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Carousel.Root` | `div` | Knows which slide shows. Give it a name with `aria-label`. |
| `Carousel.Viewport` | `div` | The strip of slides that people swipe. |
| `Carousel.Slide` | `div` | One slide. Its name is its number, such as “2 / 5”. |
| `Carousel.Dots` | `div` | One dot for each slide, only for the eye. |
| `Carousel.Previous` | `button` | To the slide before. Give it a name with `aria-label`. |
| `Carousel.Next` | `button` | To the slide after. Give it a name with `aria-label`. |

## Options

### Carousel.Root

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `index` | `number` |  | Which slide shows, from `0`, when you keep it. |
| `defaultIndex` | `number` | `0` | Which slide shows at first. |
| `onIndexChange` | `(index) => void` |  | Runs with the number of the slide that shows. |
| `loop` | `boolean` | `false` | After the last slide comes the first. |
| `locale` | `string` | that of a `DirectionProvider`, or the browser’s | The language of the digits in the name of a slide. |

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

Either the component keeps its state, or you do: [who keeps the state](state.md).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Carousel.Root` |  | `role="region"` |
| `Carousel.Viewport` |  | `role="group"` |
| `Carousel.Slide` | `data-state` (`active`, `inactive`) | `role="group"`, `aria-label` |
| `Carousel.Dots` |  | `aria-hidden` |
| a `span` in it | `data-state` (`active`, `inactive`) |  |
| `Carousel.Previous` | `data-disabled` | `aria-disabled` |
| `Carousel.Next` | `data-disabled` | `aria-disabled` |
