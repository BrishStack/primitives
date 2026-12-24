# TagsInput

Short values typed one after another.

```tsx
<TagsInput.Root labels={{ remove: (tag) => `Remove ${tag}` }} max={5} name="tag">
  <TagsInput.List>
    {(tag) => (
      <TagsInput.Item value={tag}>
        {tag} <TagsInput.Remove>×</TagsInput.Remove>
      </TagsInput.Item>
    )}
  </TagsInput.List>
  <TagsInput.Input aria-label="Tags" />
</TagsInput.Root>
```

Enter or `delimiter` (`,`) adds a tag, Backspace in the empty field removes the last, pasted text is split, and a tag is not added twice. When the list is at `max`, what you typed stays in the field. Give `labels.remove` so each remove button has a name.

## Keys

| Key | Does |
| --- | --- |
| Enter, or the delimiter | adds the tag |
| Backspace in the empty field | removes the last tag |
| Enter, Space on a remove button | removes that tag |

With `name` and `required`, the form is not sent while there is no tag.
