# Accordion

A stack of headings that each show and hide a section, such as questions with their answers.

```tsx live height=290
import { Accordion } from '@brishstack/primitives/accordion';

const trigger = 'w-full py-3 text-start font-semibold';

export default () => (
  <Accordion.Root
    type="single"
    collapsible
    defaultValue="shipping"
    class="w-full max-w-sm"
  >
    <Accordion.Item value="shipping" class="border-b border-line">
      <Accordion.Header as="h2">
        <Accordion.Trigger class={trigger}>
          How long does shipping take?
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content class="pb-3">Two to four days.</Accordion.Content>
    </Accordion.Item>
    <Accordion.Item value="returns" class="border-b border-line">
      <Accordion.Header as="h2">
        <Accordion.Trigger class={trigger}>
          Can I send it back?
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content class="pb-3">Yes, within 30 days.</Accordion.Content>
    </Accordion.Item>
  </Accordion.Root>
);
```

The classes are only an example: the parts have no styles of their own.

`type="single"` (default) keeps one open, and `collapsible` lets it close; `type="multiple"` allows any number (`value` is then a list). `Header` is an `h3`; change it with `as`. Keyboard: Up, Down, Home, End between headers; Space or Enter to toggle. The content is a `region` named by its trigger.

## Keys

| Key | Does |
| --- | --- |
| Up, Down | previous or next header |
| Home, End | first or last header |
| Enter, Space | shows or hides |
