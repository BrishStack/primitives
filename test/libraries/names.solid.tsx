/** @jsxImportSource @solidjs/web */
import { createSignal, For } from 'solid-js';
import { Tabs } from '../../src/libraries/solid/index.js';

export function Names() {
  const [names, setNames] = createSignal(['a', 'b']);
  return (
    <>
      <button type="button" id="change" onClick={() => setNames(['x', 'a'])}>
        change
      </button>
      <Tabs.Root defaultValue="a">
        <Tabs.List>
          <For each={names()} keyed={false}>
            {(name) => <Tabs.Trigger value={name()}>{name()}</Tabs.Trigger>}
          </For>
        </Tabs.List>
        <For each={names()} keyed={false}>
          {(name) => <Tabs.Content value={name()}>Panel {name()}</Tabs.Content>}
        </For>
      </Tabs.Root>
    </>
  );
}
