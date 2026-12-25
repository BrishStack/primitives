# Command

A list of actions narrowed by typing, so that people find what an app can do without its menus.

```tsx live height=320
import { signal } from '@brishstack/js';
import { Command } from '@brishstack/primitives/command';

const item = 'rounded-row px-3 py-1.5 data-highlighted:bg-soft';

export default () => {
  const [last, setLast] = signal('nothing');

  return (
    <div class="grid w-full max-w-xs gap-3">
      <Command.Root label="Commands" class="card p-1.5">
        <Command.Input placeholder="Type a command" class="input" />
        <Command.List class="pt-1.5">
          <Command.Group
            heading="File"
            class="[&>[data-command-heading]]:px-3 [&>[data-command-heading]]:text-quiet"
          >
            <Command.Item
              value="new"
              keywords={['create']}
              onSelect={setLast}
              class={item}
            >
              New file
            </Command.Item>
            <Command.Item value="open" onSelect={setLast} class={item}>
              Open file
            </Command.Item>
            <Command.Item value="print" onSelect={setLast} class={item}>
              Print
            </Command.Item>
          </Command.Group>
        </Command.List>
        <Command.Empty class="px-3">No results</Command.Empty>
      </Command.Root>
      <p role="status">Chosen: {last()}</p>
    </div>
  );
};
```

The classes are only an example: the parts have no styles of their own.

Focus stays in the input; Up and Down move the highlight, Enter runs it. Items match their text, value and keywords; `filter` replaces that. If your app narrows the list itself, pass `filter={() => true}`; `Empty` still shows once something is typed and no item is left. Put it in a `Dialog` for a command palette.

## Keys

| Key | Does |
| --- | --- |
| Up, Down | moves the highlight |
| Enter | runs the highlighted item |
