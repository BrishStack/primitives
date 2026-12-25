# TagsInput

A field for several short values that people make up themselves, each shown as a tag.

```tsx live
import { TagsInput } from '@brishstack/primitives/tags-input';

export default () => (
  <TagsInput.Root
    defaultValue={['tea', 'milk']}
    labels={{ remove: (tag) => `Remove ${tag}` }}
    max={5}
    name="tag"
    class="flex w-full max-w-sm flex-wrap gap-2"
  >
    <TagsInput.List>
      {(tag) => (
        <TagsInput.Item value={tag} class="rounded-control bg-soft px-3 py-1.5">
          {tag} <TagsInput.Remove class="px-1">×</TagsInput.Remove>
        </TagsInput.Item>
      )}
    </TagsInput.List>
    <TagsInput.Input aria-label="Tags" class="input" />
  </TagsInput.Root>
);
```

The classes are only an example: the parts have no styles of their own.

Enter or `delimiter` (`,`) adds a tag, Backspace in the empty field removes the last, pasted text is split, and a tag is not added twice. When the list is at `max`, Enter leaves what you typed in the field. Give `labels.remove` so each remove button has a name.

## Keys

| Key | Does |
| --- | --- |
| Enter, or the delimiter | adds the tag |
| Backspace in the empty field | removes the last tag |
| Enter, Space on a remove button | removes that tag |

With `name` and `required`, the form is not sent while there is no tag.
