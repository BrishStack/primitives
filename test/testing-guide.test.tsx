// The examples of `docs/testing.md`. `guides.test.ts` compares the two.
import type { Renderable } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { AlertDialog } from '../src/libraries/brishstack/alert-dialog/index.js';
import { Select } from '../src/libraries/brishstack/select/index.js';

let clean = () => {};
const show = (what: () => Renderable) => {
  const page = document.body.appendChild(document.createElement('main'));
  const dispose = render(what, page);
  clean = () => {
    dispose();
    page.remove();
  };
};
afterEach(() => clean());

const find = (role: string) => document.querySelector<HTMLElement>(`[role="${role}"]`);

test('asks before it deletes', () => {
  const remove = vi.fn();
  show(() => (
    <AlertDialog.Root>
      <AlertDialog.Trigger>Delete</AlertDialog.Trigger>
      <AlertDialog.Content>
        <AlertDialog.Title>Delete this order?</AlertDialog.Title>
        <AlertDialog.Description>It cannot come back.</AlertDialog.Description>
        <AlertDialog.Cancel>Keep it</AlertDialog.Cancel>
        <AlertDialog.Action onClick={remove}>Delete it</AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>
  ));
  expect(find('alertdialog')).toBeNull();

  document.querySelector('button')?.click();
  expect(document.activeElement?.textContent).toBe('Keep it');
  expect(remove).not.toHaveBeenCalled();

  find('alertdialog')?.querySelectorAll('button')[1]?.click();
  expect(remove).toHaveBeenCalledOnce();
  expect(find('alertdialog')).toBeNull();
});

test('the arrow key opens the list, and Enter chooses', () => {
  show(() => (
    <Select.Root defaultValue="assam">
      <Select.Trigger aria-label="Tea">
        <Select.Value />
      </Select.Trigger>
      <Select.Content>
        <Select.Item value="assam">Assam</Select.Item>
        <Select.Item value="sencha">Sencha</Select.Item>
      </Select.Content>
    </Select.Root>
  ));
  const press = (key: string) =>
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

  find('combobox')?.focus();
  press('ArrowDown');
  expect(find('combobox')?.getAttribute('aria-expanded')).toBe('true');

  press('ArrowDown');
  press('Enter');
  expect(find('combobox')?.textContent).toBe('Sencha');
});
