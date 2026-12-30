import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { AlertDialog } from '../../src/libraries/brishstack/alert-dialog/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
  for (const el of document.head.querySelectorAll('style[data-test]')) el.remove();
});

const onOpenChange = vi.fn();
const onAction = vi.fn();
const mount = () => {
  const style = document.head.appendChild(document.createElement('style'));
  style.setAttribute('data-test', '');
  style.textContent = 'body { min-height: 100vh }';
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(
    () => (
      <AlertDialog.Root onOpenChange={onOpenChange}>
        <AlertDialog.Trigger id="open">Delete</AlertDialog.Trigger>
        <AlertDialog.Content>
          <AlertDialog.Title>Delete project?</AlertDialog.Title>
          <AlertDialog.Description>This cannot be undone.</AlertDialog.Description>
          <AlertDialog.Action id="action" onClick={onAction}>
            Delete
          </AlertDialog.Action>
          <AlertDialog.Cancel id="cancel">Keep</AlertDialog.Cancel>
        </AlertDialog.Content>
      </AlertDialog.Root>
    ),
    host,
  );
};
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;
const content = () => document.querySelector('[role="alertdialog"]');
const active = () => document.activeElement?.id;

test('focus starts on Cancel, not on the destructive action', async () => {
  mount();
  await userEvent.click($('#open'));
  expect(active()).toBe('cancel');
});

test('a press outside does not close it, Escape does', async () => {
  onOpenChange.mockClear();
  mount();
  await userEvent.click($('#open'));
  await userEvent.click(document.body);
  expect(content()).not.toBeNull();
  await userEvent.keyboard('{Escape}');
  expect(content()).toBeNull();
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
  expect(active()).toBe('open');
});

test('Enter on the focused Cancel closes it without running the action', async () => {
  onAction.mockClear();
  mount();
  await userEvent.click($('#open'));
  await userEvent.keyboard('{Enter}');
  expect(content()).toBeNull();
  expect(onAction).not.toHaveBeenCalled();
});

test('axe finds no violations', async () => {
  mount();
  await userEvent.click($('#open'));
  const results = await axe.run(document.body);
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
});

test('a press on the page behind leaves the focus where it was', async () => {
  mount();
  await userEvent.click($('#open'));
  $('#action').focus();
  await userEvent.click(document.body, { position: { x: 2, y: 300 } });
  expect(active()).toBe('action');
});
