import { signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Dialog } from '../../src/libraries/brishstack/dialog/index.js';
import { DropdownMenu } from '../../src/libraries/brishstack/dropdown-menu/index.js';
import { Popover } from '../../src/libraries/brishstack/popover/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
  for (const el of document.head.querySelectorAll('style[data-test]')) el.remove();
  document.documentElement.removeAttribute('style');
  document.documentElement.removeAttribute('dir');
});

const css = (text: string) => {
  const style = document.head.appendChild(document.createElement('style'));
  style.setAttribute('data-test', '');
  style.textContent = text;
};
const mount = (view: () => unknown) => {
  css('body { min-height: 100vh }');
  host = document.body.appendChild(document.createElement('div'));
  host.id = 'page';
  dispose = render(view as never, host);
};
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;
const content = () => document.querySelector('[role="dialog"]') as HTMLElement | null;
const active = () => document.activeElement?.id || document.activeElement?.localName;

const Form = (props: { dialog?: Record<string, unknown> } = {}) => (
  <>
    <button type="button" id="before">
      before
    </button>
    <Dialog.Root {...props.dialog}>
      <Dialog.Trigger id="open">Open</Dialog.Trigger>
      <Dialog.Overlay id="overlay" />
      <Dialog.Content>
        <Dialog.Title>Edit profile</Dialog.Title>
        <Dialog.Description>Changes are public.</Dialog.Description>
        <input id="one" aria-label="one" />
        <input id="two" aria-label="two" />
        <Dialog.Close id="done">Done</Dialog.Close>
        <input id="three" aria-label="three" />
      </Dialog.Content>
    </Dialog.Root>
    <button type="button" id="after">
      after
    </button>
  </>
);

test('opening moves focus into the content, and Escape closes it and returns focus to the trigger', async () => {
  mount(() => <Form />);
  await userEvent.click($('#open'));
  expect(content()).not.toBeNull();
  expect(active()).toBe('one');
  await userEvent.keyboard('{Escape}');
  expect(content()).toBeNull();
  expect(active()).toBe('open');
});

// Safari on macOS skips buttons with Tab, so these walk until they reach the last input.
const tabTo = async (id: string) => {
  for (let i = 0; i < 6 && active() !== id; i++) await userEvent.keyboard('{Tab}');
  expect(active()).toBe(id);
};

test('Tab and Shift+Tab stay inside the dialog', async () => {
  mount(() => <Form />);
  await userEvent.click($('#open'));
  expect(active()).toBe('one');
  await tabTo('three');
  await userEvent.keyboard('{Tab}');
  expect(active()).toBe('one');
  await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
  expect(active()).toBe('three');
});

test('a press outside closes it, a press inside does not', async () => {
  mount(() => <Form />);
  await userEvent.click($('#open'));
  await userEvent.click($('#one'));
  expect(content()).not.toBeNull();
  await userEvent.click(document.body);
  expect(content()).toBeNull();
});

test('closeOnOutsidePress={false} and closeOnEscape={false} keep it open', async () => {
  mount(() => <Form dialog={{ closeOnOutsidePress: false, closeOnEscape: false }} />);
  await userEvent.click($('#open'));
  await userEvent.click(document.body);
  await userEvent.keyboard('{Escape}');
  expect(content()).not.toBeNull();
});

test('while open the page is hidden and inert, and scroll is locked; all of it is restored on close', async () => {
  document.documentElement.style.cssText = 'color: red';
  mount(() => <Form />);
  $('#page').style.height = '4000px';
  await userEvent.click($('#open'));
  expect($('#page').getAttribute('aria-hidden')).toBe('true');
  expect($('#page').hasAttribute('inert')).toBe(true);
  expect(getComputedStyle(document.documentElement).overflow).toBe('hidden');
  await userEvent.keyboard('{Escape}');
  expect($('#page').hasAttribute('aria-hidden')).toBe(false);
  expect($('#page').hasAttribute('inert')).toBe(false);
  expect(document.documentElement.style.cssText).toBe('color: red;');
});

test('the trigger is removed while the dialog is open: closing does not throw (Review Focus 3)', async () => {
  const [showTrigger, setShowTrigger] = signal(true);
  const errors: unknown[] = [];
  const onError = (event: ErrorEvent) => errors.push(event.error);
  window.addEventListener('error', onError);
  mount(() => (
    <Dialog.Root>
      {showTrigger() && <Dialog.Trigger id="open">Open</Dialog.Trigger>}
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Dialog.Close id="done">Done</Dialog.Close>
        <input id="three" aria-label="three" />
      </Dialog.Content>
    </Dialog.Root>
  ));
  await userEvent.click($('#open'));
  $('#open').remove();
  await userEvent.click($('#done'));
  window.removeEventListener('error', onError);
  expect(errors).toEqual([]);
  expect(content()).toBeNull();
  expect(document.activeElement === document.body || document.activeElement === null).toBe(true);
  void setShowTrigger;
});

test('an exit animation keeps the content until it ends, marked closed', async () => {
  css(
    '@keyframes out { to { opacity: 0 } } [role="dialog"][data-state="closed"] { animation: out 600ms linear forwards }',
  );
  mount(() => <Form />);
  await userEvent.click($('#open'));
  await userEvent.keyboard('{Escape}');
  expect(content()?.getAttribute('data-state')).toBe('closed');
  await vi.waitFor(() => expect(content()).toBeNull(), { timeout: 2000 });
});

test('it opens, traps focus and closes in right-to-left too', async () => {
  document.documentElement.setAttribute('dir', 'rtl');
  mount(() => <Form />);
  await userEvent.click($('#open'));
  expect(active()).toBe('one');
  await tabTo('three');
  await userEvent.keyboard('{Tab}');
  expect(active()).toBe('one');
  await userEvent.keyboard('{Escape}');
  expect(content()).toBeNull();
});

test('non-modal: focus can leave, the page stays reachable, and moving focus outside closes it', async () => {
  mount(() => <Form dialog={{ modal: false }} />);
  await userEvent.click($('#open'));
  expect($('#page').hasAttribute('inert')).toBe(false);
  expect(content()?.hasAttribute('aria-modal')).toBe(false);
  $('#after').focus();
  await vi.waitFor(() => expect(content()).toBeNull());
});

test('axe finds no violations with the dialog open', async () => {
  mount(() => <Form />);
  await userEvent.click($('#open'));
  const results = await axe.run(document.body);
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
});

test('a press on the overlay that does not close the dialog leaves the focus where it was', async () => {
  const blurred = vi.fn();
  for (const dialog of [
    { closeOnOutsidePress: false },
    { onPointerDownOutside: (event: Event) => event.preventDefault() },
  ]) {
    mount(() => <Form dialog={dialog} />);
    // The overlay is inert, so a press on it lands on the body.
    css('#overlay { position: fixed; inset: 0 }');
    await userEvent.click($('#open'));
    await userEvent.click($('#two'));
    $('#two').addEventListener('blur', blurred);
    await userEvent.click(document.body, { position: { x: 2, y: 300 } });
    expect(active()).toBe('two');
    expect(blurred).not.toHaveBeenCalled();
    $('#two').removeEventListener('blur', blurred);
    dispose?.();
    host?.remove();
  }
});

test('a press on the overlay that closes a menu of the dialog gives the focus back to the dialog', async () => {
  mount(() => (
    <Dialog.Root closeOnOutsidePress={false}>
      <Dialog.Trigger id="open">Open</Dialog.Trigger>
      <Dialog.Overlay id="overlay" />
      <Dialog.Content>
        <Dialog.Title>Edit</Dialog.Title>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger id="more">More</DropdownMenu.Trigger>
          <DropdownMenu.Content>
            <DropdownMenu.Item>Copy</DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </Dialog.Content>
    </Dialog.Root>
  ));
  css('#overlay { position: fixed; inset: 0 }');
  await userEvent.click($('#open'));
  await userEvent.click($('#more'));
  expect(document.activeElement?.textContent).toBe('Copy');
  await userEvent.click(document.body, { position: { x: 2, y: 300 } });
  expect(document.querySelector('[role="menu"]')).toBeNull();
  expect(content()).not.toBeNull();
  // On the button, or in Safari, where a click does not focus one, on the dialog.
  expect(content()?.contains(document.activeElement)).toBe(true);
});

/** What a finger on the page behind reports. The browser moves the focus unless `mousedown` is prevented. */
const tapBehind = () => {
  const touch = { bubbles: true, cancelable: true, pointerType: 'touch' };
  document.body.dispatchEvent(new PointerEvent('pointerdown', touch));
  document.body.dispatchEvent(new PointerEvent('pointerup', touch));
  if (document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })))
    (document.activeElement as HTMLElement).blur();
  document.body.dispatchEvent(new PointerEvent('click', touch));
};

test('a tap behind the dialog that closes a popover of it gives the focus back to the dialog', async () => {
  mount(() => (
    <Dialog.Root closeOnOutsidePress={false}>
      <Dialog.Trigger id="open">Open</Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>Edit</Dialog.Title>
        <Popover.Root>
          <Popover.Trigger id="more">More</Popover.Trigger>
          <Popover.Content id="popover" aria-label="More">
            <input id="inner" aria-label="inner" />
            <p id="words">words</p>
          </Popover.Content>
        </Popover.Root>
      </Dialog.Content>
    </Dialog.Root>
  ));
  await userEvent.click($('#open'));
  await userEvent.click($('#more'));
  expect(active()).toBe('inner');
  // A press in the popover is its own business.
  expect($('#words').dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))).toBe(true);
  expect(active()).toBe('inner');
  tapBehind();
  await vi.waitFor(() => expect($('#popover')).toBeNull());
  expect(document.querySelector('[role="dialog"]')?.contains(document.activeElement)).toBe(true);
});
