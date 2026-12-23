import { For, signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Combobox } from '../../src/combobox/index.js';
import { Listbox } from '../../src/listbox/index.js';
import { Select } from '../../src/select/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
});
const Demo = () => {
  const [text, setText] = signal('');
  return (
    <main>
      <Listbox.Root aria-label="Fruit">
        <Listbox.Item value="apple">Apple</Listbox.Item>
        <Listbox.Item value="banana">Banana</Listbox.Item>
      </Listbox.Root>
      <Select.Root>
        <Select.Trigger id="size" aria-label="Size">
          <Select.Value placeholder="Pick" />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value="s">Small</Select.Item>
          <Select.Item value="m">Medium</Select.Item>
          <Select.Item value="l">Large</Select.Item>
        </Select.Content>
      </Select.Root>
      <Combobox.Root onInputValueChange={setText}>
        <Combobox.Input id="country" aria-label="Country" />
        <Combobox.Content>
          <For each={['France', 'Germany', 'Japan'].filter((c) => c.toLowerCase().startsWith(text().toLowerCase()))}>
            {(c) => <Combobox.Item value={c}>{c}</Combobox.Item>}
          </For>
        </Combobox.Content>
      </Combobox.Root>
      <button type="button" id="after">
        after
      </button>
    </main>
  );
};
const mount = () => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(() => <Demo />, host);
};
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const active = () => document.activeElement?.textContent;
const shown = () => [...document.querySelectorAll<HTMLElement>('[role="listbox"]')].filter((l) => !l.hidden);

test('listbox: real keys move, type to jump, and Space selects', async () => {
  mount();
  $('[role="option"]').focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(active()).toBe('Banana');
  await userEvent.keyboard(' ');
  expect(document.activeElement?.getAttribute('aria-selected')).toBe('true');
  await userEvent.keyboard('a');
  expect(active()).toBe('Apple');
});

test('select: open with the keyboard under its trigger, choose, and focus returns', async () => {
  mount();
  $('#size').focus();
  await userEvent.keyboard('{Enter}');
  const listbox = shown().find((l) => l.getAttribute('aria-labelledby') === $('#size').id)!;
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
  expect(Math.round(listbox.getBoundingClientRect().top)).toBeGreaterThanOrEqual(
    Math.round($('#size').getBoundingClientRect().bottom),
  );
  expect(active()).toBe('Small');
  await userEvent.keyboard('{ArrowDown}{Enter}');
  expect($('#size').textContent).toBe('Medium');
  expect(document.activeElement).toBe($('#size'));
});

test('select: an outside press and Escape both close it', async () => {
  mount();
  await userEvent.click($('#size'));
  expect($('#size').getAttribute('aria-expanded')).toBe('true');
  await userEvent.keyboard('{Escape}');
  expect($('#size').getAttribute('aria-expanded')).toBe('false');
  await userEvent.click($('#size'));
  await userEvent.click($('#after'));
  expect($('#size').getAttribute('aria-expanded')).toBe('false');
});

test('combobox: typing filters, the arrows highlight, Enter chooses, focus stays in the input', async () => {
  mount();
  const input = $<HTMLInputElement>('#country');
  await userEvent.click(input);
  await userEvent.keyboard('j');
  expect(input.getAttribute('aria-expanded')).toBe('true');
  await userEvent.keyboard('{ArrowDown}{Enter}');
  expect(input.value).toBe('Japan');
  expect(document.activeElement).toBe(input);
  expect(input.getAttribute('aria-expanded')).toBe('false');
});

test('combobox: clicking an option chooses it without taking focus', async () => {
  mount();
  const input = $<HTMLInputElement>('#country');
  await userEvent.click(input);
  const germany = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(
    (o) => o.textContent === 'Germany',
  )!;
  await userEvent.click(germany);
  expect(input.value).toBe('Germany');
  expect(document.activeElement).toBe(input);
});

test('axe: closed, select open, and combobox open with a highlight', async () => {
  mount();
  const check = async () => {
    const results = await axe.run(document.body, { rules: { region: { enabled: false } } });
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
  };
  await check();
  await userEvent.click($('#size'));
  await check();
  await userEvent.keyboard('{Escape}');
  await userEvent.click($('#country'));
  await userEvent.keyboard('{ArrowDown}');
  await check();
});
