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
