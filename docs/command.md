# Command

A list of actions narrowed by typing.

```tsx
<Command.Root label="Commands">
  <Command.Input />
  <Command.List>
    <Command.Group heading="File">
      <Command.Item value="new" keywords={['create']} onSelect={run}>New file</Command.Item>
    </Command.Group>
  </Command.List>
  <Command.Empty>No results</Command.Empty>
</Command.Root>
```

Focus stays in the input; Up and Down move the highlight, Enter runs it. Items match their text, value and keywords; `filter` replaces that. Put it in a `Dialog` for a command palette.
