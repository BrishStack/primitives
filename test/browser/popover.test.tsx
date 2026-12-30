import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Dialog } from '../../src/libraries/brishstack/dialog/index.js';
import { Popover } from '../../src/libraries/brishstack/popover/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
  document.documentElement.removeAttribute('dir');
  for (const el of document.head.querySelectorAll('style[data-test]')) el.remove();
});

const mount = (view: () => unknown, style = '') => {
  const css = document.head.appendChild(document.createElement('style'));
  css.setAttribute('data-test', '');
  css.textContent = `body { min-height: 100vh; margin: 0 } [role="dialog"] { width: 120px; height: 60px } ${style}`;
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const $ = (selector: string) => document.querySelector(selector) as HTMLElement;
const content = () => document.querySelector('[role="dialog"]') as HTMLElement | null;
const active = () => document.activeElement?.id;
const frames = (count = 3) =>
  new Promise<void>((resolve) => {
    let seen = 0;
    const tick = () => (++seen >= count ? resolve() : requestAnimationFrame(tick));
    requestAnimationFrame(tick);
  });
const rect = (el: Element) => el.getBoundingClientRect();

const Basic = (props: { placement?: 'bottom' | 'bottom-start'; top?: string; left?: string }) => (
  <Popover.Root placement={props.placement} offset={8}>
    <div style={`position: fixed; left: ${props.left ?? '200px'}; top: ${props.top ?? '100px'}`}>
      <Popover.Trigger id="open" style="width: 80px; height: 30px">
        Open
      </Popover.Trigger>
    </div>
    <Popover.Content>
      <input id="inside" aria-label="inside" />
      <Popover.Arrow id="arrow" style="width: 10px; height: 10px" />
    </Popover.Content>
  </Popover.Root>
);

test('it sits under the trigger, moves focus in, and Escape returns it', async () => {
  mount(() => <Basic />);
  await userEvent.click($('#open'));
  await frames();
  const dialog = content() as HTMLElement;
  const t = rect($('#open'));
  expect(Math.round(rect(dialog).top)).toBe(Math.round(t.bottom + 8));
  expect(Math.round(rect(dialog).left + rect(dialog).width / 2)).toBe(Math.round(t.left + t.width / 2));
  expect(active()).toBe('inside');
  await userEvent.keyboard('{Escape}');
  expect(content()).toBeNull();
  expect(active()).toBe('open');
});

test('near the bottom edge it flips to the top, and says so', async () => {
  mount(() => <Basic top={`${window.innerHeight - 40}px`} />);
  await userEvent.click($('#open'));
  await frames();
  expect(content()?.getAttribute('data-placement')).toBe('top');
  expect($('#arrow').getAttribute('data-placement')).toBe('top');
  expect($('#arrow').style.left).not.toBe('');
});

test('a press outside closes it without stealing focus from what was pressed', async () => {
  mount(() => (
    <>
      <Basic />
      <input id="elsewhere" aria-label="elsewhere" style="position: fixed; left: 10px; top: 300px" />
    </>
  ));
  await userEvent.click($('#open'));
  await userEvent.click($('#elsewhere'));
  expect(content()).toBeNull();
  expect(active()).toBe('elsewhere');
});

test('Anchor decides what it is placed against', async () => {
  mount(() => (
    <Popover.Root offset={0}>
      <Popover.Anchor id="anchor" style="position: fixed; left: 300px; top: 200px; width: 40px; height: 10px" />
      <Popover.Trigger id="open" style="position: fixed; left: 10px; top: 10px">
        Open
      </Popover.Trigger>
      <Popover.Content>x</Popover.Content>
    </Popover.Root>
  ));
  await userEvent.click($('#open'));
  await frames();
  expect(Math.round(rect(content() as Element).top)).toBe(Math.round(rect($('#anchor')).bottom));
});

test('right-to-left: bottom-start lines up the right edges (Review Focus 4)', async () => {
  mount(() => (
    <div dir="rtl">
      <Basic placement="bottom-start" left="300px" />
    </div>
  ));
  await userEvent.click($('#open'));
  await frames();
  expect(Math.round(rect(content() as Element).right)).toBe(Math.round(rect($('#open')).right));
});

test('inside a Dialog, Escape closes the popover first, then the dialog (Review Focus 1)', async () => {
  mount(() => (
    <Dialog.Root>
      <Dialog.Trigger id="open-dialog">Dialog</Dialog.Trigger>
      <Dialog.Content aria-label="outer">
        <Dialog.Title>Outer</Dialog.Title>
        <Popover.Root>
          <Popover.Trigger id="open-pop">Popover</Popover.Trigger>
          <Popover.Content aria-label="inner">
            <input id="in-pop" aria-label="in pop" />
          </Popover.Content>
        </Popover.Root>
      </Dialog.Content>
    </Dialog.Root>
  ));
  await userEvent.click($('#open-dialog'));
  await userEvent.click($('#open-pop'));
  expect(active()).toBe('in-pop');
  await userEvent.keyboard('{Escape}');
  expect($('[aria-label="inner"]')).toBeNull();
  expect($('[aria-label="outer"]')).not.toBeNull();
  expect(active()).toBe('open-pop');
  await userEvent.keyboard('{Escape}');
  expect($('[aria-label="outer"]')).toBeNull();
});

test('axe finds no violations', async () => {
  mount(() => <Basic />);
  await userEvent.click($('#open'));
  await frames();
  const results = await axe.run(document.body);
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
});

test('the content keeps the direction of its trigger when only part of the page is right-to-left', async () => {
  mount(() => (
    <div dir="rtl">
      <Basic />
    </div>
  ));
  await userEvent.click($('#open'));
  await frames();
  expect(content()?.getAttribute('dir')).toBe('rtl');
});
