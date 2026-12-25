# Tabs

Several panels in one place, of which one shows at a time. To go to another page, use links.

```tsx live
import { Tabs } from '@brishstack/primitives/tabs';

const tab =
  'border-b-2 border-transparent px-4 py-2 data-[state=active]:border-primary data-[state=active]:font-semibold';

export default () => (
  <Tabs.Root defaultValue="account" class="w-full max-w-sm">
    <Tabs.List aria-label="Settings" class="border-b border-line">
      <Tabs.Trigger value="account" class={tab}>
        Account
      </Tabs.Trigger>
      <Tabs.Trigger value="security" class={tab}>
        Security
      </Tabs.Trigger>
      <Tabs.Trigger value="letters" class={tab}>
        Letters
      </Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="account" class="p-4">
      Your name and your address.
    </Tabs.Content>
    <Tabs.Content value="security" class="p-4">
      Your password was changed in June.
    </Tabs.Content>
    <Tabs.Content value="letters" class="p-4">
      We write once a month.
    </Tabs.Content>
  </Tabs.Root>
);
```

The classes are only an example: the parts have no styles of their own.

Set `defaultValue`: without it no panel shows at first. Arrows move between tabs (swapped in right-to-left, Up and Down when `orientation="vertical"`), Home and End jump. `activationMode="automatic"` (default) selects as focus moves; `"manual"` waits for Enter or Space. Only the selected panel is in the page. Name `List` with `aria-label`.

## Keys

| Key | Does |
| --- | --- |
| arrows along the list | moves between tabs |
| Home, End | first or last |
| Enter, Space | selects, with `activationMode="manual"` |
| Tab | into the panel |

Left and Right swap in right-to-left.
