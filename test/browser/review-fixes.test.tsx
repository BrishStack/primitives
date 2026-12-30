import { signal } from '@brishstack/signals';
import { For, Show } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Combobox } from '../../src/libraries/brishstack/combobox/index.js';
import { Dialog } from '../../src/libraries/brishstack/dialog/index.js';
import { DropdownMenu } from '../../src/libraries/brishstack/dropdown-menu/index.js';
import { Listbox } from '../../src/libraries/brishstack/listbox/index.js';
import { RadioGroup } from '../../src/libraries/brishstack/radio-group/index.js';
import { Select } from '../../src/libraries/brishstack/select/index.js';
import { Tabs } from '../../src/libraries/brishstack/tabs/index.js';
import { ToggleGroup } from '../../src/libraries/brishstack/toggle-group/index.js';
import { Toolbar } from '../../src/libraries/brishstack/toolbar/index.js';
import { TreeView } from '../../src/libraries/brishstack/tree-view/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const press = (keys: string) => userEvent.keyboard(keys);
const stops = (selector: string) => all(selector).map((el) => el.tabIndex);

const InDialog = (props: { children: unknown }) => (
  <Dialog.Root defaultOpen>
    <Dialog.Content>
      <Dialog.Title>t</Dialog.Title>
      {props.children as never}
    </Dialog.Content>
  </Dialog.Root>
);

test('a select inside a modal dialog can be chosen from', async () => {
  const onValueChange = vi.fn();
  mount(() => (
    <InDialog>
      <Select.Root onValueChange={onValueChange}>
        <Select.Trigger aria-label="Fruit">
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="apple">Apple</Select.Item>
        </Select.Content>
      </Select.Root>
    </InDialog>
  ));
  $('[role="combobox"]').focus();
  await press('{Enter}');
  expect((document.activeElement as HTMLElement).textContent).toBe('Apple');
  await press('{Enter}');
  expect(onValueChange).toHaveBeenLastCalledWith('apple');
  expect($('[role="dialog"]')).not.toBeNull();
});

test('a combobox inside a modal dialog can be chosen from', async () => {
  const onValueChange = vi.fn();
  mount(() => (
    <InDialog>
      <Combobox.Root onValueChange={onValueChange}>
        <Combobox.Input aria-label="Country" />
        <Combobox.Content>
          <Combobox.Item value="fr">France</Combobox.Item>
        </Combobox.Content>
      </Combobox.Root>
    </InDialog>
  ));
  await userEvent.click($('input'));
  await userEvent.click($('[role="option"]'));
  expect(onValueChange).toHaveBeenLastCalledWith('fr');
});

test('a dropdown menu inside a modal dialog takes focus and runs an item', async () => {
  const onSelect = vi.fn();
  mount(() => (
    <InDialog>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>Menu</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Item onSelect={onSelect}>Rename</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </InDialog>
  ));
  $('[aria-haspopup="menu"]').focus();
  await press('{Enter}');
  expect((document.activeElement as HTMLElement).textContent).toBe('Rename');
  await press('{Enter}');
  expect(onSelect).toHaveBeenCalled();
  expect($('[role="dialog"]')).not.toBeNull();
});

test('a dialog with no trigger gives focus back to where it was', async () => {
  const [open, setOpen] = signal(false);
  mount(() => (
    <>
      <button type="button" id="own" onClick={() => setOpen(true)}>
        open
      </button>
      <Dialog.Root open={open()} onOpenChange={setOpen}>
        <Dialog.Content>
          <Dialog.Title>t</Dialog.Title>
          <input aria-label="x" />
        </Dialog.Content>
      </Dialog.Root>
    </>
  ));
  $('#own').focus();
  await press('{Enter}');
  await press('{Escape}');
  await vi.waitFor(() => expect(document.activeElement).toBe($('#own')));
});

test('a disabled first item does not take the tab stop', () => {
  mount(() => (
    <>
      <Listbox.Root aria-label="l">
        <Listbox.Item value="a" disabled>
          a
        </Listbox.Item>
        <Listbox.Item value="b">b</Listbox.Item>
      </Listbox.Root>
      <RadioGroup.Root aria-label="r" value="">
        <RadioGroup.Item value="a" disabled aria-label="a" />
        <RadioGroup.Item value="b" aria-label="b" />
      </RadioGroup.Root>
      <ToggleGroup.Root aria-label="t">
        <ToggleGroup.Item value="a" disabled>
          a
        </ToggleGroup.Item>
        <ToggleGroup.Item value="b">b</ToggleGroup.Item>
      </ToggleGroup.Root>
      <Tabs.Root value="nothing">
        <Tabs.List aria-label="tabs">
          <Tabs.Trigger value="a">a</Tabs.Trigger>
          <Tabs.Trigger value="b">b</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
    </>
  ));
  expect(stops('[role="option"]')).toEqual([-1, 0]);
  expect(stops('[role="radio"]')).toEqual([-1, 0]);
  expect(stops('[aria-pressed]')).toEqual([-1, 0]);
  expect(stops('[role="tab"]')).toEqual([0, -1]);
});

test('removing the focused item, or enabling one later, keeps a tab stop', () => {
  const [items, setItems] = signal(['a', 'b']);
  const [off, setOff] = signal(true);
  mount(() => (
    <>
      <Listbox.Root aria-label="l">
        <For each={items()}>{(v) => <Listbox.Item value={v}>{v}</Listbox.Item>}</For>
      </Listbox.Root>
      <Toolbar.Root aria-label="tools">
        <Toolbar.Button disabled={off()}>later</Toolbar.Button>
        <For each={items()}>{(v) => <Toolbar.Button data-v={v}>{v}</Toolbar.Button>}</For>
      </Toolbar.Root>
      <ToggleGroup.Root aria-label="t">
        <For each={items()}>{(v) => <ToggleGroup.Item value={v}>{v}</ToggleGroup.Item>}</For>
      </ToggleGroup.Root>
    </>
  ));
  all('[role="option"]')[1]?.focus();
  $('[data-v="b"]').focus();
  all('[aria-pressed]')[1]?.focus();
  setItems(['a']);
  expect(stops('[role="option"]')).toEqual([0]);
  expect(stops('[role="toolbar"] button')).toEqual([-1, 0]);
  expect(stops('[aria-pressed]')).toEqual([0]);
  setOff(false);
  expect(stops('[role="toolbar"] button')).toEqual([0, -1]);
});

test('a tree whose items arrive later is reachable', async () => {
  const [ready, setReady] = signal(false);
  mount(() => (
    <TreeView.Root aria-label="Files">
      <Show when={ready()}>
        <TreeView.Item value="a" label="a" />
      </Show>
    </TreeView.Root>
  ));
  await new Promise((resolve) => setTimeout(resolve, 20));
  setReady(true);
  await vi.waitFor(() => expect(stops('[role="treeitem"]')).toEqual([0]));
});
