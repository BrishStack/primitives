/** @jsxImportSource preact */
// Written by `npm run preact` from `test/libraries/demo.react.tsx`. Change that one.
import { StrictMode, useState } from 'preact/compat';
import { createRoot } from 'preact/compat/client';
import { Combobox, Dialog, DirectionProvider, Select, Tabs } from '../../src/libraries/preact/index.js';
import type { Asked, Start } from './behaviour.js';

const COUNTRIES = ['France', 'Germany', 'Japan'];

function Demo({ asked }: { asked: Asked }) {
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);
  const [count, setCount] = useState(0);
  const [text, setText] = useState('');
  const [size, setSize] = useState('');
  const [owned, setOwned] = useState('abcd');
  return (
    <main>
      <button type="button" id="count" onClick={() => setCount(count + 1)}>
        {count}
      </button>
      {!gone && (
        <Dialog.Root>
          <Dialog.Trigger id="open">Open</Dialog.Trigger>
          <Dialog.Overlay className="overlay" />
          <Dialog.Content className="fade" id="mine" data-testid="dialog">
            <Dialog.Title>Hello</Dialog.Title>
            <Dialog.Description>About it</Dialog.Description>
            <input id="first" aria-label="first" />
            <Combobox.Root>
              <Combobox.Input id="inner" aria-label="inner" />
              <Combobox.Content>
                <Combobox.Item value="x">X</Combobox.Item>
              </Combobox.Content>
            </Combobox.Root>
            <Dialog.Close id="close">Close</Dialog.Close>
            <button type="button" id="gone" onClick={() => setGone(true)}>
              gone
            </button>
          </Dialog.Content>
        </Dialog.Root>
      )}
      <Dialog.Root
        open={open}
        onOpenChange={(next) => {
          asked.open.push(next);
          if (!asked.refuse) setOpen(next);
        }}
      >
        <Dialog.Trigger id="owned-open">Owned</Dialog.Trigger>
        <Dialog.Content data-testid="owned">
          <Dialog.Title>Owned</Dialog.Title>
          <button type="button">b</button>
        </Dialog.Content>
      </Dialog.Root>
      <Dialog.Root>
        <Dialog.Trigger id="stopped" onClick={(event) => event.preventDefault()}>
          Stopped
        </Dialog.Trigger>
        <Dialog.Content data-testid="never">
          <Dialog.Title>Never</Dialog.Title>
        </Dialog.Content>
      </Dialog.Root>
      <Tabs.Root defaultValue="a" className="tabs">
        <Tabs.List aria-label="tabs">
          <Tabs.Trigger value="a">A</Tabs.Trigger>
          <Tabs.Trigger value="b" disabled={count > 0}>
            B
          </Tabs.Trigger>
          <Tabs.Trigger value="c">C</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="a">Panel A</Tabs.Content>
        <Tabs.Content value="b">Panel B</Tabs.Content>
        <Tabs.Content value="c">Panel C</Tabs.Content>
      </Tabs.Root>
      <form id="form">
        <Select.Root name="size" defaultValue="m" onValueChange={setSize}>
          <Select.Trigger id="size" aria-label="Size">
            <Select.Value placeholder="Pick" />
          </Select.Trigger>
          <Select.Content>
            <Select.Item value="s">Small</Select.Item>
            <Select.Item value="m">Medium</Select.Item>
            <Select.Item value="l">Large</Select.Item>
            <Select.Item value="x" disabled>
              Extra
            </Select.Item>
          </Select.Content>
        </Select.Root>
      </form>
      <output id="chosen">{size}</output>
      <Combobox.Root onInputValueChange={setText}>
        <Combobox.Input id="country" aria-label="Country" />
        <Combobox.Content>
          {COUNTRIES.filter((each) => each.toLowerCase().startsWith(text.toLowerCase())).map((each) => (
            <Combobox.Item key={each} value={each}>
              {each}
            </Combobox.Item>
          ))}
        </Combobox.Content>
      </Combobox.Root>
      <Combobox.Root inputValue={owned} onInputValueChange={(next) => !next.includes('!') && setOwned(next)}>
        <Combobox.Input id="text" aria-label="Text" />
      </Combobox.Root>
      <DirectionProvider dir="rtl">
        <Dialog.Root>
          <Dialog.Trigger id="rtl">RTL</Dialog.Trigger>
          <Dialog.Content data-testid="rtl">
            <Dialog.Title>R</Dialog.Title>
          </Dialog.Content>
        </Dialog.Root>
      </DirectionProvider>
    </main>
  );
}

export const start: Start = (host, asked) => {
  const root = createRoot(host);
  root.render(
    <StrictMode>
      <Demo asked={asked} />
    </StrictMode>,
  );
  return () => root.unmount();
};
