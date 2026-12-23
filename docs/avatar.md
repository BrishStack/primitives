# Avatar

A picture of someone, with a fallback for when it is missing.

```tsx
<Avatar.Root>
  <Avatar.Image src={user.photo} alt={user.name} />
  <Avatar.Fallback>AL</Avatar.Fallback>
</Avatar.Root>
```

The image is hidden until it has loaded; if it fails, the fallback stays. Give the fallback `aria-label` if its text does not name the person.

## Keys

None: it takes no focus.
