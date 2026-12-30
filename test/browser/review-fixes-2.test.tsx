import { signal } from '@brishstack/signals';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Combobox } from '../../src/libraries/brishstack/combobox/index.js';
import { ContextMenu } from '../../src/libraries/brishstack/context-menu/index.js';
import { Dialog } from '../../src/libraries/brishstack/dialog/index.js';
import { Popover } from '../../src/libraries/brishstack/popover/index.js';
import { Select } from '../../src/libraries/brishstack/select/index.js';
import { createToaster, Toast } from '../../src/libraries/brishstack/toast/index.js';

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
const press = (keys: string) => userEvent.keyboard(keys);
const focused = () => (document.activeElement as HTMLElement).id;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test('deleting a combobox choice clears its value', async () => {
  const onValueChange = vi.fn();
  mount(() => (
    <Combobox.Root onValueChange={onValueChange} name="country">
      <Combobox.Input aria-label="Country" />
      <Combobox.Content>
        <Combobox.Item value="fr">France</Combobox.Item>
      </Combobox.Content>
    </Combobox.Root>
  ));
  await userEvent.click($('input[role="combobox"]'));
  await userEvent.click($('[role="option"]'));
  await userEvent.fill($('input[role="combobox"]'), '');
  expect(onValueChange).toHaveBeenLastCalledWith('');
  expect(($('input[name="country"]') as HTMLInputElement).value).toBe('');
});

test('a controlled select can be reset to nothing, and chosen again', () => {
  const [value, setValue] = signal<string | undefined>(undefined);
  mount(() => (
    <Select.Root value={value()} onValueChange={setValue}>
      <Select.Trigger aria-label="Fruit">
        <Select.Value placeholder="none" />
      </Select.Trigger>
      <Select.Content>
        <Select.Item value="apple">Apple</Select.Item>
      </Select.Content>
    </Select.Root>
  ));
  const trigger = $('[role="combobox"]');
  trigger.click();
  $('[role="option"]').click();
  expect(trigger.textContent).toBe('Apple');
  setValue(undefined);
  expect(trigger.textContent).toBe('none');
  trigger.click();
  $('[role="option"]').click();
  expect(trigger.textContent).toBe('Apple');
});

test('a dialog that is already open does not move focus when its state changes', async () => {
  const [item, setItem] = signal<number | null>(1);
  const [other, setOther] = signal(0);
  mount(() => (
    <Dialog.Root open={item() !== null} onOpenAutoFocus={() => other()}>
      <Dialog.Content>
        <Dialog.Title>t</Dialog.Title>
        <input id="one" aria-label="one" />
        <input id="two" aria-label="two" />
      </Dialog.Content>
    </Dialog.Root>
  ));
  $('#two').focus();
  setItem(2);
  setOther(1);
  await wait(20);
  expect(focused()).toBe('two');
});

test('Tab from an open select goes to the next control', async () => {
  mount(() => (
    <>
      <Select.Root>
        <Select.Trigger aria-label="Fruit" id="trigger">
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="apple">Apple</Select.Item>
        </Select.Content>
      </Select.Root>
      <input id="after" aria-label="after" />
    </>
  ));
  $('#trigger').focus();
  await press('{Enter}');
  await userEvent.tab();
  expect(focused()).toBe('after');
});

test('Tab past the end of a popover goes on after its trigger and closes it', async () => {
  mount(() => (
    <>
      <Popover.Root>
        <Popover.Trigger id="trigger">open</Popover.Trigger>
        <Popover.Content aria-label="p">
          <input id="inside" aria-label="inside" />
        </Popover.Content>
      </Popover.Root>
      <input id="after" aria-label="after" />
    </>
  ));
  await userEvent.click($('#trigger'));
  await vi.waitFor(() => expect(focused()).toBe('inside'));
  await userEvent.tab({ shift: true });
  expect(focused()).toBe('trigger');
  $('#inside').focus();
  await userEvent.tab();
  expect(focused()).toBe('after');
  expect($('[role="dialog"]')).toBeNull();
});

const Toasts = (props: { toaster: ReturnType<typeof createToaster> }) => (
  <Toast.Viewport toaster={props.toaster} label="Notes">
    {(toast) => (
      <Toast.Root toast={toast}>
        <Toast.Title>{toast.title}</Toast.Title>
        <Toast.Close>Dismiss</Toast.Close>
      </Toast.Root>
    )}
  </Toast.Viewport>
);

test('toasts stay usable while a modal dialog is open', async () => {
  const toaster = createToaster({ duration: 10_000 });
  const onOpenChange = vi.fn();
  mount(() => (
    <>
      <main>
        <Toasts toaster={toaster} />
      </main>
      <Dialog.Root defaultOpen onOpenChange={onOpenChange}>
        <Dialog.Content>
          <Dialog.Title>t</Dialog.Title>
          <input aria-label="x" />
        </Dialog.Content>
      </Dialog.Root>
    </>
  ));
  toaster.add({ title: 'Failed' });
  expect($('li').closest('[inert], [aria-hidden="true"]')).toBeNull();
  await userEvent.click($('li button'));
  expect(document.querySelector('li')).toBeNull();
  expect(onOpenChange).not.toHaveBeenCalled();
});

test('a focused toast keeps waiting when the pointer passes over', async () => {
  const toaster = createToaster({ duration: 200 });
  mount(() => <Toasts toaster={toaster} />);
  toaster.add({ title: 'one' });
  $('li button').focus();
  $('ol').dispatchEvent(new PointerEvent('pointerenter'));
  $('ol').dispatchEvent(new PointerEvent('pointerleave'));
  await wait(350);
  expect(document.querySelector('li')).not.toBeNull();
});

test('closing a context menu puts focus back where it was', async () => {
  mount(() => (
    <ContextMenu.Root>
      <ContextMenu.Trigger>
        <button type="button" id="in">
          in
        </button>
      </ContextMenu.Trigger>
      <ContextMenu.Content aria-label="m">
        <ContextMenu.Item>Copy</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>
  ));
  for (const key of ['{Escape}', '{Enter}']) {
    $('#in').focus();
    $('#in').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect($('[role="menu"]')).not.toBeNull());
    await press(key);
    await vi.waitFor(() => expect(focused()).toBe('in'));
  }
});
