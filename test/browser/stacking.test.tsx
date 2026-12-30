import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Combobox } from '../../src/libraries/brishstack/combobox/index.js';
import { Dialog } from '../../src/libraries/brishstack/dialog/index.js';
import { DropdownMenu } from '../../src/libraries/brishstack/dropdown-menu/index.js';
import { Popover } from '../../src/libraries/brishstack/popover/index.js';
import { Select } from '../../src/libraries/brishstack/select/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
});
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;

/** A dialog styled as most are, and no `z-index` anywhere: what is opened from it must paint over it. */
const inDialog = (children: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(
    () => (
      <Dialog.Root defaultOpen>
        <Dialog.Content style="position:fixed;top:0;left:0;width:300px;height:300px;background:white">
          <Dialog.Title>Box</Dialog.Title>
          {children() as never}
        </Dialog.Content>
      </Dialog.Root>
    ),
    host,
  );
};
const onTop = async (selector: string) => {
  await vi.waitFor(() => {
    const target = $(selector);
    const box = target.getBoundingClientRect();
    expect(box.height).toBeGreaterThan(0);
    expect(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)).toBe(target);
  });
};

test('a select’s list paints over the dialog it is in', async () => {
  inDialog(() => (
    <Select.Root>
      <Select.Trigger aria-label="size">pick</Select.Trigger>
      <Select.Content>
        <Select.Item value="s">Small</Select.Item>
      </Select.Content>
    </Select.Root>
  ));
  await userEvent.click($('[aria-label="size"]'));
  await onTop('[role="option"]');
});

test('a combobox’s list paints over the dialog it is in', async () => {
  inDialog(() => (
    <Combobox.Root>
      <Combobox.Input aria-label="country" />
      <Combobox.Content>
        <Combobox.Item value="Japan">Japan</Combobox.Item>
      </Combobox.Content>
    </Combobox.Root>
  ));
  await userEvent.click($('input[aria-label="country"]'));
  await userEvent.keyboard('{ArrowDown}');
  await onTop('[role="option"]');
});

test('a menu and a popover paint over the dialog they are in', async () => {
  inDialog(() => (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>menu</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Item>Copy</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <Popover.Root>
        <Popover.Trigger data-pop="">pop</Popover.Trigger>
        <Popover.Content aria-label="p">
          <b data-inside="">inside</b>
        </Popover.Content>
      </Popover.Root>
    </>
  ));
  await userEvent.click($('[aria-haspopup="menu"]'));
  await onTop('[role="menuitem"]');
  await userEvent.keyboard('{Escape}');
  await userEvent.click($('[data-pop]'));
  await onTop('[data-inside]');
});
