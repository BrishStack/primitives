import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Dialog } from '../../src/libraries/brishstack/dialog/index.js';
import { Tooltip } from '../../src/libraries/brishstack/tooltip/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
  for (const el of document.head.querySelectorAll('style[data-test]')) el.remove();
});
const mount = (view: () => unknown) => {
  const css = document.head.appendChild(document.createElement('style'));
  css.setAttribute('data-test', '');
  css.textContent = 'body { margin: 0; min-height: 100vh } [role="tooltip"] { width: 120px; height: 30px }';
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;
const tip = () => document.querySelector('[role="tooltip"]') as HTMLElement | null;
const rect = (el: Element) => el.getBoundingClientRect();

const Basic = () => (
  <>
    <input id="before" aria-label="before" />
    <Tooltip.Root openDelay={50} closeDelay={50}>
      <Tooltip.Trigger id="t" style="position: fixed; left: 200px; top: 200px; width: 80px; height: 30px">
        Save
      </Tooltip.Trigger>
      <Tooltip.Content>Saves your work</Tooltip.Content>
    </Tooltip.Root>
  </>
);

test('a real hover opens it above the trigger, and moving away closes it', async () => {
  mount(() => <Basic />);
  await userEvent.hover($('#t'));
  await vi.waitFor(() => expect(tip()).not.toBeNull());
  await vi.waitFor(() => expect(Math.round(rect(tip() as Element).bottom)).toBe(Math.round(rect($('#t')).top)));
  await userEvent.hover($('#before'));
  await vi.waitFor(() => expect(tip()).toBeNull());
});

test('keyboard focus opens it at once, and moving focus on closes it', async () => {
  mount(() => <Basic />);
  $('#before').focus();
  await userEvent.keyboard('{Tab}');
  if (document.activeElement !== $('#t')) $('#t').focus(); // Safari on macOS skips buttons with Tab
  await vi.waitFor(() => expect(tip()).not.toBeNull());
  $('#before').focus();
  await vi.waitFor(() => expect(tip()).toBeNull());
});

test('a mouse click does not open it through focus', async () => {
  mount(() => <Basic />);
  await userEvent.click($('#t'));
  await new Promise((resolve) => setTimeout(resolve, 200));
  expect(tip()).toBeNull();
});

test('Escape in a Dialog closes the tooltip first', async () => {
  mount(() => (
    <Dialog.Root defaultOpen>
      <Dialog.Content aria-label="outer">
        <Dialog.Title>Outer</Dialog.Title>
        <Tooltip.Root openDelay={0}>
          <Tooltip.Trigger id="t">Save</Tooltip.Trigger>
          <Tooltip.Content>Saves your work</Tooltip.Content>
        </Tooltip.Root>
      </Dialog.Content>
    </Dialog.Root>
  ));
  await userEvent.hover($('#t'));
  await vi.waitFor(() => expect(tip()).not.toBeNull());
  await userEvent.keyboard('{Escape}');
  expect(tip()).toBeNull();
  expect($('[aria-label="outer"]')).not.toBeNull();
});

test('axe finds no violations with it open', async () => {
  mount(() => <Basic />);
  await userEvent.hover($('#t'));
  await vi.waitFor(() => expect(tip()).not.toBeNull());
  // `region` is about the page having landmarks, which this test page does not.
  const results = await axe.run(document.body, { rules: { region: { enabled: false } } });
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
});

test('right-to-left: top-start lines up the right edges (Review Focus 4)', async () => {
  mount(() => (
    <div dir="rtl">
      <Tooltip.Root openDelay={0} placement="top-start">
        <Tooltip.Trigger id="t" style="position: fixed; left: 200px; top: 200px; width: 80px">
          Save
        </Tooltip.Trigger>
        <Tooltip.Content>Saves your work</Tooltip.Content>
      </Tooltip.Root>
    </div>
  ));
  await userEvent.hover($('#t'));
  await vi.waitFor(() => expect(Math.round(rect(tip() as Element).right)).toBe(Math.round(rect($('#t')).right)));
});
