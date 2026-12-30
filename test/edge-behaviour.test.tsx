import { For, signal } from '@brishstack/js';
import { render } from '@brishstack/web';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
  Combobox,
  ContextMenu,
  createNumberInput,
  createRadioGroup,
  createSlider,
  DropdownMenu,
  Field,
  Listbox,
  Menubar,
  NumberInput,
  PinInput,
  RadioGroup,
  Select,
  Slider,
  TagsInput,
} from '../src/libraries/brishstack/index.js';

let host: HTMLElement | undefined;
let dispose: (() => void) | undefined;
beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
  vi.restoreAllMocks();
  vi.useRealTimers();
});
const mount = (view: () => unknown) => {
  host = document.body.appendChild(document.createElement('div'));
  dispose = render(view as never, host);
};
const reset = () => {
  dispose?.();
  host?.remove();
  host = dispose = undefined;
  document.body.textContent = '';
};
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const all = <T extends HTMLElement = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const key = (el: Element, name: string, extra: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...extra });
  el.dispatchEvent(event);
  return event.defaultPrevented;
};
const active = () => document.activeElement as HTMLElement;

test('every part of these components says where it belongs when used alone', () => {
  const cases: [() => unknown, RegExp][] = [
    [() => <RadioGroup.Item value="a" />, /RadioGroup\.Root/],
    [() => <RadioGroup.Indicator />, /RadioGroup\.Item/],
    [() => <Slider.Thumb />, /Slider\.Root/],
    [() => <Field.Control />, /Field\.Root/],
    [() => <NumberInput.Input />, /NumberInput\.Root/],
    [() => <PinInput.Input index={0} />, /PinInput\.Root/],
    [() => <TagsInput.Input />, /TagsInput\.Root/],
    [() => <TagsInput.Remove />, /TagsInput\.Item/],
    [() => <Listbox.Item value="a" />, /Listbox\.Root/],
    [() => <Select.Trigger />, /Select\.Root/],
    [() => <Combobox.Input />, /Combobox\.Root/],
    [() => <DropdownMenu.Item />, /DropdownMenu\.Root/],
    [() => <DropdownMenu.RadioItem value="a" />, /RadioGroup/],
    [() => <Menubar.Trigger />, /Menubar\.Menu/],
  ];
  for (const [view, message] of cases) {
    expect(() => mount(view), String(message)).toThrow(message);
    reset();
  }
});

test('the headless pieces work and default sensibly', () => {
  const radio = createRadioGroup({ disabled: true, required: true, orientation: 'vertical' });
  expect(radio.getRootProps()['aria-orientation']).toBe('vertical');
  expect(radio.getRootProps()['data-orientation']).toBe('vertical');
  expect(radio.getRootProps()['aria-required']).toBe('true');
  expect(radio.getItemProps('a').disabled).toBe(true);
  radio.select('b');
  expect(radio.value()).toBe('b');
  const slider = createSlider({ step: -1, orientation: 'vertical' });
  expect(slider.values()).toEqual([0]);
  expect(slider.getThumbProps(0).style).toContain('bottom:0%');
  expect(slider.getRangeProps().style).toContain('height:0%');
  const number = createNumberInput({ step: 0 });
  number.setValue(3);
  expect(number.value()).toBe(3);
  expect(number.parse('−4')).toBe(-4);
  expect(number.parse('')).toBeNull();
  expect(number.getInputProps()['aria-valuemin']).toBeUndefined();
});

test('a number input ignores what it cannot do, and the hidden field carries the number', () => {
  const [value, setValue] = signal<number | null>(null);
  mount(() => (
    <form>
      <NumberInput.Root value={value()} onValueChange={setValue} name="n" disabled={false}>
        <NumberInput.Input aria-label="n" />
      </NumberInput.Root>
    </form>
  ));
  const input = $<HTMLInputElement>('input[aria-label]');
  expect(key(input, 'Home')).toBe(false);
  expect(key(input, 'End')).toBe(false);
  expect(key(input, 'a')).toBe(false);
  expect(key(input, 'Enter')).toBe(false);
  key(input, 'ArrowUp');
  expect(input.value).toBe('0');
  input.value = '7';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  key(input, 'ArrowUp');
  expect(input.value).toBe('8');
  expect(new FormData($<HTMLFormElement>('form')).get('n')).toBe('8');
});

test('a pin input accepts letters when asked, can be masked and disabled, and typing over replaces', () => {
  mount(() => (
    <PinInput.Root length={2} type="alphanumeric" mask defaultValue="a">
      <PinInput.Input index={0} aria-label="1" />
      <PinInput.Input index={1} aria-label="2" />
    </PinInput.Root>
  ));
  const [a, b] = all<HTMLInputElement>('input') as [HTMLInputElement, HTMLInputElement];
  expect([a.type, a.getAttribute('inputmode'), a.value]).toEqual(['password', 'text', 'a']);
  a.value = 'ab';
  a.dispatchEvent(new Event('input', { bubbles: true }));
  expect(a.value).toBe('b');
  key(a, 'ArrowRight');
  expect(document.activeElement).toBe(b);
  b.value = '';
  b.dispatchEvent(new Event('input', { bubbles: true }));
  key(b, 'Backspace');
  expect(a.value).toBe('');
});

test('tags: a custom delimiter, ordinary pasting, composition, and no name', () => {
  mount(() => (
    <TagsInput.Root delimiter=";">
      <TagsInput.List>
        {(v) => (
          <TagsInput.Item value={v}>
            {v}
            <TagsInput.Remove>x</TagsInput.Remove>
          </TagsInput.Item>
        )}
      </TagsInput.List>
      <TagsInput.Input aria-label="t" />
    </TagsInput.Root>
  ));
  const input = $<HTMLInputElement>('input');
  input.value = 'hello';
  expect(key(input, 'Enter', { isComposing: true })).toBe(false);
  const paste = new Event('paste', { bubbles: true, cancelable: true }) as Event & { clipboardData?: unknown };
  paste.clipboardData = { getData: () => 'plain' };
  input.dispatchEvent(paste);
  expect(paste.defaultPrevented).toBe(false);
  key(input, 'Backspace');
  input.value = 'x;';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  expect($('[data-value]').textContent).toBe('xx');
  expect(console.warn).toHaveBeenCalled();
});

test('a listbox ignores modified keys, stays put at its ends and does nothing when disabled', () => {
  mount(() => (
    <Listbox.Root aria-label="l" disabled>
      <Listbox.Item value="a">a</Listbox.Item>
      <Listbox.Item value="b">b</Listbox.Item>
    </Listbox.Root>
  ));
  const [a] = all('[role="option"]') as [HTMLElement];
  a.click();
  expect(a.getAttribute('aria-selected')).toBe('false');
  reset();
  mount(() => (
    <Listbox.Root aria-label="l">
      <Listbox.Item value="a">a</Listbox.Item>
      <Listbox.Item value="b" disabled>
        b
      </Listbox.Item>
      <Listbox.Item value="c">c</Listbox.Item>
    </Listbox.Root>
  ));
  const [first, , third] = all('[role="option"]') as [HTMLElement, HTMLElement, HTMLElement];
  first.focus();
  key(first, 'ArrowUp');
  expect(active()).toBe(first);
  key(first, 'End');
  expect(active()).toBe(third);
  key(third, 'ArrowDown');
  expect(active()).toBe(third);
  key(third, 'Home');
  expect(active()).toBe(first);
  expect(key(first, 'ArrowDown', { ctrlKey: true })).toBe(false);
  expect(key(first, 'F5')).toBe(false);
});

test('a select: keys at the ends, Tab, modified keys, a disabled item and a controlled state', () => {
  const [open, setOpen] = signal(false);
  mount(() => (
    <Select.Root open={open()} onOpenChange={setOpen} required>
      <Select.Trigger aria-label="s">
        <Select.Value />
      </Select.Trigger>
      <Select.Content>
        <Select.Item value="a">Apple</Select.Item>
        <Select.Item value="b" disabled>
          Banana
        </Select.Item>
        <Select.Item value="c">Cherry</Select.Item>
      </Select.Content>
    </Select.Root>
  ));
  const trigger = $('[role="combobox"]');
  expect(trigger.getAttribute('aria-required')).toBe('true');
  expect(key(trigger, 'ArrowDown', { altKey: true })).toBe(false);
  key(trigger, 'ArrowUp');
  const [apple, banana, cherry] = all('[role="option"]') as [HTMLElement, HTMLElement, HTMLElement];
  expect(open()).toBe(true);
  key(apple, 'ArrowUp');
  key(apple, 'End');
  expect(active()).toBe(cherry);
  key(cherry, 'ArrowDown');
  key(cherry, 'Home');
  expect(active()).toBe(apple);
  expect(key(apple, 'F5')).toBe(false);
  expect(key(apple, 'ArrowDown', { metaKey: true })).toBe(false);
  key(apple, 'c');
  expect(active()).toBe(cherry);
  banana.click();
  expect(open()).toBe(true);
  key(cherry, ' ');
  expect(open()).toBe(false);
  trigger.click();
  key(all('[role="option"]')[0]!, 'Tab');
  expect(open()).toBe(false);
  trigger.click();
  trigger.click();
  expect(open()).toBe(false);
});

test('a combobox: disabled, composition, Enter without a highlight, Tab and a disabled option', () => {
  mount(() => (
    <Combobox.Root disabled>
      <Combobox.Input aria-label="c" />
      <Combobox.Content />
    </Combobox.Root>
  ));
  key($('input'), 'ArrowDown');
  expect($('input').getAttribute('aria-expanded')).toBe('false');
  reset();
  const onValueChange = vi.fn();
  mount(() => (
    <Combobox.Root name="c" defaultInputValue="x" onValueChange={onValueChange}>
      <Combobox.Input aria-label="c" />
      <Combobox.Content>
        <For each={['a', 'b']}>
          {(v) => (
            <Combobox.Item value={v} disabled={v === 'b'}>
              {v}
            </Combobox.Item>
          )}
        </For>
      </Combobox.Content>
    </Combobox.Root>
  ));
  const input = $<HTMLInputElement>('input[aria-label]');
  expect(key(input, 'ArrowDown', { isComposing: true })).toBe(false);
  input.click();
  expect(key(input, 'Enter')).toBe(false);
  key(input, 'ArrowUp');
  key(input, 'ArrowUp');
  const [a, b] = all('[role="option"]') as [HTMLElement, HTMLElement];
  b.click();
  b.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
  a.dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
  expect(a.hasAttribute('data-highlighted')).toBe(true);
  expect(onValueChange).not.toHaveBeenCalled();
  key(input, 'Tab');
  expect(input.getAttribute('aria-expanded')).toBe('false');
});

test('menus: keys they leave alone, a right-to-left submenu, disabled items and triggers', () => {
  mount(() => (
    <div>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>m</DropdownMenu.Trigger>
        <DropdownMenu.Content aria-label="m">
          <DropdownMenu.Label>Group</DropdownMenu.Label>
          <DropdownMenu.Group>
            <DropdownMenu.Item disabled>x</DropdownMenu.Item>
          </DropdownMenu.Group>
          <DropdownMenu.Separator />
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger disabled>no</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>never</DropdownMenu.SubContent>
          </DropdownMenu.Sub>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger>more</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              <DropdownMenu.Item>deep</DropdownMenu.Item>
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>
  ));
  document.body.style.direction = 'rtl';
  const trigger = $('button');
  expect(key(trigger, 'a')).toBe(false);
  trigger.click();
  const sub = (name: string) => all('[role="menuitem"]').find((el) => el.textContent === name)!;
  sub('no').click();
  expect(all('[role="menu"]')).toHaveLength(1);
  sub('more').focus();
  expect(key(sub('more'), 'ArrowDown', { ctrlKey: true })).toBe(false);
  key(sub('more'), 'ArrowLeft');
  expect(all('[role="menu"]')).toHaveLength(2);
  key(active(), 'ArrowRight');
  expect(all('[role="menu"]')).toHaveLength(1);
  key(sub('more'), 'ArrowRight');
  expect(all('[role="menu"]')).toHaveLength(1);
  sub('more').dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', bubbles: true }));
  key(sub('more'), 'PageUp');
  key(active(), 'Tab');
  expect(all('[role="menu"]')).toHaveLength(0);
  trigger.click();
  trigger.click();
  expect(all('[role="menu"]')).toHaveLength(0);
  document.body.style.direction = '';
});

test('a menubar: pointing switches open menus only, and arrows with no menu just move', () => {
  mount(() => (
    <Menubar.Root aria-label="b">
      <Menubar.Menu value="a">
        <Menubar.Trigger>a</Menubar.Trigger>
        <Menubar.Content>
          <Menubar.Item>one</Menubar.Item>
        </Menubar.Content>
      </Menubar.Menu>
      <Menubar.Menu value="b">
        <Menubar.Trigger>b</Menubar.Trigger>
        <Menubar.Content>
          <Menubar.Item>two</Menubar.Item>
        </Menubar.Content>
      </Menubar.Menu>
    </Menubar.Root>
  ));
  const [a, b] = all('button') as [HTMLElement, HTMLElement];
  const enter = (el: Element, pointerType: string) =>
    el.dispatchEvent(new PointerEvent('pointerenter', { pointerType }));
  enter(b, 'mouse');
  expect(all('[role="menu"]')).toHaveLength(0);
  a.click();
  enter(a, 'mouse');
  enter(b, 'touch');
  expect(all('[role="menu"]')).toHaveLength(1);
  enter(b, 'mouse');
  expect($('[role="menu"]').textContent).toBe('two');
  b.click();
  expect(all('[role="menu"]')).toHaveLength(0);
  key(b, 'ArrowUp');
  expect($('[role="menu"]').textContent).toBe('two');
});

test('a context menu can be controlled, and opens again where asked', () => {
  const onOpenChange = vi.fn();
  mount(() => (
    <ContextMenu.Root onOpenChange={onOpenChange}>
      <ContextMenu.Trigger id="area">area</ContextMenu.Trigger>
      <ContextMenu.Content aria-label="c">
        <ContextMenu.Item>i</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>
  ));
  const open = () => $('#area').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
  open();
  open();
  expect(all('[role="menu"]')).toHaveLength(1);
  expect(onOpenChange).toHaveBeenLastCalledWith(true);
});
