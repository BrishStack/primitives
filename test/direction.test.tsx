import { render } from '@brishstack/web';
import { afterEach, expect, test } from 'vitest';
import { Dialog } from '../src/libraries/brishstack/dialog/index.js';
import { DirectionProvider, useDirection } from '../src/libraries/brishstack/direction/index.js';
import { Popover } from '../src/libraries/brishstack/popover/index.js';

let host: HTMLElement;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  dispose = undefined;
  document.body.textContent = '';
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const $ = (s: string) => document.querySelector(s) as HTMLElement;

test('DirectionProvider sets dir and tells what is inside it', () => {
  let inside: string | undefined;
  const Probe = () => {
    inside = useDirection();
    return <span />;
  };
  mount(() => (
    <DirectionProvider dir="rtl" id="p">
      <Probe />
    </DirectionProvider>
  ));
  expect($('#p').getAttribute('dir')).toBe('rtl');
  expect(inside).toBe('rtl');
});

test('portalled content with no trigger keeps the direction', () => {
  mount(() => (
    <DirectionProvider dir="rtl">
      <Dialog.Root defaultOpen>
        <Dialog.Content>
          <Dialog.Title>t</Dialog.Title>
        </Dialog.Content>
      </Dialog.Root>
    </DirectionProvider>
  ));
  expect($('[role="dialog"]').getAttribute('dir')).toBe('rtl');
});

test('with a trigger, the trigger decides', () => {
  mount(() => (
    <DirectionProvider dir="rtl">
      <Popover.Root defaultOpen>
        <Popover.Trigger style="direction: ltr">o</Popover.Trigger>
        <Popover.Content aria-label="c">c</Popover.Content>
      </Popover.Root>
    </DirectionProvider>
  ));
  expect($('[role="dialog"]').getAttribute('dir')).toBeNull();
});
