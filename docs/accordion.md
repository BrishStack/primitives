# Accordion

A stack of sections that show and hide.

```tsx
<Accordion.Root type="single" collapsible>
  <Accordion.Item value="a">
    <Accordion.Header>
      <Accordion.Trigger>Shipping</Accordion.Trigger>
    </Accordion.Header>
    <Accordion.Content>…</Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
```

`type="single"` (default) keeps one open, and `collapsible` lets it close; `type="multiple"` allows any number (`value` is then a list). `Header` is an `h3`; change it with `as`. Keyboard: Up, Down, Home, End between headers; Space or Enter to toggle. The content is a `region` named by its trigger.

## Keys

| Key | Does |
| --- | --- |
| Up, Down | previous or next header |
| Home, End | first or last header |
| Enter, Space | shows or hides |
