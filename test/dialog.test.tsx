import { signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createDialog, Dialog } from '../src/libraries/brishstack/dialog/index.js';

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
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;
const content = () => $('[role="dialog"]');

test('closed: no content, and the trigger says so', () => {
  mount(() => (
    <Dialog.Root>
      <Dialog.Trigger>Open</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>Title</Dialog.Title>
      </Dialog.Content>
    </Dialog.Root>
  ));
  const trigger = $('button');
  expect(content()).toBeNull();
  expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
  expect(trigger.getAttribute('aria-expanded')).toBe('false');
  expect(trigger.getAttribute('data-state')).toBe('closed');
  expect(trigger.getAttribute('type')).toBe('button');
});

test('clicking the trigger opens the dialog, in the body, with its ARIA wiring', () => {
  mount(() => (
    <Dialog.Root>
      <Dialog.Trigger>Open</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>Edit profile</Dialog.Title>
        <Dialog.Description>Changes are public.</Dialog.Description>
      </Dialog.Content>
    </Dialog.Root>
  ));
  const trigger = $('button');
  trigger.click();
  const dialog = content();
  expect(dialog.closest('[data-bs-portal]')?.parentElement).toBe(document.body);
  expect(dialog.getAttribute('aria-modal')).toBe('true');
  expect(dialog.getAttribute('data-state')).toBe('open');
  expect(dialog.getAttribute('tabindex')).toBe('-1');
  expect(trigger.getAttribute('aria-expanded')).toBe('true');
  expect(trigger.getAttribute('aria-controls')).toBe(dialog.id);
  const title = $('h2');
  const description = $('p');
  expect(dialog.getAttribute('aria-labelledby')).toBe(title.id);
  expect(dialog.getAttribute('aria-describedby')).toBe(description.id);
});

test('without a Description there is no aria-describedby', () => {
  mount(() => (
    <Dialog.Root defaultOpen>
      <Dialog.Content>
        <Dialog.Title>Only a title</Dialog.Title>
      </Dialog.Content>
    </Dialog.Root>
  ));
  expect(content().hasAttribute('aria-describedby')).toBe(false);
});

test('uncontrolled: onOpenChange reports each change, and Close closes', () => {
  const onOpenChange = vi.fn();
  mount(() => (
    <Dialog.Root onOpenChange={onOpenChange}>
      <Dialog.Trigger>Open</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Dialog.Close>Done</Dialog.Close>
      </Dialog.Content>
    </Dialog.Root>
  ));
  $('button').click();
  expect(onOpenChange).toHaveBeenLastCalledWith(true);
  (content().querySelector('button') as HTMLElement).click();
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
  expect(content()).toBeNull();
});

test('controlled: the parent decides, and a refused close leaves it open (Review Focus 2)', () => {
  const [open, setOpen] = signal(false);
  const onOpenChange = vi.fn();
  mount(() => (
    <Dialog.Root open={open()} onOpenChange={onOpenChange}>
      <Dialog.Trigger>Open</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Dialog.Close>Done</Dialog.Close>
      </Dialog.Content>
    </Dialog.Root>
  ));
  $('button').click();
  expect(onOpenChange).toHaveBeenLastCalledWith(true);
  expect(content()).toBeNull();
  setOpen(true);
  expect(content()).not.toBeNull();
  (content().querySelector('button') as HTMLElement).click();
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
  expect(content()).not.toBeNull();
  expect(content().getAttribute('data-state')).toBe('open');
});

test('defaultOpen starts it open', () => {
  mount(() => (
    <Dialog.Root defaultOpen>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
      </Dialog.Content>
    </Dialog.Root>
  ));
  expect(content()).not.toBeNull();
});

test('as and render change what a part renders', () => {
  mount(() => (
    <Dialog.Root>
      <Dialog.Trigger as="a" {...{ href: '#x' }}>
        Open
      </Dialog.Trigger>
    </Dialog.Root>
  ));
  expect($('a').getAttribute('aria-haspopup')).toBe('dialog');
  dispose();
  host.remove();
  mount(() => (
    <Dialog.Root>
      <Dialog.Trigger render={(props) => <button type="button" {...props} data-custom="1" />}>Open</Dialog.Trigger>
    </Dialog.Root>
  ));
  const el = $('[data-custom]');
  expect(el.localName).toBe('button');
  expect(el.getAttribute('aria-expanded')).toBe('false');
});

test("a user's onClick that calls preventDefault stops the dialog from opening", () => {
  mount(() => (
    <Dialog.Root>
      <Dialog.Trigger onClick={(event: Event) => event.preventDefault()}>Open</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
      </Dialog.Content>
    </Dialog.Root>
  ));
  $('button').click();
  expect(content()).toBeNull();
});

test('Close takes its label from labels.close only when it has no text', () => {
  mount(() => (
    <Dialog.Root defaultOpen labels={{ close: 'Fermer' }}>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Dialog.Close id="icon" />
        <Dialog.Close id="text">Done</Dialog.Close>
      </Dialog.Content>
    </Dialog.Root>
  ));
  expect($('#icon').getAttribute('aria-label')).toBe('Fermer');
  expect($('#text').hasAttribute('aria-label')).toBe(false);
});

test('a missing Title warns once in development', () => {
  mount(() => (
    <Dialog.Root defaultOpen>
      <Dialog.Content>no title</Dialog.Content>
    </Dialog.Root>
  ));
  return Promise.resolve().then(() => {
    expect(console.warn).toHaveBeenCalledTimes(1);
    expect(vi.mocked(console.warn).mock.calls[0]?.[0]).toContain('Dialog needs a Title');
  });
});

test('non-modal: no aria-modal, and the page behind is left alone', () => {
  mount(() => (
    <Dialog.Root defaultOpen modal={false}>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
      </Dialog.Content>
    </Dialog.Root>
  ));
  expect(content().hasAttribute('aria-modal')).toBe(false);
  expect(host.hasAttribute('inert')).toBe(false);
  expect(host.getAttribute('aria-hidden')).toBeNull();
});

test('the behaviour works without the components: createDialog returns state and prop getters', () => {
  const dialog = createDialog({ defaultOpen: false });
  expect(dialog.open()).toBe(false);
  expect(dialog.getTriggerProps()['aria-expanded']).toBe('false');
  dialog.setOpen(true);
  expect(dialog.open()).toBe(true);
  expect(dialog.getTriggerProps()['aria-expanded']).toBe('true');
  expect(dialog.getContentProps().role).toBe('dialog');
  expect(dialog.ids.title).not.toBe(dialog.ids.content);
  dialog.close();
  expect(dialog.open()).toBe(false);
});
