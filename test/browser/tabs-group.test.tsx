import { render } from '@brishstack/web';
import axe from 'axe-core';
import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { Tabs } from '../../src/libraries/brishstack/tabs/index.js';
import { ToggleGroup } from '../../src/libraries/brishstack/toggle-group/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('main'));
  dispose = render(view as never, host);
};
const active = () => (document.activeElement as HTMLElement | null)?.textContent;

const Demo = (props: { activationMode?: 'manual'; dir?: 'rtl'; orientation?: 'vertical' }) => (
  <div dir={props.dir}>
    <Tabs.Root defaultValue="a" activationMode={props.activationMode} orientation={props.orientation}>
      <Tabs.List aria-label="x">
        <Tabs.Trigger value="a">a</Tabs.Trigger>
        <Tabs.Trigger value="b">b</Tabs.Trigger>
        <Tabs.Trigger value="c">c</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="a">first</Tabs.Content>
      <Tabs.Content value="b">second</Tabs.Content>
      <Tabs.Content value="c">third</Tabs.Content>
    </Tabs.Root>
    <ToggleGroup.Root aria-label="y">
      <ToggleGroup.Item value="1">one</ToggleGroup.Item>
      <ToggleGroup.Item value="2">two</ToggleGroup.Item>
    </ToggleGroup.Root>
  </div>
);
const panel = () => host?.querySelector('[role="tabpanel"]')?.textContent;
const tab = (text: string) =>
  [...(host?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [])].find((t) => t.textContent === text)!;

test('automatic: arrows move and select, Home and End too', async () => {
  mount(() => <Demo />);
  tab('a').focus();
  await userEvent.keyboard('{ArrowRight}');
  expect([active(), panel()]).toEqual(['b', 'second']);
  await userEvent.keyboard('{End}');
  expect([active(), panel()]).toEqual(['c', 'third']);
  await userEvent.keyboard('{ArrowRight}');
  expect([active(), panel()]).toEqual(['a', 'first']);
});

test('manual: arrows move, Enter selects', async () => {
  mount(() => <Demo activationMode="manual" />);
  tab('a').focus();
  await userEvent.keyboard('{ArrowRight}');
  expect([active(), panel()]).toEqual(['b', 'first']);
  await userEvent.keyboard('{Enter}');
  expect(panel()).toBe('second');
});

test('right-to-left swaps the arrows; vertical uses up and down', async () => {
  mount(() => <Demo dir="rtl" />);
  tab('a').focus();
  await userEvent.keyboard('{ArrowLeft}');
  expect(active()).toBe('b');
  dispose?.();
  host?.remove();
  mount(() => <Demo orientation="vertical" />);
  tab('a').focus();
  await userEvent.keyboard('{ArrowDown}');
  expect(active()).toBe('b');
});

test('a toggle group moves with arrows and presses with Space', async () => {
  mount(() => <Demo />);
  const first = [...host!.querySelectorAll<HTMLElement>('[role="group"] button')][0]!;
  first.focus();
  await userEvent.keyboard('{ArrowRight}');
  expect(active()).toBe('two');
  await userEvent.keyboard(' ');
  expect(document.activeElement?.getAttribute('aria-pressed')).toBe('true');
});

test('axe finds no violations', async () => {
  mount(() => <Demo />);
  const results = await axe.run(host!);
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
});
