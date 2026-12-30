import { createRoot, onCleanup } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { FocusScope } from '../../src/libraries/brishstack/focus-scope/index.js';
import { createFocusScope } from '../../src/internal/focus.js';

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const off of cleanups.splice(0)) off();
  document.body.textContent = '';
});

const mount = (markup: string): HTMLElement => {
  const root = document.body.appendChild(document.createElement('div'));
  root.innerHTML = markup;
  return root;
};
const scope = (options: Parameters<typeof createFocusScope>[0]) => {
  const dispose = createRoot((dispose) => {
    onCleanup(createFocusScope(options));
    return dispose;
  });
  cleanups.push(dispose);
  return dispose;
};
const active = () => document.activeElement?.id ?? document.activeElement?.localName;
const tab = (shift = false) => userEvent.keyboard(shift ? '{Shift>}{Tab}{/Shift}' : '{Tab}');

test('focus moves to the first tabbable, or to initialFocus, or to the node itself', () => {
  const root = mount(
    '<button id="outside">o</button><div id="node"><button id="one">1</button><button id="two">2</button></div>',
  );
  const node = root.querySelector('#node') as HTMLElement;
  (root.querySelector('#outside') as HTMLElement).focus();
  const first = scope({ node: () => node });
  expect(active()).toBe('one');
  first();
  scope({ node: () => node, initialFocus: () => root.querySelector<HTMLElement>('#two') });
  expect(active()).toBe('two');
  const empty = mount('<div id="empty"></div>').firstElementChild as HTMLElement;
  scope({ node: () => empty });
  expect(active()).toBe('empty');
});

// These two press Tab between inputs: Safari on macOS skips buttons with Tab unless Option is held.
test('while trapped, Tab and Shift+Tab wrap inside the node', async () => {
  const root = mount('<input id="outside" /><div id="node"><input id="one" /><input id="two" /></div>');
  scope({ node: () => root.querySelector('#node'), trapped: () => true });
  expect(active()).toBe('one');
  await tab();
  expect(active()).toBe('two');
  await tab();
  expect(active()).toBe('one');
  await tab(true);
  expect(active()).toBe('two');
});

test('while trapped, focus sent outside by script comes back', () => {
  const root = mount('<button id="outside">o</button><div id="node"><button id="one">1</button></div>');
  scope({ node: () => root.querySelector('#node'), trapped: () => true });
  (root.querySelector('#outside') as HTMLElement).focus();
  expect(active()).toBe('one');
});

test('a press outside a trapped FocusScope keeps the focus inside, and outside a free one does not', async () => {
  for (const trapped of [true, false]) {
    const host = mount('');
    const dispose = render(
      () => (
        <>
          <p id="text">text</p>
          <FocusScope trapped={trapped}>
            <input id="one" aria-label="one" />
            <input id="two" aria-label="two" />
          </FocusScope>
        </>
      ),
      host,
    );
    cleanups.push(dispose);
    await userEvent.click(host.querySelector('#two') as HTMLElement);
    await userEvent.click(host.querySelector('#text') as HTMLElement);
    expect(document.activeElement).toBe(trapped ? host.querySelector('#two') : document.body);
    dispose();
    host.remove();
  }
});

test('when not trapped, focus can leave', async () => {
  const root = mount('<button id="outside">o</button><div id="node"><button id="one">1</button></div>');
  scope({ node: () => root.querySelector('#node'), trapped: () => false });
  (root.querySelector('#outside') as HTMLElement).focus();
  expect(active()).toBe('outside');
});

test('on dispose, focus returns to the element that had it', () => {
  const root = mount('<button id="opener">o</button><div id="node"><button id="one">1</button></div>');
  (root.querySelector('#opener') as HTMLElement).focus();
  const dispose = scope({ node: () => root.querySelector('#node'), restoreFocus: true });
  expect(active()).toBe('one');
  dispose();
  expect(active()).toBe('opener');
});

test('restoreFocus: false leaves focus where it is on dispose', () => {
  const root = mount('<button id="opener">o</button><div id="node"><button id="one">1</button></div>');
  (root.querySelector('#opener') as HTMLElement).focus();
  const dispose = scope({ node: () => root.querySelector('#node') });
  dispose();
  expect(active()).toBe('one');
});

test('the element that had focus is gone before dispose: no error, focus ends on the body (Review Focus 3)', () => {
  const root = mount('<button id="opener">o</button><div id="node"><button id="one">1</button></div>');
  (root.querySelector('#opener') as HTMLElement).focus();
  const dispose = scope({ node: () => root.querySelector('#node'), restoreFocus: true });
  root.querySelector('#opener')?.remove();
  expect(() => dispose()).not.toThrow();
  expect(document.activeElement === document.body || document.activeElement === null).toBe(true);
});

test('onOpenAutoFocus and onCloseAutoFocus can be prevented', () => {
  const root = mount('<button id="opener">o</button><div id="node"><button id="one">1</button></div>');
  (root.querySelector('#opener') as HTMLElement).focus();
  const onCloseAutoFocus = vi.fn((event: Event) => event.preventDefault());
  const dispose = scope({
    node: () => root.querySelector('#node'),
    restoreFocus: true,
    onOpenAutoFocus: (event) => event.preventDefault(),
    onCloseAutoFocus,
  });
  expect(active()).toBe('opener');
  (root.querySelector('#one') as HTMLElement).focus();
  dispose();
  expect(onCloseAutoFocus).toHaveBeenCalledTimes(1);
  expect(active()).toBe('one');
});

test('a nested trapped scope pauses the outer one, and the outer resumes when it ends', async () => {
  const root = mount('<div id="outer"><input id="o1" /></div><div id="inner"><input id="i1" /><input id="i2" /></div>');
  scope({ node: () => root.querySelector('#outer'), trapped: () => true });
  expect(active()).toBe('o1');
  const innerDispose = scope({ node: () => root.querySelector('#inner'), trapped: () => true });
  expect(active()).toBe('i1');
  await tab();
  expect(active()).toBe('i2');
  innerDispose();
  (root.querySelector('#i1') as HTMLElement).focus();
  expect(active()).toBe('o1');
});
