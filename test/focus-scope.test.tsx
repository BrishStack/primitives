import { Show, signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test } from 'vitest';
import { FocusScope } from '../src/libraries/brishstack/focus-scope/index.js';

let host: HTMLElement;
let dispose: () => void;
afterEach(() => {
  dispose();
  host.remove();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};

test('moves focus into its element on mount and gives it back when it goes', () => {
  const opener = document.body.appendChild(document.createElement('button'));
  opener.focus();
  const [shown, setShown] = signal(true);
  mount(() => (
    <Show when={shown()}>
      <FocusScope>
        <button type="button" id="inside">
          inside
        </button>
      </FocusScope>
    </Show>
  ));
  expect(document.activeElement?.id).toBe('inside');
  setShown(false);
  expect(document.activeElement).toBe(opener);
  opener.remove();
});

test('renders the element it is given with its own props, and fills the user ref', () => {
  let seen: HTMLElement | undefined;
  mount(() => (
    <FocusScope as="section" data-x="1" ref={(el: HTMLElement) => (seen = el)}>
      <input />
    </FocusScope>
  ));
  const el = host.firstElementChild as HTMLElement;
  expect(el.localName).toBe('section');
  expect(el.getAttribute('data-x')).toBe('1');
  expect(el.getAttribute('tabindex')).toBe('-1');
  expect(seen).toBe(el);
});

test('restoreFocus={false} leaves focus where it is', () => {
  const opener = document.body.appendChild(document.createElement('button'));
  opener.focus();
  const [shown, setShown] = signal(true);
  mount(
    () =>
      shown() && (
        <FocusScope restoreFocus={false}>
          <button type="button" id="inside">
            inside
          </button>
        </FocusScope>
      ),
  );
  setShown(false);
  expect(document.activeElement).not.toBe(opener);
  opener.remove();
});
