import { signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { AlertDialog } from '../src/libraries/brishstack/alert-dialog/index.js';

let host: HTMLElement;
let dispose: () => void;
beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  dispose();
  host.remove();
  document.body.textContent = '';
  vi.restoreAllMocks();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const content = () => document.querySelector('[role="alertdialog"]') as HTMLElement | null;
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;

const Confirm = (props: { onAction?: (event: Event) => void; onOpenChange?: (open: boolean) => void }) => (
  <AlertDialog.Root onOpenChange={props.onOpenChange}>
    <AlertDialog.Trigger id="open">Delete</AlertDialog.Trigger>
    <AlertDialog.Content>
      <AlertDialog.Title>Delete project?</AlertDialog.Title>
      <AlertDialog.Description>This cannot be undone.</AlertDialog.Description>
      <AlertDialog.Cancel id="cancel">Keep</AlertDialog.Cancel>
      <AlertDialog.Action id="action" onClick={props.onAction}>
        Delete
      </AlertDialog.Action>
    </AlertDialog.Content>
  </AlertDialog.Root>
);

test('it is a modal alertdialog, named and described', () => {
  mount(() => <Confirm />);
  $('#open').click();
  const dialog = content() as HTMLElement;
  expect(dialog.getAttribute('aria-modal')).toBe('true');
  expect(dialog.getAttribute('aria-labelledby')).toBe($('h2').id);
  expect(dialog.getAttribute('aria-describedby')).toBe($('p').id);
});

test('Cancel closes it', () => {
  const onOpenChange = vi.fn();
  mount(() => <Confirm onOpenChange={onOpenChange} />);
  $('#open').click();
  $('#cancel').click();
  expect(content()).toBeNull();
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

test("Action runs the user's handler and closes", () => {
  const onAction = vi.fn();
  mount(() => <Confirm onAction={onAction} />);
  $('#open').click();
  $('#action').click();
  expect(onAction).toHaveBeenCalledTimes(1);
  expect(content()).toBeNull();
});

test('Action stays open when the handler calls preventDefault', () => {
  mount(() => <Confirm onAction={(event) => event.preventDefault()} />);
  $('#open').click();
  $('#action').click();
  expect(content()).not.toBeNull();
});

test('a parent that owns open decides', () => {
  const [open, setOpen] = signal(true);
  mount(() => (
    <AlertDialog.Root open={open()}>
      <AlertDialog.Content>
        <AlertDialog.Title>T</AlertDialog.Title>
        <AlertDialog.Description>D</AlertDialog.Description>
        <AlertDialog.Cancel id="cancel">Keep</AlertDialog.Cancel>
      </AlertDialog.Content>
    </AlertDialog.Root>
  ));
  $('#cancel').click();
  expect(content()).not.toBeNull();
  setOpen(false);
  expect(content()).toBeNull();
});

test('a missing Title, Description and Cancel each warn in development', () => {
  mount(() => (
    <AlertDialog.Root defaultOpen>
      <AlertDialog.Content>nothing</AlertDialog.Content>
    </AlertDialog.Root>
  ));
  return Promise.resolve().then(() => {
    const messages = vi.mocked(console.warn).mock.calls.map((call) => String(call[0]));
    expect(messages.some((m) => m.includes('needs a Title'))).toBe(true);
    expect(messages.some((m) => m.includes('needs a Description'))).toBe(true);
    expect(messages.some((m) => m.includes('needs a Cancel'))).toBe(true);
  });
});

test('Cancel outside an AlertDialog says where it belongs', () => {
  expect(() => mount(() => <AlertDialog.Cancel>x</AlertDialog.Cancel>)).toThrow(/AlertDialog/);
});
