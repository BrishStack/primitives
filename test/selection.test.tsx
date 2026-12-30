import { For, signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, expect, test, vi } from 'vitest';
import { Combobox } from '../src/libraries/brishstack/combobox/index.js';
import { createTypeahead } from '../src/internal/typeahead.js';
import { Listbox } from '../src/libraries/brishstack/listbox/index.js';
import { Select } from '../src/libraries/brishstack/select/index.js';

let host: HTMLElement;
let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  host?.remove();
  dispose = undefined;
  document.body.textContent = '';
  vi.useRealTimers();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const all = <T extends HTMLElement = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const options = () => all('[role="option"]');
const selected = () => options().map((o) => o.getAttribute('aria-selected'));
const key = (el: HTMLElement, name: string) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));

test('typeahead jumps to a match, cycles on a repeated letter, and forgets after a pause', () => {
  vi.useFakeTimers();
  const items = ['Apple', 'Apricot', 'Banana', 'Cherry'].map((text) => {
    const el = document.createElement('div');
    el.textContent = text;
    return el;
  });
  const find = createTypeahead();
  expect(find(items, 'a', undefined)?.textContent).toBe('Apple');
  expect(find(items, 'a', items[0])?.textContent).toBe('Apricot');
  vi.advanceTimersByTime(1000);
  expect(find(items, 'a', items[1])?.textContent).toBe('Apple');
  expect(find(items, 'p', items[0])?.textContent).toBe('Apple');
  expect(find(items, 'r', items[0])?.textContent).toBe('Apricot');
  vi.advanceTimersByTime(1000);
  expect(find(items, 'z', undefined)).toBeUndefined();
});

const Fruit = (props: Record<string, unknown>) => (
  <form>
    <Listbox.Root aria-label="Fruit" name="fruit" {...props}>
      <Listbox.Item value="apple">Apple</Listbox.Item>
      <Listbox.Item value="banana">Banana</Listbox.Item>
      <Listbox.Item value="kiwi" disabled>
        Kiwi
      </Listbox.Item>
      <Listbox.Item value="cherry">Cherry</Listbox.Item>
    </Listbox.Root>
  </form>
);
const sent = () => new FormData($<HTMLFormElement>('form')).getAll('fruit');

test('a listbox has one tab stop; arrows move focus without selecting, Space and Enter select', () => {
  mount(() => <Fruit />);
  const [apple, banana, , cherry] = options() as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  expect($('[role="listbox"]').getAttribute('aria-label')).toBe('Fruit');
  expect(options().map((o) => o.tabIndex)).toEqual([0, -1, -1, -1]);
  apple.focus();
  key(apple, 'ArrowDown');
  expect(document.activeElement).toBe(banana);
  expect(selected()).toEqual(['false', 'false', 'false', 'false']);
  key(banana, ' ');
  expect(sent()).toEqual(['banana']);
  key(banana, 'ArrowDown');
  expect(document.activeElement).toBe(cherry);
  key(cherry, 'Enter');
  expect(sent()).toEqual(['cherry']);
  key(cherry, 'a');
  expect(document.activeElement).toBe(apple);
});

test('a multiple listbox toggles each and says so', () => {
  const onValueChange = vi.fn();
  mount(() => <Fruit type="multiple" onValueChange={onValueChange} />);
  expect($('[role="listbox"]').getAttribute('aria-multiselectable')).toBe('true');
  const [apple, banana] = options() as [HTMLElement, HTMLElement];
  apple.click();
  banana.click();
  expect(sent()).toEqual(['apple', 'banana']);
  apple.click();
  expect(onValueChange).toHaveBeenLastCalledWith(['banana']);
});

const Pick = (props: Record<string, unknown>) => (
  <form>
    <Select.Root name="size" {...props}>
      <Select.Trigger aria-label="Size">
        <Select.Value placeholder="Pick a size" />
      </Select.Trigger>
      <Select.Content>
        <Select.Item value="s">Small</Select.Item>
        <Select.Item value="m">Medium</Select.Item>
        <Select.Item value="l">Large</Select.Item>
      </Select.Content>
    </Select.Root>
  </form>
);
const trigger = () => $('[role="combobox"]');
const size = () => new FormData($<HTMLFormElement>('form')).get('size');

test('a select shows the chosen label, opens to a listbox, and closes on a choice', () => {
  const onValueChange = vi.fn();
  mount(() => <Pick onValueChange={onValueChange} />);
  expect(trigger().textContent).toBe('Pick a size');
  expect(trigger().getAttribute('aria-expanded')).toBe('false');
  trigger().click();
  expect(trigger().getAttribute('aria-expanded')).toBe('true');
  expect($('[role="listbox"]').hidden).toBe(false);
  (options()[1] as HTMLElement).click();
  expect($('[role="listbox"]').hidden).toBe(true);
  expect(trigger().textContent).toBe('Medium');
  expect(size()).toBe('m');
  expect(onValueChange).toHaveBeenLastCalledWith('m');
  expect(selected()).toEqual(['false', 'true', 'false']);
});

test('keys open a select on its choice; typing on a closed one chooses', () => {
  mount(() => <Pick defaultValue="m" />);
  expect(trigger().textContent).toBe('Medium');
  trigger().focus();
  key(trigger(), 'ArrowDown');
  expect(document.activeElement).toBe(options()[1]);
  key(options()[1] as HTMLElement, 'ArrowDown');
  key(options()[2] as HTMLElement, 'Enter');
  expect(size()).toBe('l');
  expect(document.activeElement).toBe(trigger());
  key(trigger(), 's');
  expect(size()).toBe('s');
});

test('a disabled select does not open', () => {
  mount(() => <Pick disabled />);
  trigger().click();
  expect(trigger().getAttribute('aria-expanded')).toBe('false');
});

const Countries = (props: Record<string, unknown>) => {
  const [text, setText] = signal('');
  const list = () => ['France', 'Germany', 'Japan'].filter((c) => c.toLowerCase().startsWith(text().toLowerCase()));
  return (
    <Combobox.Root onInputValueChange={setText} {...props}>
      <Combobox.Input aria-label="Country" />
      <Combobox.Content>
        <For each={list()}>{(c) => <Combobox.Item value={c}>{c}</Combobox.Item>}</For>
      </Combobox.Content>
    </Combobox.Root>
  );
};
const input = () => $<HTMLInputElement>('input');
const type = (text: string) => {
  input().value = text;
  input().dispatchEvent(new Event('input', { bubbles: true }));
};
const active = () => document.getElementById(input().getAttribute('aria-activedescendant') ?? '-')?.textContent;

test('a combobox item with more than text fills the input with its textValue, not with all it shows', () => {
  mount(() => (
    <Combobox.Root>
      <Combobox.Input aria-label="Font" />
      <Combobox.Content>
        <Combobox.Item value="hind" textValue="Hind Siliguri">
          <b>Hind Siliguri</b>
          <i>Bangla</i>
        </Combobox.Item>
      </Combobox.Content>
    </Combobox.Root>
  ));
  options()[0]?.click();
  expect(input().value).toBe('Hind Siliguri');
  expect(options()[0]?.outerHTML).not.toContain('textValue');
});

test('a combobox opens as you type, keeps focus in the input, and selects the highlighted one', () => {
  const onValueChange = vi.fn();
  mount(() => <Countries onValueChange={onValueChange} />);
  expect(input().getAttribute('aria-expanded')).toBe('false');
  input().focus();
  type('g');
  expect(input().getAttribute('aria-expanded')).toBe('true');
  expect(options().map((o) => o.textContent)).toEqual(['Germany']);
  key(input(), 'ArrowDown');
  expect(active()).toBe('Germany');
  expect(document.activeElement).toBe(input());
  key(input(), 'Enter');
  expect(onValueChange).toHaveBeenLastCalledWith('Germany');
  expect(input().value).toBe('Germany');
  expect(input().getAttribute('aria-expanded')).toBe('false');
});

test('Escape closes it, and again clears it; arrows wrap the highlight', () => {
  mount(() => <Countries />);
  input().focus();
  key(input(), 'ArrowDown');
  expect(input().getAttribute('aria-expanded')).toBe('true');
  expect(active()).toBe('France');
  key(input(), 'ArrowUp');
  expect(active()).toBe('Japan');
  key(input(), 'Escape');
  expect(input().getAttribute('aria-expanded')).toBe('false');
  type('ja');
  key(input(), 'Escape');
  key(input(), 'Escape');
  expect(input().value).toBe('');
});
