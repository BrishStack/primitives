# Avatar

A picture of someone, with a fallback for when it is missing, such as their initials.

```tsx live
import { Avatar } from '@brishstack/primitives/avatar';

const person: { name: string; photo?: string } = { name: 'Ada Lovelace' };

export default () => (
  <Avatar.Root class="avatar">
    <Avatar.Image src={person.photo} alt={person.name} />
    <Avatar.Fallback role="img" aria-label={person.name}>
      AL
    </Avatar.Fallback>
  </Avatar.Root>
);
```

This person has no `photo`, so the fallback shows. The class is only an example: the parts have no styles of their own.

The image is hidden until it has loaded; if it fails, the fallback stays. Give the fallback `aria-label` if its text does not name the person.

## Keys

None: it takes no focus.

<!-- Written by `npm run guides`. Change `scripts/words.mjs`, or the comments in the source. -->

## Parts

| Part | Draws | What it is |
| --- | --- | --- |
| `Avatar.Root` | `span` | Knows whether the picture has loaded. |
| `Avatar.Image` | `img` | Shown once it has loaded. Give it `alt`. |
| `Avatar.Fallback` | `span` | Shown while the image loads, and if it fails. |

## Options

A part that draws an element takes all that the element takes, such as `class`, `id` and `onClick`. With `as` or `render` it draws [another element](dialog.md#another-element).

## Attributes

The parts set these. You style with the first, and screen readers read the second.

| Part | For your styles | For screen readers |
| --- | --- | --- |
| `Avatar.Root` | `data-state` (`error`, `loaded`, `loading`) |  |
