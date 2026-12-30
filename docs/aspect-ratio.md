# AspectRatio

A box that keeps its proportions at any width, for a picture, a video or a map.

```tsx live height=290
import { AspectRatio } from '@brishstack/primitives/aspect-ratio';

export default () => (
  <AspectRatio ratio={16 / 9} class="w-full max-w-sm bg-soft">
    <svg viewBox="0 0 160 90" role="img" aria-label="Hills under the sun">
      <circle cx="120" cy="25" r="10" fill="currentColor" />
      <path d="M0 90 50 35 80 65 110 45 160 90Z" fill="currentColor" />
    </svg>
  </AspectRatio>
);
```

The classes are only an example: the part has no colours or width of its own.

A photo has proportions of its own, so let it fill the box:

```tsx
import { AspectRatio } from '@brishstack/primitives/aspect-ratio';

export const Cover = () => (
  <AspectRatio ratio={16 / 9}>
    <img
      src="/cover.jpg"
      alt=""
      style="width: 100%; height: 100%; object-fit: cover"
    />
  </AspectRatio>
);
```

`ratio` is width divided by height, 1 when left out. It sets the CSS `aspect-ratio` property; the width comes from your layout.

## Keys

None: it takes no focus.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Options

| Option | Takes | Default | What it does |
| --- | --- | --- | --- |
| `ratio` | `number` | `1` | The width divided by the height, such as `16 / 9`. |

It draws `div`, and takes all that this element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).
