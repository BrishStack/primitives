import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Accordion } from '../../src/libraries/brishstack/accordion/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  for (const el of document.head.querySelectorAll('style[data-test]')) el.remove();
});
const mount = () => {
  const css = document.head.appendChild(document.createElement('style'));
  css.setAttribute('data-test', '');
  css.textContent =
    'p { margin: 0 } @keyframes up { from { height: var(--bs-collapsible-content-height) } to { height: 0 } } [role="region"][data-state="closed"] { overflow: hidden; animation: up 120ms linear forwards }';
  host = document.body.appendChild(document.createElement('main'));
  dispose = render(
    () => (
      <Accordion.Root collapsible>
        {['a', 'b', 'c'].map((value) => (
          <Accordion.Item value={value}>
            <Accordion.Header>
              <Accordion.Trigger data-value={value}>{value}</Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content>
              <p>about {value}</p>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    ),
    host,
  );
};
const $ = (selector: string) => host?.querySelector(selector) as HTMLElement;
const active = () => (document.activeElement as HTMLElement | null)?.dataset.value;

test('arrows, Home and End move between the headers, and Enter opens one', async () => {
  mount();
  $('[data-value="a"]').focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(active()).toBe('b');
  await userEvent.keyboard('{End}');
  expect(active()).toBe('c');
  await userEvent.keyboard('{ArrowDown}');
  expect(active()).toBe('a');
  await userEvent.keyboard('{Enter}');
  expect($('[role="region"]').textContent).toBe('about a');
});

test('closing animates from the measured height, then removes the content', async () => {
  mount();
  $('[data-value="a"]').click();
  const region = $('[role="region"]');
  const height = region.getBoundingClientRect().height;
  expect(height).toBeGreaterThan(0);
  $('[data-value="a"]').click();
  expect(region.getAttribute('data-state')).toBe('closed');
  expect(region.style.getPropertyValue('--bs-collapsible-content-height')).toBe(`${Math.round(height)}px`);
  await vi.waitFor(() => expect($('[role="region"]')).toBeNull(), { timeout: 2000 });
});

test('axe finds no violations open and closed', async () => {
  mount();
  for (let i = 0; i < 2; i++) {
    const results = await axe.run(host!);
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
    $('[data-value="b"]').click();
  }
});
